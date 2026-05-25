import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from './context/auth.context';
import { getCartApi } from '../util/api';
import { ShoppingCartOutlined, HistoryOutlined, ShopOutlined } from '@ant-design/icons';

const navLinks = [
  { label: 'Trang chủ', to: '/' },
  { label: 'Sản phẩm', to: '/products' },
  { label: 'Bán chạy', to: '/#best-sellers' }
];

const Navbar = () => {
  const navigate = useNavigate();
  const { auth, logout } = useContext(AuthContext);
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = async () => {
    try {
      const res = await getCartApi();
      if (res && res.EC === 0 && res.DT) {
        const count = res.DT.items.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(count);
      }
    } catch (error) {
      console.error("Failed to fetch cart count in Navbar:", error);
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchCartCount();
    } else {
      setCartCount(0);
    }

    const handleCartUpdate = () => {
      fetchCartCount();
    };

    window.addEventListener('cartUpdate', handleCartUpdate);
    return () => {
      window.removeEventListener('cartUpdate', handleCartUpdate);
    };
  }, [auth.isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-lg font-black text-slate-950 shadow-lg shadow-amber-500/20 transition-transform group-hover:scale-105">
              M
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-amber-300">Menswear shop</p>
              <h1 className="text-lg font-semibold text-white">Baitap3 Store</h1>
            </div>
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200 lg:hidden">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Member online
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
          {auth.isAuthenticated ? (
            <>
              <div className="flex items-center gap-3">
                {/* Cart Icon with badge */}
                <Link
                  to="/cart"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-amber-400 transition hover:bg-white/10 hover:scale-105"
                  title="Giỏ hàng"
                >
                  <ShoppingCartOutlined className="text-lg" />
                  {cartCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white shadow-lg ring-1 ring-slate-950">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {/* Orders History Link */}
                <Link
                  to="/orders"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  title="Lịch sử đơn hàng"
                >
                  <HistoryOutlined className="text-base" />
                </Link>

                {/* Seller Dashboard Link (visible if Seller/Admin role) */}
                {(auth.user?.role === 'Shop' || auth.user?.role === 'Admin') && (
                  <Link
                    to="/seller"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 transition hover:bg-emerald-500/25"
                    title="Kênh người bán"
                  >
                    <ShopOutlined className="text-base" />
                  </Link>
                )}
              </div>

              <div className="sm:border-l sm:border-white/10 sm:pl-4">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Đang đăng nhập</p>
                <p className="text-sm font-semibold text-white max-w-[140px] truncate">{auth.user?.name || auth.user?.email || 'Member'}</p>
                <p className="text-xs text-slate-400">Vai trò: {auth.user?.role || 'Member'}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Khách ghé thăm</p>
                <p className="text-sm font-semibold text-white">Đăng nhập để xem ưu đãi</p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;