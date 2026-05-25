const Cart = require('../models/cart');
const Product = require('../models/product');

// GET /v1/api/cart
const getCart = async (req, res) => {
  try {
    const userId = req.user.id;
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }
    return res.status(200).json({
      EC: 0,
      DT: cart,
      EM: "Lấy giỏ hàng thành công"
    });
  } catch (error) {
    console.error("Error in getCart:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi lấy giỏ hàng"
    });
  }
};

// POST /v1/api/cart/add
const addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity, color } = req.body;
    const itemColor = color || 'Đen';

    // Find product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        EC: -1,
        EM: "Sản phẩm không tồn tại"
      });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        EC: -1,
        EM: `Số lượng yêu cầu (${quantity}) vượt quá số lượng trong kho (${product.stock})`
      });
    }

    // Get or create cart
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    // Check if item already exists in cart with same productId and color
    const existingItem = cart.items.find(
      item => item.productId.toString() === productId && item.color === itemColor
    );

    if (existingItem) {
      // Check total quantity does not exceed stock
      const totalQty = existingItem.quantity + quantity;
      if (totalQty > product.stock) {
        return res.status(400).json({
          EC: -1,
          EM: `Không thể thêm. Tổng số lượng trong giỏ (${totalQty}) sẽ vượt quá tồn kho (${product.stock})`
        });
      }
      existingItem.quantity = totalQty;
      // Update snapshot price in case it changed
      existingItem.price = product.price;
    } else {
      // Create snapshot from product info
      const imagePath = product.images && product.images.length > 0 ? product.images[0] : '';
      cart.items.push({
        productId,
        name: product.name,
        image: imagePath,
        price: product.price,
        quantity,
        color: itemColor
      });
    }

    cart.updatedAt = new Date();
    await cart.save();

    return res.status(200).json({
      EC: 0,
      DT: cart,
      EM: "Đã thêm sản phẩm vào giỏ hàng"
    });
  } catch (error) {
    console.error("Error in addToCart:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi thêm vào giỏ hàng"
    });
  }
};

// PUT /v1/api/cart/update
const updateCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId, quantity, color } = req.body;
    const itemColor = color || 'Đen';

    // Find product to check stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        EC: -1,
        EM: "Sản phẩm không tồn tại"
      });
    }

    if (product.stock < quantity) {
      return res.status(400).json({
        EC: -1,
        EM: `Không thể cập nhật. Số lượng yêu cầu (${quantity}) vượt quá tồn kho (${product.stock})`
      });
    }

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        EC: -1,
        EM: "Giỏ hàng không tồn tại"
      });
    }

    // Find the item
    const itemIndex = cart.items.findIndex(
      item => item.productId.toString() === productId && item.color === itemColor
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        EC: -1,
        EM: "Sản phẩm không có trong giỏ hàng"
      });
    }

    // Update quantity & price snapshot
    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].price = product.price;

    cart.updatedAt = new Date();
    await cart.save();

    return res.status(200).json({
      EC: 0,
      DT: cart,
      EM: "Cập nhật số lượng thành công"
    });
  } catch (error) {
    console.error("Error in updateCartItem:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi cập nhật giỏ hàng"
    });
  }
};

// DELETE /v1/api/cart/remove/:id
const removeCartItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const productId = req.params.id;
    const color = req.query.color; // Option to remove specific color if passed, otherwise remove all items of this product

    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        EC: -1,
        EM: "Giỏ hàng không tồn tại"
      });
    }

    if (color) {
      cart.items = cart.items.filter(
        item => !(item.productId.toString() === productId && item.color === color)
      );
    } else {
      cart.items = cart.items.filter(
        item => item.productId.toString() !== productId
      );
    }

    cart.updatedAt = new Date();
    await cart.save();

    return res.status(200).json({
      EC: 0,
      DT: cart,
      EM: "Xóa sản phẩm khỏi giỏ hàng thành công"
    });
  } catch (error) {
    console.error("Error in removeCartItem:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi xóa sản phẩm khỏi giỏ hàng"
    });
  }
};

// DELETE /v1/api/cart/clear
const clearCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ userId });
    if (cart) {
      cart.items = [];
      cart.updatedAt = new Date();
      await cart.save();
    }
    return res.status(200).json({
      EC: 0,
      EM: "Làm trống giỏ hàng thành công"
    });
  } catch (error) {
    console.error("Error in clearCart:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi hệ thống khi làm trống giỏ hàng"
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};
