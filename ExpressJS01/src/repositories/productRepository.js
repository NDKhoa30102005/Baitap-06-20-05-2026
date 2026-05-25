const mongoose = require('mongoose');
const Product = require('../models/product');

const productSeedData = [
  {
    slug: 'ao-so-mi-linen-slim-fit',
    name: 'Áo sơ mi Linen Slim Fit',
    price: 499000,
    category: 'Sơ mi',
    stock: 18,
    sold: 124,
    views: 950,
    isNewProduct: true,
    isBestSeller: true,
    description: 'Chất linen mát, form đứng, phù hợp đi làm và hẹn hò cuối tuần.',
    createdAt: '2026-05-18T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'ao-polo-pique-premium',
    name: 'Áo Polo Pique Premium',
    price: 429000,
    category: 'Polo',
    stock: 32,
    sold: 201,
    views: 1200,
    isNewProduct: false,
    isBestSeller: true,
    description: 'Bề mặt pique thoáng khí, cổ bo chắc chắn, giữ form tốt sau nhiều lần giặt.',
    createdAt: '2026-05-12T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'quan-jean-straight-fit',
    name: 'Quần Jean Straight Fit',
    price: 639000,
    category: 'Quần jean',
    stock: 24,
    sold: 168,
    views: 840,
    isNewProduct: true,
    isBestSeller: false,
    description: 'Wash xanh đậm, dáng thẳng hiện đại, dễ phối với sneaker hoặc boots.',
    createdAt: '2026-05-22T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582552938357-32b906df43cd?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'quan-tay-anh-ly-cong-so',
    name: 'Quần Tây Ấn Lý Công Sở',
    price: 589000,
    category: 'Quần tây',
    stock: 15,
    sold: 94,
    views: 760,
    isNewProduct: false,
    isBestSeller: false,
    description: 'Ống đứng, chất vải có độ rủ đẹp, hợp môi trường văn phòng lịch sự.',
    createdAt: '2026-05-10T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'ao-khoac-bomber-nylon',
    name: 'Áo Khoác Bomber Nylon',
    price: 829000,
    category: 'Áo khoác',
    stock: 12,
    sold: 77,
    views: 1100,
    isNewProduct: true,
    isBestSeller: false,
    description: 'Lớp ngoài chống gió nhẹ, dáng bomber thể thao, hợp phong cách streetwear.',
    createdAt: '2026-05-23T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'ao-thun-cotton-heavyweight',
    name: 'Áo Thun Cotton Heavyweight',
    price: 329000,
    category: 'Áo thun',
    stock: 40,
    sold: 248,
    views: 1350,
    isNewProduct: false,
    isBestSeller: true,
    description: 'Vải cotton dày vừa, bề mặt mịn, là món đồ nền tủ đồ nam giới nên có.',
    createdAt: '2026-05-15T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'ao-thun-oversize-streetwear',
    name: 'Áo thun Oversize Streetwear',
    price: 349000,
    category: 'Áo thun',
    stock: 50,
    sold: 180,
    views: 1680,
    isNewProduct: true,
    isBestSeller: true,
    description: 'Thiết kế oversize cá tính, chất cotton 100% co giãn tốt, mát mẻ năng động.',
    createdAt: '2026-05-24T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'vi-da-nam-saffiano-premium',
    name: 'Ví da nam Saffiano Premium',
    price: 450000,
    category: 'Phụ kiện',
    stock: 15,
    sold: 40,
    views: 620,
    isNewProduct: false,
    isBestSeller: false,
    description: 'Vải da saffiano cao cấp chống trầy xước, thiết kế nhiều ngăn đựng tiện lợi.',
    createdAt: '2026-05-14T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1627124765135-56c33fc36eab?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'that-lung-da-bo-nguyen-tam',
    name: 'Thắt lưng da bò nguyên tấm',
    price: 490000,
    category: 'Phụ kiện',
    stock: 20,
    sold: 65,
    views: 890,
    isNewProduct: true,
    isBestSeller: false,
    description: 'Chất liệu da bò tự nhiên 100%, khoá kim loại không gỉ, bền bỉ theo thời gian.',
    createdAt: '2026-05-25T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'quan-short-kaki-smart-casual',
    name: 'Quần Short Kaki Smart Casual',
    price: 299000,
    category: 'Quần short',
    stock: 35,
    sold: 150,
    views: 920,
    isNewProduct: false,
    isBestSeller: true,
    description: 'Chất kaki dày dặn có co giãn nhẹ, thích hợp mặc ở nhà hoặc đi dạo phố.',
    createdAt: '2026-05-13T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'ao-khoac-gio-du-2-lop',
    name: 'Áo khoác gió dù 2 lớp',
    price: 689000,
    category: 'Áo khoác',
    stock: 22,
    sold: 90,
    views: 750,
    isNewProduct: true,
    isBestSeller: false,
    description: 'Chất vải dù chống nước nhẹ và cản gió cực tốt, thiết kế mũ trùm tháo rời.',
    createdAt: '2026-05-26T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'kinh-ram-gong-acetate-uv',
    name: 'Kính râm gọng Acetate UV',
    price: 399000,
    category: 'Phụ kiện',
    stock: 25,
    sold: 80,
    views: 1420,
    isNewProduct: false,
    isBestSeller: true,
    description: 'Gọng kính Acetate bóng bẩy chắc chắn, tròng kính chống hoàn toàn tia UV400 bảo vệ mắt.',
    createdAt: '2026-05-16T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'ao-vest-blazer-lich-lam',
    name: 'Áo vest Blazer lịch lãm',
    price: 1250000,
    category: 'Áo khoác',
    stock: 12,
    sold: 45,
    views: 1850,
    isNewProduct: true,
    isBestSeller: true,
    description: 'Chất liệu vải cao cấp, phom đứng chuẩn chỉnh, tạo vẻ ngoài chuyên nghiệp và sang trọng.',
    createdAt: '2026-05-27T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'giay-sneaker-retro',
    name: 'Giày Sneaker phong cách Retro',
    price: 899000,
    category: 'Phụ kiện',
    stock: 18,
    sold: 112,
    views: 2100,
    isNewProduct: true,
    isBestSeller: true,
    description: 'Dáng giày cổ điển năng động, đế cao su êm chân chống trơn trượt hiệu quả.',
    createdAt: '2026-05-28T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=900&q=80'
    ]
  },
  {
    slug: 'quan-jogger-kaki-nam',
    name: 'Quần Jogger Kaki nam',
    price: 399000,
    category: 'Quần tây',
    stock: 30,
    sold: 145,
    views: 980,
    isNewProduct: false,
    isBestSeller: false,
    description: 'Cạp thun co giãn thoải mái, gấu quần bo trẻ trung, chất kaki cực bền.',
    createdAt: '2026-05-20T09:00:00.000Z',
    images: [
      'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80'
    ]
  }
];

const normalizeArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.products)) {
    return value.products;
  }

  if (Array.isArray(value?.data)) {
    return value.data;
  }

  if (Array.isArray(value?.items)) {
    return value.items;
  }

  return [];
};

const toPlainProduct = (product) => {
  if (!product) {
    return null;
  }

  const plain = typeof product.toObject === 'function' ? product.toObject() : product;

  return {
    id: plain._id ? plain._id.toString() : plain.id,
    slug: plain.slug,
    name: plain.name,
    price: plain.price,
    category: plain.category,
    stock: plain.stock,
    sold: plain.sold,
    views: plain.views || 0,
    isNew: Boolean(plain.isNewProduct),
    isBestSeller: Boolean(plain.isBestSeller),
    description: plain.description,
    createdAt: plain.createdAt ? new Date(plain.createdAt).toISOString() : new Date().toISOString(),
    images: Array.isArray(plain.images) ? plain.images : []
  };
};

const seedProductsIfEmpty = async () => {
  // Check if we have broken unsplash collection images or generic products
  const hasOldProducts = await Product.findOne({
    $or: [
      { name: /Product/i },
      { images: /source.unsplash.com/i }
    ]
  });

  const hasCorrectPoloImage = await Product.findOne({
    slug: 'ao-polo-pique-premium',
    images: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=900&q=80'
  });

  const totalProducts = await Product.countDocuments();
  if (totalProducts < 15 || hasOldProducts || !hasCorrectPoloImage) {
    console.log(">>> Found old, generic or outdated product images, cleaning up...");
    await Product.deleteMany({});
    console.log(">>> Cleared old products collection.");
  }

  const updatedTotal = await Product.countDocuments();
  if (updatedTotal === 0) {
    console.log(">>> Seeding new product details into MongoDB...");
    try {
      await Product.insertMany(productSeedData);
      console.log(">>> Seeded successfully!");
    } catch (error) {
      if (error?.code !== 11000) {
        throw error;
      }
    }
  }
};

const parsePositiveInteger = (value, fallback) => {
  const parsedValue = Number.parseInt(value, 10);
  return Number.isFinite(parsedValue) && parsedValue > 0 ? parsedValue : fallback;
};

const filterProducts = (products, query = {}) => {
  let result = normalizeArray(products);
  const search = String(query.search || '').trim().toLowerCase();
  const category = String(query.category || '').trim();
  const priceRange = String(query.priceRange || '').trim();
  const isNew = query.isNew === 'true';
  const isBestSeller = query.isBestSeller === 'true';
  const sort = String(query.sort || 'createdAt_desc').trim();

  if (search) {
    result = result.filter((item) => item.name.toLowerCase().includes(search));
  }

  if (category && category !== 'Tất cả') {
    result = result.filter((item) => item.category === category);
  }

  if (priceRange === 'under-500') {
    result = result.filter((item) => item.price < 500000);
  }

  if (priceRange === '500-800') {
    result = result.filter((item) => item.price >= 500000 && item.price <= 800000);
  }

  if (priceRange === 'above-800') {
    result = result.filter((item) => item.price > 800000);
  }

  if (isNew) {
    result = result.filter((item) => item.isNew);
  }

  if (isBestSeller) {
    result = result.filter((item) => item.isBestSeller);
  }

  if (sort === 'price_asc') {
    result = [...result].sort((left, right) => left.price - right.price);
  } else if (sort === 'price_desc') {
    result = [...result].sort((left, right) => right.price - left.price);
  } else if (sort === 'sold_desc') {
    result = [...result].sort((left, right) => right.sold - left.sold);
  } else if (sort === 'views_desc') {
    result = [...result].sort((left, right) => right.views - left.views);
  } else {
    result = [...result].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  }

  return result;
};

const getProductsRepository = async (query = {}) => {
  await seedProductsIfEmpty();

  const products = await Product.find({}).sort({ createdAt: -1 });
  const plainProducts = products.map(toPlainProduct);
  const filteredProducts = filterProducts(plainProducts, query);
  const shouldPaginate = query.page !== undefined || query.limit !== undefined;

  if (!shouldPaginate) {
    return {
      items: filteredProducts,
      meta: {
        totalItems: filteredProducts.length,
        totalPages: 1,
        currentPage: 1,
        pageSize: filteredProducts.length
      }
    };
  }

  const pageSize = parsePositiveInteger(query.limit, 4);
  const currentPage = parsePositiveInteger(query.page, 1);
  const totalItems = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const items = filteredProducts.slice(startIndex, startIndex + pageSize);

  return {
    items,
    meta: {
      totalItems,
      totalPages,
      currentPage: safePage,
      pageSize
    }
  };
};

const getProductByIdRepository = async (id) => {
  await seedProductsIfEmpty();

  const query = mongoose.Types.ObjectId.isValid(id)
    ? { $or: [{ _id: id }, { slug: id }] }
    : { slug: id };

  const product = await Product.findOne(query);
  return toPlainProduct(product);
};

module.exports = {
  getProductsRepository,
  getProductByIdRepository,
  seedProductsIfEmpty
};