import instance from './axios.customize';

const createUserApi = (name, email, password) => {
  const data = {
    name, email, password
  }

  return instance.post("/v1/api/register", data)
}

const loginApi = (email, password) => {
  const data = {
    email, password
  }

  return instance.post("/v1/api/login", data)
}

const getUserApi = () => {
  return instance.get("/v1/api/user")
}

const getProductsApi = (params = {}) => {
  return instance.get('/v1/api/products', { params });
}

const getProductApi = (productId) => {
  return instance.get(`/v1/api/products/${productId}`);
}

// Cart APIs
const getCartApi = () => {
  return instance.get("/v1/api/cart");
};

const addToCartApi = (productId, quantity, color) => {
  return instance.post("/v1/api/cart/add", { productId, quantity, color });
};

const updateCartApi = (productId, quantity, color) => {
  return instance.put("/v1/api/cart/update", { productId, quantity, color });
};

const removeCartItemApi = (productId, color) => {
  const url = color ? `/v1/api/cart/remove/${productId}?color=${encodeURIComponent(color)}` : `/v1/api/cart/remove/${productId}`;
  return instance.delete(url);
};

const clearCartApi = () => {
  return instance.delete("/v1/api/cart/clear");
};

// Order & Checkout APIs
const createOrderApi = (shippingAddress, paymentMethod) => {
  return instance.post("/v1/api/orders", { shippingAddress, paymentMethod });
};

const getOrdersApi = () => {
  return instance.get("/v1/api/orders");
};

const getOrderDetailApi = (orderId) => {
  return instance.get(`/v1/api/orders/${orderId}`);
};

const cancelOrderApi = (orderId) => {
  return instance.post(`/v1/api/orders/${orderId}/cancel`);
};

// Seller APIs
const getSellerOrdersApi = (params = {}) => {
  return instance.get("/v1/api/seller/orders", { params });
};

const updateOrderStatusApi = (orderId, status, note) => {
  return instance.put(`/v1/api/seller/orders/${orderId}/status`, { status, note });
};

const handleCancelRequestApi = (orderId, action, note) => {
  return instance.put(`/v1/api/seller/orders/${orderId}/cancel-request`, { action, note });
};

export {
  createUserApi,
  loginApi,
  getUserApi,
  getProductsApi,
  getProductApi,
  getCartApi,
  addToCartApi,
  updateCartApi,
  removeCartItemApi,
  clearCartApi,
  createOrderApi,
  getOrdersApi,
  getOrderDetailApi,
  cancelOrderApi,
  getSellerOrdersApi,
  updateOrderStatusApi,
  handleCancelRequestApi
}
