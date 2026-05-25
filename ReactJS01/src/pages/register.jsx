import { notification } from 'antd';
import { useState } from 'react';
import { createUserApi } from '../util/api';
import { Link, useNavigate } from 'react-router-dom';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');

    if (!name || !email || !password) {
      notification.error({
        message: 'CREATE USER',
        description: 'Vui lòng nhập đủ tên, email và mật khẩu.'
      });
      return;
    }

    setLoading(true);

    try {
      const res = await createUserApi(name, email, password);

      if (res) {
        notification.success({
          message: 'CREATE USER',
          description: 'Tạo tài khoản thành công.'
        });
        navigate('/login');
      } else {
        notification.error({
          message: 'CREATE USER',
          description: 'Tạo tài khoản thất bại.'
        })
      }
    } catch (error) {
      notification.error({
        message: 'CREATE USER',
        description: 'Không thể kết nối máy chủ.'
      })
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5 shadow-2xl shadow-slate-950/50 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="p-6 sm:p-10">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Create account</p>
            <h2 className="mt-3 text-3xl font-bold text-white">Đăng ký thành viên</h2>
            <p className="mt-2 text-sm text-slate-400">
              Tạo tài khoản để mua sắm và lưu lịch sử thành viên.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-5">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-300">Tên</span>
              <input
                name="name"
                type="text"
                autoComplete="name"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400"
                placeholder="Tên hiển thị"
              />
            </label>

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
                autoComplete="new-password"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400"
                placeholder="Tối thiểu 6 ký tự"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Đang tạo tài khoản...' : 'Submit'}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-between gap-4 text-sm text-slate-400">
            <Link to="/" className="transition hover:text-white">
              Quay lại trang chủ
            </Link>
            <Link to="/login" className="font-semibold text-amber-300 transition hover:text-amber-200">
              Đăng nhập
            </Link>
          </div>
        </div>

        <div className="hidden flex-col justify-between bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.14),transparent_40%),linear-gradient(160deg,#0f172a,#020617)] p-10 text-white lg:flex">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-200">Menswear shop</p>
            <h1 className="mt-4 text-4xl font-black leading-tight">Tham gia để nhận thông báo về sản phẩm mới, sale và ưu đãi thành viên.</h1>
          </div>
          <p className="max-w-md text-sm leading-7 text-slate-300">
            Sau khi tạo tài khoản, bạn có thể đăng nhập và quay về trang chủ để xem banner khuyến mãi, danh sách mới nhất và sản phẩm bán chạy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
