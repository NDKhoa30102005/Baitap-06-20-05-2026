import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  getCartApi, 
  updateCartApi, 
  removeCartItemApi, 
  clearCartApi 
} from '../util/api';
import { 
  DeleteOutlined, 
  ShoppingCartOutlined, 
  ArrowLeftOutlined,
  ShoppingOutlined
} from '@ant-design/icons';
import { notification, Spin } from 'antd';
import { formatCurrency } from '../data/products';

const CartPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await getCartApi();
      if (res && res.EC === 0) {
        setCart(res.DT);
      } else {
        notification.error({
          message: 'Lỗi tải giỏ hàng',
          description: res?.EM || 'Không thể lấy thông tin giỏ hàng.'
        });
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi kết nối',
        description: 'Không thể kết nối máy chủ.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = async (productId, currentQty, delta, color) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;
    
    setUpdatingId(`${productId}-${color}`);
    try {
      const res = await updateCartApi(productId, newQty, color);
      if (res && res.EC === 0) {
        setCart(res.DT);
        window.dispatchEvent(new Event('cartUpdate'));
      } else {
        notification.error({
          message: 'Cập nhật thất bại',
          description: res?.EM || 'Không thể cập nhật số lượng.'
        });
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi cập nhật',
        description: error?.response?.data?.EM || 'Vượt quá số lượng sản phẩm tồn kho.'
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveItem = async (productId, color) => {
    try {
      const res = await removeCartItemApi(productId, color);
      if (res && res.EC === 0) {
        setCart(res.DT);
        notification.success({
          message: 'Đã xóa sản phẩm',
          description: 'Sản phẩm đã được xóa khỏi giỏ hàng.'
        });
        window.dispatchEvent(new Event('cartUpdate'));
      } else {
        notification.error({
          message: 'Xóa thất bại',
          description: res?.EM || 'Không thể xóa sản phẩm.'
        });
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi',
        description: 'Lỗi hệ thống khi xóa sản phẩm.'
      });
    }
  };

  const handleClearCart = async () => {
    try {
      const res = await clearCartApi();
      if (res && res.EC === 0) {
        setCart({ ...cart, items: [] });
        notification.success({
          message: 'Làm trống giỏ hàng',
          description: 'Đã xóa tất cả sản phẩm trong giỏ hàng.'
        });
        window.dispatchEvent(new Event('cartUpdate'));
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-10">
        <Spin size="large" tip="Đang tải giỏ hàng..." />
      </div>
    );
  }

  const items = cart?.items || [];
  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <Link to="/" className="transition hover:text-amber-400">Home</Link>
        <span>&gt;</span>
        <span className="text-white">Giỏ hàng của bạn</span>
      </nav>

      <div className="mb-8 border-b border-white/10" />

      <h1 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
        <ShoppingCartOutlined className="text-amber-400" /> GIỎ HÀNG CỦA BẠN
      </h1>

      {items.length === 0 ? (
        <div className="rounded-[2.5rem] border border-white/10 bg-slate-900/40 p-16 text-center backdrop-blur-xl">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-800/80 text-amber-400 text-3xl">
            <ShoppingOutlined />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Giỏ hàng của bạn đang trống</h2>
          <p className="text-slate-400 max-w-md mx-auto mb-8 text-sm">
            Có vẻ như bạn chưa chọn được sản phẩm nào. Hãy khám phá những bộ sưu tập menswear chất lượng hàng đầu của chúng tôi.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-400 px-8 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition duration-300 hover:scale-105"
          >
            Quay lại trang sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
          {/* List of Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex justify-between items-center bg-white/5 border border-white/10 px-6 py-3.5 rounded-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Sản phẩm ({items.length})
              </span>
              <button
                type="button"
                onClick={handleClearCart}
                className="text-xs font-bold uppercase tracking-wider text-rose-400 hover:text-rose-300 transition cursor-pointer"
              >
                Xóa tất cả
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item) => {
                const isUpdating = updatingId === `${item.productId}-${item.color}`;
                return (
                  <div
                    key={`${item.productId}-${item.color}`}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-[2rem] border border-white/10 bg-slate-950/40 backdrop-blur-md transition duration-300 hover:border-white/20"
                  >
                    {/* Product Snapshot Info */}
                    <div className="flex items-center gap-4">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src =
                                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%231e293b"><rect width="100" height="100"/></svg>';
                            }}
                          />
                        ) : (
                          <div className="h-full w-full bg-slate-900 flex items-center justify-center text-slate-500 text-xs">
                            No image
                          </div>
                        )}
                      </div>
                      <div>
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-base font-bold text-white hover:text-amber-400 transition line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-slate-400 mt-1">
                          Phân loại: <span className="font-semibold text-amber-400">{item.color}</span>
                        </p>
                        <p className="text-sm font-black text-slate-300 mt-1">
                          {formatCurrency(item.price)}
                        </p>
                      </div>
                    </div>

                    {/* Quantity & Actions Row */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                      {/* Quantity Controller */}
                      <div className="flex items-center border border-white/10 bg-white/5 rounded-xl p-1 h-10">
                        <button
                          type="button"
                          disabled={item.quantity <= 1 || isUpdating}
                          onClick={() =>
                            handleQuantityChange(item.productId, item.quantity, -1, item.color)
                          }
                          className="w-8 h-full flex items-center justify-center font-bold text-slate-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-white">
                          {isUpdating ? <Spin size="small" /> : item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleQuantityChange(item.productId, item.quantity, 1, item.color)
                          }
                          className="w-8 h-full flex items-center justify-center font-bold text-slate-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          +
                        </button>
                      </div>

                      {/* Total for item */}
                      <span className="text-base font-black text-amber-400 w-24 text-right">
                        {formatCurrency(item.price * item.quantity)}
                      </span>

                      {/* Delete button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.productId, item.color)}
                        className="text-slate-400 hover:text-rose-400 transition cursor-pointer text-lg p-1.5 hover:bg-rose-500/10 rounded-xl"
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition mt-4"
            >
              <ArrowLeftOutlined /> Tiếp tục mua sắm
            </Link>
          </div>

          {/* Cart Summary Card */}
          <div className="lg:col-span-4">
            <div className="rounded-[2rem] border border-white/10 bg-slate-950/40 p-6 backdrop-blur-md space-y-6">
              <h3 className="text-lg font-bold text-white border-b border-white/10 pb-4">
                TỔNG HỢP ĐƠN HÀNG
              </h3>

              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Tạm tính</span>
                  <span className="font-semibold text-slate-200">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Phí vận chuyển</span>
                  <span className="font-semibold text-emerald-400">Miễn phí</span>
                </div>
                <div className="border-t border-white/10 pt-4 flex justify-between text-base font-bold text-white">
                  <span>Tổng tiền</span>
                  <span className="text-xl font-black text-amber-400">{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full h-12 inline-flex items-center justify-center rounded-xl bg-amber-400 text-slate-950 font-extrabold uppercase tracking-wider hover:bg-amber-300 hover:scale-[1.02] shadow-lg shadow-amber-400/10 transition duration-300 cursor-pointer"
              >
                Tiến hành thanh toán
              </button>

              <div className="text-[11px] text-center text-slate-500 leading-normal">
                Giá chưa bao gồm thuế GTGT (nếu có). Miễn phí ship toàn quốc áp dụng cho mọi đơn hàng thành viên.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
