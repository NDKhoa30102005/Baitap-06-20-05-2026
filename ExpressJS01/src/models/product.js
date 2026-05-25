const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true, index: true },
    stock: { type: Number, required: true, default: 0 },
    sold: { type: Number, required: true, default: 0 },
    views: { type: Number, default: 0, index: true },
    isNewProduct: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    description: { type: String, default: '' },
    images: [{ type: String }],
    createdAt: { type: Date, default: Date.now }
  },
  {
    versionKey: false
  }
);

productSchema.set('toJSON', {
  virtuals: true,
  transform: (_, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  }
});

const Product = mongoose.model('product', productSchema);

module.exports = Product;