const mongoose = require('mongoose');
const Order = require('../models/order');
const Cart = require('../models/cart');
const Product = require('../models/product');

// POST /v1/api/orders - Checkout
const createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user.id;
    const { shippingAddress, paymentMethod } = req.body;

    // 1. Get user cart
    const cart = await Cart.findOne({ userId }).session(session);
    if (!cart || cart.items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        EC: -1,
        EM: "Giỏ hàng của bạn đang trống"
      });
    }

    let totalAmount = 0;
    const orderItems = [];

    // 2. Validate stock levels for all products
    for (const item of cart.items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({
          EC: -1,
          EM: `Sản phẩm '${item.name}' không tồn tại`
        });
      }

      if (product.stock < item.quantity) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          EC: -1,
          EM: `Sản phẩm '${item.name}' không đủ hàng trong kho (Còn lại: ${product.stock})`
        });
      }

      // Deduct stock and increment sold count
      product.stock -= item.quantity;
      product.sold += item.quantity;
      await product.save({ session });

      totalAmount += item.price * item.quantity;
      orderItems.push({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        color: item.color
      });
    }

    // 3. Determine initial payment status
    // WALLET is instantly PAID (mock payment), COD is PENDING
    const paymentStatus = paymentMethod === 'WALLET' ? 'PAID' : 'PENDING';

    // 4. Create Order
    const order = new Order({
      userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      status: 'NEW',
      statusHistory: [{
        status: 'NEW',
        changedAt: new Date(),
        changedBy: 'USER',
        note: 'Đơn hàng được đặt thành công'
      }]
    });

    await order.save({ session });

    // 5. Clear User Cart
    cart.items = [];
    cart.updatedAt = new Date();
    await cart.save({ session });

    // Commit Transaction
    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      EC: 0,
      DT: order,
      EM: "Đặt hàng thành công!"
    });
  } catch (error) {
    // Abort Transaction on error
    await session.abortTransaction();
    session.endSession();
    console.error("Error in createOrder transaction:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi tiến hành đặt hàng"
    });
  }
};

// GET /v1/api/orders - Get user order history
const getOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });

    return res.status(200).json({
      EC: 0,
      DT: orders,
      EM: "Lấy lịch sử đơn hàng thành công"
    });
  } catch (error) {
    console.error("Error in getOrders:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi lấy lịch sử đơn hàng"
    });
  }
};

// GET /v1/api/orders/:orderId - Get single order details
const getOrderDetail = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        EC: -1,
        EM: "Không tìm thấy đơn hàng"
      });
    }

    // Authorization check: only owner or Admin/Shop role
    if (order.userId.toString() !== req.user.id && req.user.role !== 'Shop' && req.user.role !== 'Admin') {
      return res.status(403).json({
        EC: -1,
        EM: "Bạn không có quyền truy cập thông tin đơn hàng này"
      });
    }

    return res.status(200).json({
      EC: 0,
      DT: order,
      EM: "Lấy chi tiết đơn hàng thành công"
    });
  } catch (error) {
    console.error("Error in getOrderDetail:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi lấy chi tiết đơn hàng"
    });
  }
};

// POST /v1/api/orders/:orderId/cancel - User requests order cancellation
const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).session(session);

    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        EC: -1,
        EM: "Không tìm thấy đơn hàng"
      });
    }

    // Only owner can request cancel
    if (order.userId.toString() !== req.user.id) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        EC: -1,
        EM: "Bạn không có quyền hủy đơn hàng này"
      });
    }

    // Calculate time elapsed
    const timeDiffMinutes = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);

    if (timeDiffMinutes > 30) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        EC: -1,
        EM: "Đã quá hạn 30 phút kể từ khi đặt đơn. Không thể hủy hoặc yêu cầu hủy đơn."
      });
    }

    // Logic by current status
    if (order.status === 'NEW' || order.status === 'CONFIRMED') {
      // 1. Direct cancellation: Restock items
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
        changedBy: 'USER',
        note: 'Khách hàng hủy đơn trực tiếp (trong thời hạn 30 phút)'
      });

      await order.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        EC: 0,
        DT: order,
        EM: "Đơn hàng đã được hủy thành công"
      });

    } else if (order.status === 'PREPARING') {
      // 2. Request cancellation to Shop
      order.status = 'CANCEL_REQUESTED';
      order.statusHistory.push({
        status: 'CANCEL_REQUESTED',
        changedAt: new Date(),
        changedBy: 'USER',
        note: 'Khách hàng gửi yêu cầu hủy đơn (Đang chờ shop duyệt)'
      });

      await order.save({ session });
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({
        EC: 0,
        DT: order,
        EM: "Yêu cầu hủy đơn đã được gửi tới Shop"
      });

    } else {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        EC: -1,
        EM: `Đơn hàng đang ở trạng thái '${order.status}', không thể hủy.`
      });
    }

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error in cancelOrder transaction:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi hủy đơn hàng"
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderDetail,
  cancelOrder
};
