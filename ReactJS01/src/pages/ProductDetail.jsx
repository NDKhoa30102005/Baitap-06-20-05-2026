import React, { Component, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { 
  ArrowLeftOutlined, 
  ShoppingCartOutlined, 
  SafetyCertificateOutlined,
  TagOutlined,
  DatabaseOutlined,
  HeartOutlined,
  CarOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import ProductCard from '../components/ProductCard';
import { formatCurrency } from '../data/products';
import { getProductApi, getProductsApi, addToCartApi } from '../util/api';
import { notification } from 'antd';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const imagePlaceholder =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="%230f172a"/><stop offset="1" stop-color="%23111d3a"/></linearGradient></defs><rect width="1200" height="900" fill="url(%23g)"/><circle cx="250" cy="220" r="110" fill="%231e293b"/><rect x="160" y="380" width="880" height="260" rx="36" fill="%231b2437"/><text x="160" y="790" fill="%2394a3b8" font-family="Arial, sans-serif" font-size="42">Không có ảnh sản phẩm</text></svg>';

const normalizeImages = (product) => {
  const images = [
    ...(Array.isArray(product?.images) ? product.images : []),
    product?.image,
    product?.thumbnail,
    product?.coverImage
  ].filter(Boolean);

  return images.length > 0 ? images : [imagePlaceholder];
};

const ProductDetailPage = () => {
  const { productId } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [apiProduct, setApiProduct] = useState(null);
  const [apiProducts, setApiProducts] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [swiperRef, setSwiperRef] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(0);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    if (isOutOfStock || isAdding) return;
    setIsAdding(true);
    try {
      const colors = ['Đỏ', 'Đen', 'Xanh'];
      const colorName = colors[selectedColor] || 'Đen';
      const res = await addToCartApi(product.id || product._id, quantity, colorName);
      if (res && res.EC === 0) {
        notification.success({
          message: 'Thêm giỏ hàng',
          description: `Đã thêm ${quantity} sản phẩm màu ${colorName} vào giỏ hàng.`
        });
        window.dispatchEvent(new Event('cartUpdate'));
      } else {
        notification.error({
          message: 'Thêm giỏ hàng thất bại',
          description: res?.EM || 'Không thể thêm sản phẩm.'
        });
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi giỏ hàng',
        description: error?.EM || 'Không thể kết nối máy chủ'
      });
    } finally {
      setIsAdding(false);
    }
  };

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const [singleProduct, productList] = await Promise.all([
          getProductApi(productId),
          getProductsApi()
        ]);

        // Validate singleProduct has actual product data
        const isValidProduct = singleProduct && typeof singleProduct === 'object' && (singleProduct.id || singleProduct._id || singleProduct.slug);
        setApiProduct(isValidProduct ? singleProduct : null);

        // Validate productList has items array
        const isValidList = productList && typeof productList === 'object' && Array.isArray(productList.items);
        setApiProducts(isValidList ? productList : { items: [] });
      } catch (error) {
        console.error('Failed to load product detail from MongoDB API.', error);
        setApiProduct(null);
        setApiProducts({ items: [] });
      } finally {
        setIsLoading(false);
      }
    };

    setIsLoading(true);
    loadProduct();
  }, [productId]);

  const products = useMemo(() => (Array.isArray(apiProducts?.items) ? apiProducts.items : []), [apiProducts]);
  const product = useMemo(() => apiProduct || products.find((item) => item.id === productId || item.slug === productId), [apiProduct, productId, products]);

  const similarProducts = useMemo(() => {
    if (!product) {
      return [];
    }

    const list = Array.isArray(products) ? products : [];
    return list.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);
  }, [product, products]);

  const images = useMemo(() => (product ? normalizeImages(product) : [imagePlaceholder]), [product]);

  const handleImageError = (event) => {
    if (event.currentTarget.dataset.fallbackApplied === 'true') {
      return;
    }

    event.currentTarget.dataset.fallbackApplied = 'true';
    event.currentTarget.src = imagePlaceholder;
  };

  useEffect(() => {
    if (product) {
      setQuantity(product.stock > 0 ? 1 : 0);
    }
  }, [product]);

  useEffect(() => {
    setActiveImageIndex(0);
    swiperRef?.slideTo(0);
  }, [productId, swiperRef]);

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-5xl items-center justify-center px-4 py-10">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/10 bg-slate-900/50 p-12 text-center backdrop-blur-xl shadow-2xl">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute h-full w-full animate-ping rounded-full bg-amber-400/20" />
            <span className="h-10 w-10 animate-spin rounded-full border-4 border-amber-400/10 border-t-amber-400" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Đang đồng bộ dữ liệu</p>
          <p className="text-xs text-slate-400">Đang kết nối MongoDB để lấy thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-5xl items-center justify-center px-4 py-10 text-center">
        <div className="rounded-[2.5rem] border border-white/10 bg-slate-900/40 p-12 backdrop-blur-xl shadow-2xl">
          <p className="text-sm uppercase tracking-[0.4em] text-rose-400 font-bold">Không tìm thấy</p>
          <h2 className="mt-4 text-3xl font-black text-white">Sản phẩm không tồn tại hoặc đã bị gỡ bỏ</h2>
          <p className="mt-2 text-slate-400 text-sm max-w-md mx-auto">Vui lòng kiểm tra lại đường dẫn hoặc quay trở lại trang chủ cửa hàng để lựa chọn các sản phẩm khác.</p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 px-8 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition duration-300 hover:scale-105 hover:from-amber-400 hover:to-amber-300"
          >
            <ArrowLeftOutlined /> Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const handleIncrease = () => {
    setQuantity((current) => Math.min(current + 1, product.stock));
  };

  const handleDecrease = () => {
    setQuantity((current) => Math.max(current - 1, 1));
  };

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <Link to="/" className="transition hover:text-amber-400">Home</Link>
        <span>&gt;</span>
        <span className="text-slate-400/90">{product.category}</span>
        <span>&gt;</span>
        <span className="text-white line-clamp-1 max-w-[200px] sm:max-w-xs">{product.name}</span>
      </nav>
      
      {/* Thin Divider Line under breadcrumb */}
      <div className="mb-8 border-b border-white/10" />

      {/* Main product design */}
      <section className="overflow-hidden rounded-[2.5rem] border border-white/10 bg-slate-950/30 p-6 lg:p-10 shadow-2xl backdrop-blur-md">
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
          
          {/* Left panel: Images (Vertical Thumbnails next to Swiper Carousel) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-[80px_1fr] gap-5">
            
            {/* Thumbnails vertical stack on the left */}
            {images.length > 1 && (
              <div className="flex flex-row sm:flex-col gap-3 sm:w-20 shrink-0 order-2 sm:order-1 justify-start">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => {
                      setActiveImageIndex(index);
                      swiperRef?.slideTo(index);
                    }}
                    className={`aspect-square w-16 sm:w-full overflow-hidden rounded-2xl border-2 transition duration-300 ${
                      activeImageIndex === index 
                        ? 'border-amber-400 ring-2 ring-amber-400/30' 
                        : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/20'
                    }`}
                  >
                    <img 
                      src={image} 
                      alt={`${product.name} ${index + 1}`} 
                      onError={handleImageError} 
                      className="h-full w-full object-cover" 
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Large active main image in the middle (using Swiper with stable heights) */}
            <div className="relative w-full h-[350px] sm:h-[450px] md:h-[550px] rounded-[2rem] overflow-hidden border border-white/10 bg-slate-950/70 order-1 sm:order-2">
              
              {/* Product Badges */}
              <div className="absolute left-6 top-6 z-10 flex flex-col gap-2">
                {product.isNew && (
                  <span className="rounded-full bg-cyan-400/10 border border-cyan-400/30 px-3.5 py-1 text-[10px] font-bold text-cyan-300 uppercase tracking-widest backdrop-blur-md">
                    New
                  </span>
                )}
                {product.isBestSeller && (
                  <span className="rounded-full bg-amber-400/10 border border-amber-400/30 px-3.5 py-1 text-[10px] font-bold text-amber-300 uppercase tracking-widest backdrop-blur-md">
                    Best seller
                  </span>
                )}
              </div>

              {images.length > 1 ? (
                <Swiper
                  modules={[Navigation, Pagination]}
                  navigation
                  pagination={{ clickable: true }}
                  onSwiper={setSwiperRef}
                  onSlideChange={(swiper) => setActiveImageIndex(swiper.activeIndex)}
                  initialSlide={activeImageIndex}
                  className="product-detail-swiper h-full w-full"
                >
                  {images.map((image, index) => (
                    <SwiperSlide key={`${image}-${index}`}>
                      <div className="relative flex h-full w-full items-center justify-center bg-slate-950">
                        <img
                          src={image}
                          alt={product.name}
                          onError={handleImageError}
                          className="h-full w-full object-contain p-6"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : (
                <div className="relative flex h-full w-full items-center justify-center bg-slate-950">
                  <img
                    src={images[0]}
                    alt={product.name}
                    onError={handleImageError}
                    className="h-full w-full object-contain p-6"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Details Info, Color select, Quantity, Add to Cart (Synchronized theme) */}
          <section className="lg:col-span-5 flex flex-col justify-between p-2">
            <div className="space-y-6">
              
              {/* Product Title */}
              <h1 className="text-4xl font-extrabold leading-tight text-white">{product.name}</h1>
              
              {/* Short description */}
              <p className="text-base leading-relaxed text-slate-300 font-medium">
                {product.description || 'Chất lượng vải cao cấp, phom dáng chuẩn, được hoàn thiện thủ công tỉ mỉ từng chi tiết, đem lại sự tự tin và thoải mái tối đa cho người mặc.'}
              </p>

              {/* Free Delivery box (gray/glassmorphism banner) */}
              <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 px-5 py-4 text-xs font-bold uppercase tracking-widest text-slate-200">
                <CarOutlined className="text-amber-400 text-lg" />
                <span>Free Delivery</span>
              </div>

              {/* Pricing & Stars Rating Row */}
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-b border-white/10 py-5">
                <div>
                  <span className="text-sm text-slate-500 line-through block font-bold">
                    {formatCurrency(product.price * 1.25)}
                  </span>
                  <span className="text-3xl font-black text-amber-400 mt-1 block">
                    {formatCurrency(product.price)}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm text-amber-400 bg-amber-400/5 border border-amber-400/10 px-3.5 py-2 rounded-full">
                  <span>★</span><span>★</span><span>★</span><span>★</span><span className="text-slate-600">★</span>
                  <span className="text-xs text-slate-400 font-bold ml-1">(4.0)</span>
                </div>
              </div>

              {/* Stats pill */}
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-400">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                  <DatabaseOutlined className="text-[10px]" /> Kho: {product.stock}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                  <TagOutlined className="text-[10px]" /> Đã bán: {product.sold}
                </span>
              </div>

              {/* Select Color (Red, Black, Blue options matched) */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Color:</p>
                <div className="flex items-center gap-3">
                  {[
                    { hex: '#ef4444', name: 'Đỏ' },
                    { hex: '#0f172a', name: 'Đen' },
                    { hex: '#3b82f6', name: 'Xanh' }
                  ].map((color, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedColor(index)}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                      className={`h-8 w-8 rounded-full border-2 transition duration-200 cursor-pointer ${
                        selectedColor === index 
                          ? 'border-amber-400 scale-110 ring-2 ring-amber-400/30' 
                          : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Quantity selector & Add to Cart Counter Row */}
              <div className="space-y-4 pt-4 border-t border-white/5">
                <div className="flex flex-wrap items-center gap-4">
                  
                  {/* Quantity label & Selector */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Quantity:</span>
                    <div className="flex items-center border border-white/10 bg-white/5 rounded-xl p-1 h-12 shrink-0">
                      <button
                        type="button"
                        disabled={isOutOfStock || quantity <= 1}
                        onClick={handleDecrease}
                        className="w-10 h-full flex items-center justify-center text-lg font-bold text-slate-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        -
                      </button>
                      <span className="w-10 text-center text-base font-bold text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isOutOfStock || quantity >= product.stock}
                        onClick={handleIncrease}
                        className="w-10 h-full flex items-center justify-center text-lg font-bold text-slate-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Add to Cart button (Amber brand color match) */}
                  <button
                    type="button"
                    disabled={isOutOfStock || isAdding}
                    onClick={handleAddToCart}
                    className={`flex-1 h-12 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-extrabold uppercase tracking-widest transition duration-300 ${
                      !isOutOfStock 
                        ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 hover:scale-[1.02] shadow-lg shadow-amber-400/10 cursor-pointer' 
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                    }`}
                  >
                    <ShoppingCartOutlined className="text-base" /> {isAdding ? 'Đang thêm...' : isOutOfStock ? 'Hết hàng' : 'ADD TO CART'}
                  </button>

                  {/* Wishlist button */}
                  <button
                    type="button"
                    className="w-12 h-12 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:text-rose-400 hover:border-rose-400/30 flex items-center justify-center text-base transition duration-300 hover:scale-105 cursor-pointer"
                  >
                    <HeartOutlined />
                  </button>

                </div>

                {isOutOfStock && (
                  <p className="text-xs text-rose-400 font-bold uppercase tracking-wider">
                    Sản phẩm này tạm thời hết hàng trong kho.
                  </p>
                )}
              </div>

            </div>

            {/* Trust assurances info */}
            <div className="mt-8 pt-4 border-t border-white/5 flex flex-wrap justify-between items-center gap-3 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <SafetyCertificateOutlined className="text-amber-400" />
                <span>Đổi trả trong 7 ngày miễn phí</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircleOutlined className="text-cyan-400" />
                <span>Thương hiệu chính hãng 100%</span>
              </div>
            </div>

          </section>
        </div>
      </section>

      {/* Similar products section */}
      <section className="mt-12 space-y-6 pb-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-amber-400 font-bold">Gợi ý dành riêng cho bạn</p>
            <h2 className="mt-2 text-2xl font-black text-white">Sản phẩm tương tự cùng danh mục</h2>
          </div>
          <p className="text-xs text-slate-400">Xem thêm các mẫu thiết kế {product.category} chất lượng khác tại cửa hàng.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {similarProducts.length > 0 ? (
            similarProducts.map((item) => <ProductCard key={item.id} product={item} />)
          ) : (
            <div className="col-span-full rounded-3xl border border-dashed border-white/10 bg-slate-900/10 p-12 text-center text-slate-400">
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Chưa có sản phẩm cùng danh mục</p>
              <p className="mt-1 text-xs text-slate-600">Chúng tôi sẽ sớm bổ sung thêm nhiều thiết kế {product.category} trong thời gian tới.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-5xl px-4 py-10 text-center">
          <div className="rounded-[2.5rem] border border-rose-500/20 bg-rose-500/5 p-12 backdrop-blur-xl shadow-2xl">
            <p className="text-sm uppercase tracking-[0.4em] text-rose-400 font-bold">Ứng dụng bị lỗi (Render Crash)</p>
            <h2 className="mt-4 text-2xl font-black text-white">Đã xảy ra lỗi khi hiển thị trang chi tiết</h2>
            <pre className="mt-4 overflow-auto rounded-xl bg-slate-950 p-4 text-left text-xs font-mono text-rose-300 border border-white/5 whitespace-pre-wrap">
              {this.state.error?.stack || this.state.error?.message || String(this.state.error)}
            </pre>
            <Link
              to="/"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3 text-sm font-bold text-slate-950 transition duration-300 hover:scale-105"
            >
              Quay lại trang chủ
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const ProductDetailPageWithErrorBoundary = () => (
  <ErrorBoundary>
    <ProductDetailPage />
  </ErrorBoundary>
);

export default ProductDetailPageWithErrorBoundary;