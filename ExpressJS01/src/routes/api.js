const express = require('express');
const { createUser, handleLogin, getUser, getAccount } = require('../controllers/userController');
const { getProducts, getProductById } = require('../controllers/productController');
const auth = require('../middleware/auth');
const delay = require('../middleware/delay');

// Import new controllers and middlewares
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require('../controllers/cartController');
const { createOrder, getOrders, getOrderDetail, cancelOrder } = require('../controllers/orderController');
const { getSellerOrders, updateOrderStatus, handleCancelRequest } = require('../controllers/sellerController');
const { isSeller } = require('../middleware/role');
const { validateCartAddUpdate, validateCheckout } = require('../middleware/validation');

const routerAPI = express.Router();

routerAPI.all("*", auth);

routerAPI.get("/", (req, res) => {
  return res.status(200).json("Hello world api")
})

routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);

routerAPI.get("/user", getUser);
routerAPI.get("/account", delay, getAccount);
routerAPI.get("/products", getProducts);
routerAPI.get("/products/:productId", getProductById);

// Cart Routes
routerAPI.get("/cart", getCart);
routerAPI.post("/cart/add", validateCartAddUpdate, addToCart);
routerAPI.put("/cart/update", validateCartAddUpdate, updateCartItem);
routerAPI.delete("/cart/remove/:id", removeCartItem);
routerAPI.delete("/cart/clear", clearCart);

// Order & Checkout Routes
routerAPI.post("/orders", validateCheckout, createOrder);
routerAPI.get("/orders", getOrders);
routerAPI.get("/orders/:orderId", getOrderDetail);
routerAPI.post("/orders/:orderId/cancel", cancelOrder);

// Seller Management Routes (requires Shop/Admin role)
routerAPI.get("/seller/orders", isSeller, getSellerOrders);
routerAPI.put("/seller/orders/:orderId/status", isSeller, updateOrderStatus);
routerAPI.put("/seller/orders/:orderId/cancel-request", isSeller, handleCancelRequest);

module.exports = routerAPI; //export default
