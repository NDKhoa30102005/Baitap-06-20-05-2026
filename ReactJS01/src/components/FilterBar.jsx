const FilterBar = ({
  searchText,
  onSearchTextChange,
  category,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  showNewOnly,
  onShowNewOnlyChange,
  showBestSellerOnly,
  onShowBestSellerOnlyChange,
  categories,
  onResetFilters,
  isVertical = false
}) => {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur">
      <div className={isVertical ? "flex flex-col gap-4" : "grid gap-4 lg:grid-cols-4"}>
        <label className={`space-y-2 ${isVertical ? "" : "lg:col-span-2"}`}>
          <span className="text-sm font-medium text-slate-300">Tìm theo tên sản phẩm</span>
          <input
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            type="text"
            placeholder="Ví dụ: sơ mi, polo, jean..."
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Danh mục</span>
          <select
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-amber-400"
          >
            {categories.map((item) => (
              <option key={item} value={item} className="bg-slate-950">
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-slate-300">Khoảng giá</span>
          <select
            value={priceRange}
            onChange={(event) => onPriceRangeChange(event.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-amber-400"
          >
            <option value="all" className="bg-slate-950">Tất cả</option>
            <option value="under-500" className="bg-slate-950">Dưới 500.000đ</option>
            <option value="500-800" className="bg-slate-950">500.000đ - 800.000đ</option>
            <option value="above-800" className="bg-slate-950">Trên 800.000đ</option>
          </select>
        </label>
      </div>

      <div className={`mt-4 flex ${isVertical ? "flex-col" : "flex-wrap"} gap-3`}>
        <button
          type="button"
          onClick={() => onShowNewOnlyChange(!showNewOnly)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${isVertical ? "w-full text-center" : ""} ${showNewOnly ? 'bg-cyan-400 text-slate-950' : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'}`}
        >
          {showNewOnly ? 'Đang lọc: Sản phẩm mới' : 'Lọc sản phẩm mới'}
        </button>

        <button
          type="button"
          onClick={() => onShowBestSellerOnlyChange(!showBestSellerOnly)}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${isVertical ? "w-full text-center" : ""} ${showBestSellerOnly ? 'bg-amber-400 text-slate-950' : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'}`}
        >
          {showBestSellerOnly ? 'Đang lọc: Bán chạy' : 'Lọc bán chạy'}
        </button>

        <button
          type="button"
          onClick={onResetFilters}
          className={`rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white ${isVertical ? "w-full text-center" : ""}`}
        >
          Xóa bộ lọc
        </button>
      </div>
    </section>
  );
};

export default FilterBar;