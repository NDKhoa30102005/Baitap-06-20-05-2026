import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCartApi, createOrderApi } from '../util/api';
import { 
  CreditCardOutlined, 
  CarOutlined, 
  ArrowLeftOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { notification, Spin, Modal } from 'antd';
import { formatCurrency } from '../data/products';

const CheckoutPage = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [walletLoading, setWalletLoading] = useState(false);
  
  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    phone: '',
    address: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await getCartApi();
        if (res && res.EC === 0) {
          setCart(res.DT);
          if (!res.DT.items || res.DT.items.length === 0) {
            notification.warning({
              message: 'Giỏ hàng trống',
              description: 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.'
            });
            navigate('/');
          }
        }
      } catch (error) {
        console.error(error);
        notification.error({
          message: 'Lỗi',
          description: 'Không thể kết nối máy chủ.'
        });
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const processOrder = async (isWalletPaid = false) => {
    // Basic validation
    if (!shippingInfo.fullName.trim() || !shippingInfo.phone.trim() || !shippingInfo.address.trim()) {
      notification.error({
        message: 'Lỗi nhập liệu',
        description: 'Vui lòng điền đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.'
      });
      return;
    }

    if (!/^[0-9]{10,11}$/.test(shippingInfo.phone.trim())) {
      notification.error({
        message: 'Lỗi nhập liệu',
        description: 'Số điện thoại phải từ 10 đến 11 chữ số.'
      });
      return;
    }

    setSubmitting(true);
    try {
      const selectedMethod = isWalletPaid ? 'WALLET' : 'COD';
      const res = await createOrderApi(shippingInfo, selectedMethod);
      if (res && res.EC === 0) {
        notification.success({
          message: 'Đặt hàng thành công',
          description: selectedMethod === 'WALLET' 
            ? 'Đơn hàng đã thanh toán qua ví điện tử và tạo thành công!' 
            : 'Đơn hàng đã được tạo thành công với hình thức COD!'
        });
        // Dispatch cart update event to clear Navbar badge
        window.dispatchEvent(new Event('cartUpdate'));
        
        // Redirect to order details tracking page
        navigate(`/order/${res.DT._id}`);
      } else {
        notification.error({
          message: 'Đặt hàng thất bại',
          description: res?.EM || 'Không thể tạo đơn hàng.'
        });
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi đặt hàng',
        description: error?.response?.data?.EM || 'Lỗi hệ thống khi thanh toán.'
      });
    } finally {
      setSubmitting(false);
      setShowWalletModal(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === 'WALLET') {
      // Launch wallet payment QR simulator
      setShowWalletModal(true);
    } else {
      // Proceed with normal COD
      processOrder(false);
    }
  };

  const handleConfirmWalletPayment = () => {
    setWalletLoading(true);
    // Simulate transaction delay
    setTimeout(() => {
      setWalletLoading(false);
      processOrder(true);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-10">
        <Spin size="large" tip="Đang tải thông tin đơn hàng..." />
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
        <Link to="/cart" className="transition hover:text-amber-400">Giỏ hàng</Link>
        <span>&gt;</span>
        <span className="text-white">Thanh toán</span>
      </nav>

      <div className="mb-8 border-b border-white/10" />

      <h1 className="text-3xl font-black text-white mb-8">THANH TOÁN ĐƠN HÀNG</h1>

      <form onSubmit={handleFormSubmit} className="grid gap-8 grid-cols-1 lg:grid-cols-12">
        {/* Left column: Info Forms */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Shipping Address block */}
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-6 lg:p-8 backdrop-blur-md space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 pb-3 border-b border-white/5">
              <CarOutlined className="text-amber-400" /> THÔNG TIN GIAO HÀNG
            </h2>

            <div className="space-y-4">
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Họ và tên người nhận</span>
                <input
                  name="fullName"
                  type="text"
                  required
                  value={shippingInfo.fullName}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
                  placeholder="Ví dụ: Nguyễn Văn A"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Số điện thoại liên lạc</span>
                <input
                  name="phone"
                  type="tel"
                  required
                  value={shippingInfo.phone}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
                  placeholder="Ví dụ: 0987654321"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Địa chỉ chi tiết (Số nhà, Tên đường, Phường/Xã, Quận/Huyện, Tỉnh)</span>
                <textarea
                  name="address"
                  required
                  rows="3"
                  value={shippingInfo.address}
                  onChange={handleInputChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400 resize-none"
                  placeholder="Nhập địa chỉ nhận hàng cụ thể"
                />
              </label>
            </div>
          </div>

          {/* Payment Method Selector block */}
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-6 lg:p-8 backdrop-blur-md space-y-5">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 pb-3 border-b border-white/5">
              <CreditCardOutlined className="text-amber-400" /> PHƯƠNG THỨC THANH TOÁN
            </h2>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              {/* COD Method */}
              <label 
                className={`flex items-start gap-4 p-4 rounded-2xl border transition duration-200 cursor-pointer ${
                  paymentMethod === 'COD' 
                    ? 'border-amber-400 bg-amber-400/5 ring-1 ring-amber-400/30' 
                    : 'border-white/10 bg-slate-950/50 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethodSelect"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-amber-400"
                />
                <div>
                  <span className="block text-sm font-bold text-white">Thanh toán khi nhận hàng (COD)</span>
                  <span className="block text-xs text-slate-400 mt-1">Bắt buộc hỗ trợ. Thanh toán bằng tiền mặt ngay khi nhân viên giao hàng thành công.</span>
                </div>
              </label>

              {/* Wallet Method */}
              <label 
                className={`flex items-start gap-4 p-4 rounded-2xl border transition duration-200 cursor-pointer ${
                  paymentMethod === 'WALLET' 
                    ? 'border-amber-400 bg-amber-400/5 ring-1 ring-amber-400/30' 
                    : 'border-white/10 bg-slate-950/50 hover:border-white/20'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethodSelect"
                  checked={paymentMethod === 'WALLET'}
                  onChange={() => setPaymentMethod('WALLET')}
                  className="mt-1 accent-amber-400"
                />
                <div>
                  <span className="block text-sm font-bold text-white">Ví điện tử & QR (Mô phỏng)</span>
                  <span className="block text-xs text-slate-400 mt-1">Hỗ trợ quét mã QR chuyển khoản MoMo / ZaloPay ảo để trả trước cho đơn hàng.</span>
                </div>
              </label>
            </div>
          </div>

        </div>

        {/* Right column: Order Items Summary & checkout action */}
        <div className="lg:col-span-5">
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/40 p-6 backdrop-blur-md space-y-6">
            <h3 className="text-lg font-bold text-white border-b border-white/10 pb-4">
              TÓM TẮT ĐƠN HÀNG
            </h3>

            {/* List items */}
            <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1">
              {items.map(item => (
                <div key={`${item.productId}-${item.color}`} className="flex items-center gap-3 justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-800 text-[10px] font-bold text-white">
                      {item.quantity}x
                    </span>
                    <div>
                      <span className="block text-sm text-slate-200 line-clamp-1 font-semibold">{item.name}</span>
                      <span className="block text-[10px] text-slate-400 uppercase mt-0.5">{item.color}</span>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-300 shrink-0">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3.5 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Tạm tính</span>
                <span className="font-semibold text-slate-200">{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Phí giao hàng</span>
                <span className="font-semibold text-emerald-400">Miễn phí</span>
              </div>
              <div className="border-t border-white/10 pt-4 flex justify-between text-base font-bold text-white font-sans">
                <span>Tổng cộng</span>
                <span className="text-2xl font-black text-amber-400">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 inline-flex items-center justify-center rounded-xl bg-amber-400 text-slate-950 font-extrabold uppercase tracking-wider hover:bg-amber-300 hover:scale-[1.02] shadow-lg shadow-amber-400/10 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? 'ĐANG ĐẶT HÀNG...' : 'XÁC NHẬN ĐẶT HÀNG'}
            </button>

            <Link
              to="/cart"
              className="block text-center text-xs text-slate-400 hover:text-white transition font-bold uppercase tracking-wider"
            >
              Quay lại chỉnh sửa giỏ hàng
            </Link>
          </div>
        </div>
      </form>

      {/* Wallet / QR Code Payment simulation Modal */}
      <Modal
        title={null}
        open={showWalletModal}
        footer={null}
        onCancel={() => !walletLoading && setShowWalletModal(false)}
        width={400}
        centered
        styles={{
          body: {
            backgroundColor: '#0b1329',
            color: '#ffffff',
            padding: '24px',
            borderRadius: '24px'
          }
        }}
        className="wallet-payment-modal"
      >
        <div className="text-center space-y-6">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-bold">Mô phỏng ví điện tử</span>
            <h3 className="text-xl font-bold text-white">Quét mã QR thanh toán</h3>
            <p className="text-xs text-slate-400">Vui lòng quét mã QR bên dưới để thực hiện chuyển khoản.</p>
          </div>

          {/* QR Code Container */}
          <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-2xl border border-white/10 bg-white p-3">
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=MENSWEARSHOP_PAYMENT_${totalAmount}`} 
              alt="Payment QR" 
              className="h-full w-full object-contain"
            />
          </div>

          {/* Money details */}
          <div className="rounded-xl bg-slate-950 p-4 border border-white/5">
            <span className="block text-xs text-slate-400 uppercase font-semibold">Số tiền cần thanh toán</span>
            <span className="block text-2xl font-black text-amber-400 mt-1">{formatCurrency(totalAmount)}</span>
          </div>

          {/* Assurances */}
          <p className="text-[11px] text-slate-400 px-4">
            Đây là giao diện chuyển khoản giả lập để chạy thử nghiệm ví điện tử. Bạn hãy bấm nút bên dưới để xác nhận giả lập thanh toán thành công.
          </p>

          {/* Confirm Payment button */}
          <button
            type="button"
            disabled={walletLoading}
            onClick={handleConfirmWalletPayment}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-sm font-extrabold uppercase tracking-wide text-white transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {walletLoading ? (
              <span className="flex items-center gap-2">
                <Spin size="small" /> Đang kiểm tra giao dịch...
              </span>
            ) : (
              <>
                <CheckCircleOutlined /> XÁC NHẬN ĐÃ CHUYỂN TIỀN
              </>
            )}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default CheckoutPage;
