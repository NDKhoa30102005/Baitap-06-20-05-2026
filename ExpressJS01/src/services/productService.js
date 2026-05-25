const {
  getProductsRepository,
  getProductByIdRepository,
  seedProductsIfEmpty
} = require('../repositories/productRepository');

const getProductsService = async (query = {}) => {
  return getProductsRepository(query);
};

const getProductByIdService = async (id) => {
  return getProductByIdRepository(id);
};

const seedProductsService = async () => {
  return seedProductsIfEmpty();
};

module.exports = {
  getProductsService,
  getProductByIdService,
  seedProductsService
};