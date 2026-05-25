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

export {
  createUserApi, loginApi, getUserApi, getProductsApi, getProductApi
}
