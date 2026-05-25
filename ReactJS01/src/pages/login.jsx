import { useContext, useState } from 'react';
import { notification } from 'antd';
import { loginApi } from '../util/api';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../components/context/auth.context';

const LoginPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');

    if (!email || !password) {
      notification.error({
        message: 'LOGIN USER',
        description: 'Vui lòng nhập đủ email và mật khẩu.'
      });
      return;
    }

    setLoading(true);

    try {
      const res = await loginApi(email, password);

      if (res && res.EC === 0) {
        localStorage.setItem('access_token', res.access_token);
        notification.success({
          message: 'LOGIN USER',
          description: 'Đăng nhập thành công.'
        });
        setAuth({
          isAuthenticated: true,
          user: {
            id: res?.user?.id ?? '',
            email: res?.user?.email ?? '',
            name: res?.user?.name ?? '',
            role: res?.user?.role ?? 'Member'
          }
        });
        navigate('/', { replace: true });
      } else {
        notification.error({
          message: 'LOGIN USER',
          description: res?.EM ?? 'Đăng nhập thất bại.'
        });
      }
    } catch (error) {
      notification.error({
        message: 'LOGIN USER',
        description: 'Không thể kết nối máy chủ.'
      })
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5 shadow-2xl shadow-slate-950/50 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="hidden flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.18),transparent_40%),linear-gradient(160deg,#111827,#0f172a)] p-10 text-white lg:flex">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-amber-200">Menswear shop</p>
            <h1 className="mt-4 text-4xl font-black leading-tight">Đăng nhập để vào cửa hàng và xem ưu đãi dành cho thành viên.</h1>
          </div>
          <p className="max-w-md text-sm leading-7 text-slate-300">
            Giao diện này dùng Tailwind CSS, không còn kiểu HTML mặc định, và tự động đưa thành viên hợp lệ về trang chủ.
          </p>
        </div>

        <div className="p-6 sm:p-10">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Member access</p>
            <h2 className="mt-3 text-3xl font-bold text-white">Đăng nhập</h2>
            <p className="mt-2 text-sm text-slate-400">
              Dùng tài khoản thành viên để tiếp tục mua sắm.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-300">Email</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400"
                placeholder="you@example.com"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-300">Mật khẩu</span>
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400"
                placeholder="Nhập mật khẩu"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-2xl bg-amber-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Đang đăng nhập...' : 'Login'}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-between gap-4 text-sm text-slate-400">
            <Link to="/" className="transition hover:text-white">
              Quay lại trang chủ
            </Link>
            <Link to="/register" className="font-semibold text-cyan-300 transition hover:text-cyan-200">
              Đăng ký tại đây
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
