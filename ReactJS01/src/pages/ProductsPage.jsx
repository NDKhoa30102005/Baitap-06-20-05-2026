import React, { useEffect, useState, useRef } from 'react';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';
import { getProductsApi } from '../util/api';

const ProductsPage = () => {
  // Filter states
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('Tất cả');
  const [priceRange, setPriceRange] = useState('all');
  const [showNewOnly, setShowNewOnly] = useState(false);
  const [showBestSellerOnly, setShowBestSellerOnly] = useState(false);

  // Pagination and product lists
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState(['Tất cả']);

  const limit = 6; // 6 products per load
  const observerRef = useRef(null);

  // Fetch unique categories once from all products
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getProductsApi({ limit: 100 });
        if (data && Array.isArray(data.items)) {
          const uniqueCategories = [
            'Tất cả',
            ...new Set(data.items.map((p) => p.category))
          ];
          setCategories(uniqueCategories);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    loadCategories();
  }, []);

  // Reset page and products list when any filter changes
  useEffect(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
  }, [searchText, category, priceRange, showNewOnly, showBestSellerOnly]);

  // Load products based on page and filters
  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const params = {
          search: searchText,
          category,
          priceRange,
          isNew: showNewOnly,
          isBestSeller: showBestSellerOnly,
          sort: 'createdAt_desc',
          page,
          limit
        };
        const data = await getProductsApi(params);
        if (!active) return;

        if (data && Array.isArray(data.items)) {
          setProducts((prev) => {
            if (page === 1) {
              return data.items;
            } else {
              const existingIds = new Set(prev.map((p) => p.id));
              const newItems = data.items.filter((item) => !existingIds.has(item.id));
              return [...prev, ...newItems];
            }
          });

          const meta = data.meta;
          if (meta) {
            setHasMore(meta.currentPage < meta.totalPages);
          } else {
            setHasMore(data.items.length >= limit);
          }
        } else {
          setHasMore(false);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        setHasMore(false);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, [page, searchText, category, priceRange, showNewOnly, showBestSellerOnly]);

  // Setup Intersection Observer for Infinite Scroll
  useEffect(() => {
    if (!hasMore || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerRef.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading]);

  const handleResetFilters = () => {
    setSearchText('');
    setCategory('Tất cả');
    setPriceRange('all');
    setShowNewOnly(false);
    setShowBestSellerOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between border-b border-white/10 pb-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Cửa hàng menswear</p>
          <h2 className="mt-2 text-3xl font-black text-white">Danh sách sản phẩm</h2>
        </div>
        <p className="text-sm text-slate-400">Khám phá và lựa chọn các thiết kế thời trang nam chất lượng cao.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Sidebar Filter - Left (3/12) */}
        <aside className="md:col-span-3 space-y-6">
          <div className="sticky top-24">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400 font-bold">Bộ lọc tìm kiếm</p>
            <FilterBar
              searchText={searchText}
              onSearchTextChange={setSearchText}
              category={category}
              onCategoryChange={setCategory}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              showNewOnly={showNewOnly}
              onShowNewOnlyChange={setShowNewOnly}
              showBestSellerOnly={showBestSellerOnly}
              onShowBestSellerOnlyChange={setShowBestSellerOnly}
              categories={categories}
              onResetFilters={handleResetFilters}
              isVertical={true}
            />
          </div>
        </aside>

        {/* Product List - Right (9/12) */}
        <main className="md:col-span-9 space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}

            {/* Empty state */}
            {!isLoading && products.length === 0 && (
              <div className="col-span-full rounded-[2rem] border border-dashed border-white/15 bg-white/5 p-12 text-center text-slate-300">
                Không tìm thấy sản phẩm nào phù hợp với bộ lọc.
              </div>
            )}
          </div>

          {/* Loading Spinner or end of products indicator */}
          <div className="flex flex-col items-center justify-center py-8">
            {isLoading && (
              <div className="flex flex-col items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center">
                  <span className="absolute h-full w-full animate-ping rounded-full bg-amber-400/20" />
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-amber-400/10 border-t-amber-400" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-400 animate-pulse">Đang tải thêm sản phẩm...</p>
              </div>
            )}
            {!hasMore && products.length > 0 && (
              <p className="text-sm font-semibold tracking-wider text-slate-500 uppercase">
                ✓ Đã hiển thị toàn bộ sản phẩm
              </p>
            )}
            {/* Scroll Target for Infinite Scroll */}
            <div ref={observerRef} className="h-4 w-full" />
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProductsPage;
