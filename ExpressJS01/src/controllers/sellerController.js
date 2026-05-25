const mongoose = require('mongoose');
const Order = require('../models/order');
const Product = require('../models/product');

// GET /v1/api/seller/orders - Get all orders with pagination, filtering & search
const getSellerOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const conditions = [
        { 'shippingAddress.fullName': searchRegex },
        { 'shippingAddress.phone': searchRegex },
        { 'shippingAddress.address': searchRegex }
      ];

      // If search query is a valid MongoDB ObjectId, include search by ID
      if (mongoose.Types.ObjectId.isValid(search)) {
        conditions.push({ _id: search });
      }

      filter.$or = conditions;
    }

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Calculate stats for dashboard
    const allStats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ["$status", "DELIVERED"] }, "$totalAmount", 0]
            }
          },
          totalOrders: { $sum: 1 },
          cancelledOrders: {
            $sum: {
              $cond: [{ $eq: ["$status", "CANCELLED"] }, 1, 0]
            }
          }
        }
      }
    ]);

    const stats = allStats.length > 0 ? allStats[0] : { totalRevenue: 0, totalOrders: 0, cancelledOrders: 0 };
    delete stats._id;

    return res.status(200).json({
      EC: 0,
      DT: {
        orders,
        pagination: {
          totalItems: total,
          currentPage: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum)
        },
        stats
      },
      EM: "Lấy danh sách đơn hàng thành công"
    });
  } catch (error) {
    console.error("Error in getSellerOrders:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi lấy danh sách đơn hàng"
    });
  }
};

// PUT /v1/api/seller/orders/:orderId/status - Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note } = req.body;

    const validStatuses = ['NEW', 'CONFIRMED', 'PREPARING', 'SHIPPING', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        EC: -1,
        EM: "Trạng thái cập nhật không hợp lệ"
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        EC: -1,
        EM: "Không tìm thấy đơn hàng"
      });
    }

    // Update status
    order.status = status;

    // Special rule: if DELIVERED and COD, mark payment as PAID
    if (status === 'DELIVERED' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'PAID';
    }

    // Log history
    order.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: 'SELLER',
      note: note || `Cập nhật trạng thái đơn hàng thành ${status}`
    });

    order.updatedAt = new Date();
    await order.save();

    return res.status(200).json({
      EC: 0,
      DT: order,
      EM: "Cập nhật trạng thái đơn hàng thành công"
    });
  } catch (error) {
    console.error("Error in updateOrderStatus:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi cập nhật trạng thái đơn hàng"
    });
  }
};

// PUT /v1/api/seller/orders/:orderId/cancel-request - Approve or Reject cancel request
const handleCancelRequest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId } = req.params;
    const { action, note } = req.body; // action: 'APPROVE' or 'REJECT'

    const order = await Order.findById(orderId).session(session);
    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        EC: -1,
        EM: "Không tìm thấy đơn hàng"
      });
    }

    if (order.status !== 'CANCEL_REQUESTED') {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        EC: -1,
        EM: "Đơn hàng không có yêu cầu hủy"
      });
    }

    if (action === 'APPROVE') {
      // 1. Restock items
      for (const item of order.items) {
        const product = await Product.findById(item.productId).session(session);
        if (product) {
          product.stock += item.quantity;
          product.sold = Math.max(0, product.sold - item.quantity);
          await product.save({ session });
        }
      }

      order.status = 'CANCELLED';
      order.statusHistory.push({
        status: 'CANCELLED',
        changedAt: new Date(),
        changedBy: 'SELLER',
        note: note || 'Người bán đã phê duyệt yêu cầu hủy đơn hàng'
      });

    } else if (action === 'REJECT') {
      // 2. Revert back to PREPARING
      order.status = 'PREPARING';
      order.statusHistory.push({
        status: 'PREPARING',
        changedAt: new Date(),
        changedBy: 'SELLER',
        note: note || 'Người bán từ chối yêu cầu hủy đơn hàng. Đơn hàng tiếp tục được chuẩn bị.'
      });
    } else {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        EC: -1,
        EM: "Hành động phê duyệt không hợp lệ (Phải là APPROVE hoặc REJECT)"
      });
    }

    order.updatedAt = new Date();
    await order.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      EC: 0,
      DT: order,
      EM: action === 'APPROVE' ? "Đã duyệt hủy đơn hàng" : "Đã từ chối yêu cầu hủy đơn"
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in handleCancelRequest:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi xử lý yêu cầu hủy đơn"
    });
  }
};

module.exports = {
  getSellerOrders,
  updateOrderStatus,
  handleCancelRequest
};
