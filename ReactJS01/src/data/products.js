const imageBase = 'https://images.unsplash.com';

export const dummyProducts = [
  {
    id: 'shirt-001',
    slug: 'ao-so-mi-linen-slim-fit',
    name: 'Áo sơ mi Linen Slim Fit',
    price: 499000,
    category: 'Sơ mi',
    stock: 18,
    sold: 124,
    isNew: true,
    isBestSeller: true,
    description: 'Chất linen mát, form đứng, phù hợp đi làm và hẹn hò cuối tuần.',
    createdAt: '2026-05-18T09:00:00.000Z',
    images: [
      `${imageBase}/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=80`
    ]
  },
  {
    id: 'polo-002',
    slug: 'ao-polo-pique-premium',
    name: 'Áo Polo Pique Premium',
    price: 429000,
    category: 'Polo',
    stock: 32,
    sold: 201,
    isNew: false,
    isBestSeller: true,
    description: 'Bề mặt pique thoáng khí, cổ bo chắc chắn, giữ form tốt sau nhiều lần giặt.',
    createdAt: '2026-05-12T09:00:00.000Z',
    images: [
      `${imageBase}/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80`
    ]
  },
  {
    id: 'jeans-003',
    slug: 'quan-jean-straight-fit',
    name: 'Quần Jean Straight Fit',
    price: 639000,
    category: 'Quần jean',
    stock: 24,
    sold: 168,
    isNew: true,
    isBestSeller: false,
    description: 'Wash xanh đậm, dáng thẳng hiện đại, dễ phối với sneaker hoặc boots.',
    createdAt: '2026-05-22T09:00:00.000Z',
    images: [
      `${imageBase}/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80`
    ]
  },
  {
    id: 'trouser-004',
    slug: 'quan-tay-anh-ly-cong-so',
    name: 'Quần Tây Ấn Lý Công Sở',
    price: 589000,
    category: 'Quần tây',
    stock: 15,
    sold: 94,
    isNew: false,
    isBestSeller: false,
    description: 'Ống đứng, chất vải có độ rủ đẹp, hợp môi trường văn phòng lịch sự.',
    createdAt: '2026-05-10T09:00:00.000Z',
    images: [
      `${imageBase}/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=900&q=80`
    ]
  },
  {
    id: 'jacket-005',
    slug: 'ao-khoac-bomber-nylon',
    name: 'Áo Khoác Bomber Nylon',
    price: 829000,
    category: 'Áo khoác',
    stock: 12,
    sold: 77,
    isNew: true,
    isBestSeller: false,
    description: 'Lớp ngoài chống gió nhẹ, dáng bomber thể thao, hợp phong cách streetwear.',
    createdAt: '2026-05-23T09:00:00.000Z',
    images: [
      `${imageBase}/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80`
    ]
  },
  {
    id: 'tee-006',
    slug: 'ao-thun-cotton-heavyweight',
    name: 'Áo Thun Cotton Heavyweight',
    price: 329000,
    category: 'Áo thun',
    stock: 40,
    sold: 248,
    isNew: false,
    isBestSeller: true,
    description: 'Vải cotton dày vừa, bề mặt mịn, là món đồ nền tủ đồ nam giới nên có.',
    createdAt: '2026-05-15T09:00:00.000Z',
    images: [
      `${imageBase}/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=900&q=80`,
      `${imageBase}/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80`
    ]
  }
];

export const formatCurrency = (value) => new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND'
}).format(value);

export const resolveProductArray = (input, fallback = dummyProducts) => {
  if (Array.isArray(input) && input.length > 0) {
    return input;
  }

  if (Array.isArray(input?.products) && input.products.length > 0) {
    return input.products;
  }

  if (Array.isArray(input?.data) && input.data.length > 0) {
    return input.data;
  }

  if (Array.isArray(input?.items) && input.items.length > 0) {
    return input.items;
  }

  return fallback;
};

export const getProductImage = (product) => {
  const images = Array.isArray(product?.images) ? product.images : [];
  return images[0] || product?.image || '';
};