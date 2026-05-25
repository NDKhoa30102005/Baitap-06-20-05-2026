import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../components/context/auth.context';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';
import { formatCurrency } from '../data/products';
import { getProductsApi } from '../util/api';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const HomePage = () => {
  const { auth, logout } = useContext(AuthContext);
  const [catalogResponse, setCatalogResponse] = useState(null);
  const [filteredResponse, setFilteredResponse] = useState(null);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [isFilteredLoading, setIsFilteredLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const [priceRange, setPriceRange] = useState('all');
  const [showNewOnly, setShowNewOnly] = useState(false);
  const [showBestSellerOnly, setShowBestSellerOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [filteredMeta, setFilteredMeta] = useState({ totalPages: 1, currentPage: 1, totalItems: 0, pageSize: 4 });

  const [topSoldProducts, setTopSoldProducts] = useState([]);
  const [topViewsProducts, setTopViewsProducts] = useState([]);
  const [isTopSoldLoading, setIsTopSoldLoading] = useState(true);
  const [isTopViewsLoading, setIsTopViewsLoading] = useState(true);

  const pageSize = 4;

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [catalogData, soldData, viewsData] = await Promise.all([
          getProductsApi(),
          getProductsApi({ limit: 10, sort: 'sold_desc' }),
          getProductsApi({ limit: 10, sort: 'views_desc' })
        ]);

        if (catalogData && Array.isArray(catalogData.items)) {
          setCatalogResponse(catalogData);
        } else {
          setCatalogResponse({ items: [] });
        }

        if (soldData && Array.isArray(soldData.items)) {
          setTopSoldProducts(soldData.items);
        } else {
          setTopSoldProducts([]);
        }

        if (viewsData && Array.isArray(viewsData.items)) {
          setTopViewsProducts(viewsData.items);
        } else {
          setTopViewsProducts([]);
        }
      } catch (error) {
        console.error('Failed to load initial data from MongoDB API.', error);
        setCatalogResponse({ items: [] });
        setTopSoldProducts([]);
        setTopViewsProducts([]);
      } finally {
        setIsCatalogLoading(false);
        setIsTopSoldLoading(false);
        setIsTopViewsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const products = useMemo(() => (Array.isArray(catalogResponse?.items) ? catalogResponse.items : []), [catalogResponse]);

  const filterParams = useMemo(() => ({
    search: searchText,
    category,
    priceRange,
    isNew: showNewOnly,
    isBestSeller: showBestSellerOnly,
    sort: showBestSellerOnly ? 'sold_desc' : showNewOnly ? 'createdAt_desc' : 'createdAt_desc',
    page: currentPage,
    limit: pageSize
  }), [category, currentPage, pageSize, priceRange, searchText, showBestSellerOnly, showNewOnly]);

  useEffect(() => {
    const loadFilteredProducts = async () => {
      try {
        const data = await getProductsApi(filterParams);
        // Validate response has items array
        if (data && Array.isArray(data.items)) {
          setFilteredResponse(data);
          setFilteredMeta(data.meta || {
            totalPages: 1,
            currentPage: 1,
            totalItems: data.items.length,
            pageSize
          });
        } else {
          console.warn('Filtered products API returned unexpected data:', data);
          setFilteredResponse({ items: [] });
          setFilteredMeta({ totalPages: 1, currentPage: 1, totalItems: 0, pageSize });
        }
      } catch (error) {
        console.error('Failed to load filtered products from MongoDB API.', error);
        setFilteredResponse({ items: [] });
        setFilteredMeta({ totalPages: 1, currentPage: 1, totalItems: 0, pageSize });
      } finally {
        setIsFilteredLoading(false);
      }
    };

    setIsFilteredLoading(true);
    loadFilteredProducts();
  }, [currentPage, filterParams, pageSize, searchText, category, priceRange, showNewOnly, showBestSellerOnly]);

  const categories = useMemo(() => [
    'Tất cả',
    ...new Set(products.map((product) => product.category))
  ], [products]);

  const filteredProducts = useMemo(() => {
    if (Array.isArray(filteredResponse?.items)) {
      return filteredResponse.items;
    }

    return [];
  }, [filteredResponse]);
  const handleLogout = () => {
    logout();
  };

  const handleSearchTextChange = (value) => {
    setCurrentPage(1);
    setSearchText(value);
  };

  const handleCategoryChange = (value) => {
    setCurrentPage(1);
    setCategory(value);
  };

  const handlePriceRangeChange = (value) => {
    setCurrentPage(1);
    setPriceRange(value);
  };

  const handleShowNewOnlyChange = (value) => {
    setCurrentPage(1);
    setShowNewOnly(value);
  };

  const handleShowBestSellerOnlyChange = (value) => {
    setCurrentPage(1);
    setShowBestSellerOnly(value);
  };

  const handleResetFilters = () => {
    setCurrentPage(1);
    setSearchText('');
    setCategory('Tất cả');
    setPriceRange('all');
    setShowNewOnly(false);
    setShowBestSellerOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 shadow-2xl shadow-slate-950/50 lg:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.12),transparent_26%)]" />
        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-amber-200">
              Mens clothing shop
            </span>
            <div className="space-y-4">
              <h2 className="max-w-3xl text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                Trang chủ bán hàng hiện đại cho shop quần áo nam.
              </h2>
              <p className="max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                Khám phá bộ sưu tập mới nhất, sản phẩm bán chạy và các lựa chọn phối đồ dành cho thành viên đang đăng nhập.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a href="#new-arrivals" className="rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300">
                Xem sản phẩm mới
              </a>
              <a href="#best-sellers" className="rounded-full border border-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                Xem bán chạy
              </a>
            </div>
          </div>

          <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-5 backdrop-blur">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Thông tin thành viên đang đăng nhập</p>
              <h3 className="mt-2 text-2xl font-bold text-white">{auth.user?.name || auth.user?.email || 'Member'}</h3>
              <p className="mt-1 text-sm text-slate-300">{auth.user?.email || 'Chưa có email hiển thị'}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Vai trò</p>
                <p className="mt-2 text-lg font-semibold text-cyan-300">{auth.user?.role || 'Member'}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Giá trị đơn</p>
                <p className="mt-2 text-lg font-semibold text-amber-300">Từ {formatCurrency(329000)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              Logout
            </button>
          </div>
        </div>
      </section>

      {/* Promotion Section */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-[2rem] border border-amber-400/20 bg-gradient-to-br from-amber-500/10 via-amber-600/5 to-transparent p-6 shadow-xl">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl" />
          <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-300">Khuyến mãi thành viên</span>
          <h4 className="mt-4 text-xl font-bold text-white">Giảm 15% đơn hàng đầu</h4>
          <p className="mt-2 text-sm leading-6 text-slate-300">Áp dụng cho thành viên mới đăng ký. Nhập mã coupon khi thanh toán.</p>
          <div className="mt-5 flex items-center justify-between">
            <span className="rounded-lg bg-slate-950 px-3 py-1 text-xs font-mono font-bold text-amber-300 border border-white/5">MEMBER15</span>
            <span className="text-xs text-slate-400">Hạn dùng: 31/12/2026</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 via-cyan-600/5 to-transparent p-6 shadow-xl">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-400/10 blur-2xl" />
          <span className="rounded-full bg-cyan-400/20 px-3 py-1 text-xs font-semibold text-cyan-300">Miễn phí vận chuyển</span>
          <h4 className="mt-4 text-xl font-bold text-white">Freeship toàn quốc</h4>
          <p className="mt-2 text-sm leading-6 text-slate-300">Miễn phí ship cho tất cả các đơn hàng có giá trị từ 500.000đ trở lên.</p>
          <div className="mt-5 flex items-center justify-between">
            <span className="rounded-lg bg-slate-950 px-3 py-1 text-xs font-mono font-bold text-cyan-300 border border-white/5">FREESHIP</span>
            <span className="text-xs text-slate-400">Hạn dùng: Vô thời hạn</span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-rose-400/20 bg-gradient-to-br from-rose-500/10 via-rose-600/5 to-transparent p-6 shadow-xl sm:col-span-2 lg:col-span-1">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-rose-400/10 blur-2xl" />
          <span className="rounded-full bg-rose-400/20 px-3 py-1 text-xs font-semibold text-rose-300">Đặc quyền VIP</span>
          <h4 className="mt-4 text-xl font-bold text-white">Hoàn tiền 5%</h4>
          <p className="mt-2 text-sm leading-6 text-slate-300">Hoàn tiền trực tiếp vào tài khoản tích luỹ thành viên cho mỗi giao dịch thành công.</p>
          <div className="mt-5 flex items-center justify-between">
            <span className="rounded-lg bg-slate-950 px-3 py-1 text-xs font-mono font-bold text-rose-300 border border-white/5">CASHBACK5</span>
            <span className="text-xs text-slate-400">Dành riêng Member</span>
          </div>
        </div>
      </section>

      <div className="mt-8 space-y-8">
        <FilterBar
          searchText={searchText}
          onSearchTextChange={handleSearchTextChange}
          category={category}
          onCategoryChange={handleCategoryChange}
          priceRange={priceRange}
          onPriceRangeChange={handlePriceRangeChange}
          showNewOnly={showNewOnly}
          onShowNewOnlyChange={handleShowNewOnlyChange}
          showBestSellerOnly={showBestSellerOnly}
          onShowBestSellerOnlyChange={handleShowBestSellerOnlyChange}
          categories={categories}
          onResetFilters={handleResetFilters}
        />

        <section className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Kết quả lọc nhiều điều kiện</p>
              <h3 className="mt-2 text-2xl font-bold text-white">Danh sách đang lọc</h3>
            </div>
            <p className="text-sm text-slate-400">Tìm tên, danh mục, khoảng giá, sản phẩm mới và bán chạy cùng lúc.</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {isFilteredLoading ? (
              <div className="col-span-full rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
                Đang lọc dữ liệu từ MongoDB...
              </div>
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)
            ) : (
              <div className="col-span-full rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
                Không có sản phẩm phù hợp với bộ lọc hiện tại.
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-white/10 bg-slate-900/80 px-4 py-3 text-sm text-slate-300">
            <span>
              Trang {filteredMeta.currentPage} / {filteredMeta.totalPages} - {filteredMeta.totalItems} sản phẩm
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={filteredMeta.currentPage <= 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="rounded-full border border-white/10 px-4 py-2 font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={filteredMeta.currentPage >= filteredMeta.totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-full border border-white/10 px-4 py-2 font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        </section>

        <section id="best-sellers" className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Xu hướng mua sắm</p>
              <h3 className="mt-2 text-2xl font-bold text-white">Top 10 bán chạy nhất</h3>
            </div>
            <p className="text-sm text-slate-400">Những mẫu sản phẩm được ưa chuộng và bán chạy nhất.</p>
          </div>

          <div className="relative">
            {isTopSoldLoading ? (
              <div className="rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
                Đang tải dữ liệu từ MongoDB...
              </div>
            ) : topSoldProducts.length > 0 ? (
              <Swiper
                modules={[Navigation, Pagination]}
                navigation
                pagination={{ clickable: true }}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                  640: { slidesPerView: 2, spaceBetween: 20 },
                  1024: { slidesPerView: 3, spaceBetween: 20 },
                  1280: { slidesPerView: 4, spaceBetween: 20 }
                }}
                className="home-products-swiper !pb-12"
              >
                {topSoldProducts.map((product) => (
                  <SwiperSlide key={product.id}>
                    <ProductCard product={product} />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
                Chưa có dữ liệu sản phẩm bán chạy.
              </div>
            )}
          </div>
        </section>

        <section id="most-viewed" className="space-y-5 pb-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Được quan tâm nhiều nhất</p>
              <h3 className="mt-2 text-2xl font-bold text-white">Top 10 xem nhiều nhất</h3>
            </div>
            <p className="text-sm text-slate-400">Những sản phẩm thu hút lượt xem và quan tâm lớn từ khách hàng.</p>
          </div>

          <div className="relative">
            {isTopViewsLoading ? (
              <div className="rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
                Đang tải dữ liệu từ MongoDB...
              </div>
            ) : topViewsProducts.length > 0 ? (
              <Swiper
                modules={[Navigation, Pagination]}
                navigation
                pagination={{ clickable: true }}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                  640: { slidesPerView: 2, spaceBetween: 20 },
                  1024: { slidesPerView: 3, spaceBetween: 20 },
                  1280: { slidesPerView: 4, spaceBetween: 20 }
                }}
                className="home-products-swiper !pb-12"
              >
                {topViewsProducts.map((product) => (
                  <SwiperSlide key={product.id}>
                    <ProductCard product={product} />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
                Chưa có dữ liệu sản phẩm xem nhiều nhất.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default HomePage;
