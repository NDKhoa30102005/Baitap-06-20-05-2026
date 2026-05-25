import React, { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrderDetailApi, cancelOrderApi } from '../util/api';
import { 
  InfoCircleOutlined,
  ClockCircleOutlined,
  CarOutlined,
  CreditCardOutlined,
  PhoneOutlined,
  UserOutlined,
  EnvironmentOutlined,
  ArrowLeftOutlined,
  WarningOutlined
} from '@ant-design/icons';
import { Spin, Tag, notification, Modal } from 'antd';
import { formatCurrency } from '../data/products';

const getStatusDetails = (status) => {
  switch (status) {
    case 'NEW':
      return { text: 'Đơn mới', color: 'gold', step: 0 };
    case 'CONFIRMED':
      return { text: 'Đã xác nhận', color: 'blue', step: 1 };
    case 'PREPARING':
      return { text: 'Shop chuẩn bị hàng', color: 'purple', step: 2 };
    case 'SHIPPING':
      return { text: 'Đang giao hàng', color: 'orange', step: 3 };
    case 'DELIVERED':
      return { text: 'Đã giao thành công', color: 'success', step: 4 };
    case 'CANCELLED':
      return { text: 'Đã hủy', color: 'error', step: -1 };
    case 'CANCEL_REQUESTED':
      return { text: 'Chờ duyệt hủy đơn', color: 'magenta', step: 2 };
    default:
      return { text: status, color: 'default', step: 0 };
  }
};

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0); // seconds left to cancel
  const timerRef = useRef(null);

  const fetchOrderDetail = async () => {
    try {
      const res = await getOrderDetailApi(orderId);
      if (res && res.EC === 0) {
        setOrder(res.DT);
        calculateTimeLeft(res.DT.createdAt);
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi',
        description: 'Không thể lấy thông tin chi tiết đơn hàng.'
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateTimeLeft = (createdAtString) => {
    const createdAt = new Date(createdAtString).getTime();
    const limitTime = createdAt + 30 * 60 * 1000; // 30 mins limit
    const diff = Math.max(0, Math.floor((limitTime - Date.now()) / 1000));
    setTimeLeft(diff);
  };

  useEffect(() => {
    fetchOrderDetail();
    
    // Polling order details every 10 seconds to get status updates
    const interval = setInterval(fetchOrderDetail, 10000);
    return () => clearInterval(interval);
  }, [orderId]);

  // Handle countdown timer ticker
  useEffect(() => {
    if (timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft]);

  const handleCancelClick = () => {
    if (!order) return;
    
    let confirmMsg = '';
    if (order.status === 'NEW' || order.status === 'CONFIRMED') {
      confirmMsg = 'Bạn có chắc chắn muốn HỦY đơn hàng này trực tiếp? Thao tác này không thể hoàn tác.';
    } else if (order.status === 'PREPARING') {
      confirmMsg = 'Đơn hàng đang chuẩn bị. Bạn có muốn GỬI YÊU CẦU HỦY đơn hàng tới Shop duyệt không?';
    }

    Modal.confirm({
      title: 'Hủy đơn hàng',
      content: confirmMsg,
      okText: 'Đồng ý',
      okType: 'danger',
      cancelText: 'Quay lại',
      onOk: async () => {
        setCancelling(true);
        try {
          const res = await cancelOrderApi(order._id);
          if (res && res.EC === 0) {
            notification.success({
              message: 'Cập nhật đơn hàng',
              description: res.EM
            });
            fetchOrderDetail();
          } else {
            notification.error({
              message: 'Thao tác thất bại',
              description: res?.EM || 'Không thể hủy đơn hàng.'
            });
          }
        } catch (error) {
          notification.error({
            message: 'Lỗi',
            description: error?.response?.data?.EM || 'Lỗi hệ thống khi hủy đơn.'
          });
        } finally {
          setCancelling(false);
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-10">
        <Spin size="large" tip="Đang tải thông tin theo dõi..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl text-center py-16 px-4">
        <div className="rounded-[2.5rem] border border-white/10 bg-slate-900/40 p-12 backdrop-blur-xl">
          <WarningOutlined className="text-4xl text-rose-500 mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Đơn hàng không tồn tại</h2>
          <p className="text-slate-400 text-sm mb-6">Chúng tôi không tìm thấy thông tin đơn hàng này trong hệ thống.</p>
          <Link to="/orders" className="rounded-full bg-amber-400 text-slate-950 font-bold px-6 py-3 text-xs uppercase tracking-wider">
            Quay lại lịch sử đơn
          </Link>
        </div>
      </div>
    );
  }

  const statusInfo = getStatusDetails(order.status);
  const isCancellable = timeLeft > 0 && ['NEW', 'CONFIRMED', 'PREPARING'].includes(order.status);

  // Minutes and seconds formatting
  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const stepsList = [
    { key: 'NEW', title: 'Đặt hàng', desc: 'Đơn mới tạo' },
    { key: 'CONFIRMED', title: 'Xác nhận', desc: 'Đã xác nhận' },
    { key: 'PREPARING', title: 'Chuẩn bị', desc: 'Đang xếp hàng' },
    { key: 'SHIPPING', title: 'Giao hàng', desc: 'Đang giao' },
    { key: 'DELIVERED', title: 'Hoàn thành', desc: 'Đã giao hàng' }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <Link to="/" className="transition hover:text-amber-400">Home</Link>
        <span>&gt;</span>
        <Link to="/orders" className="transition hover:text-amber-400">Đơn hàng</Link>
        <span>&gt;</span>
        <span className="text-white">Theo dõi đơn #{order._id}</span>
      </nav>

      <div className="mb-8 border-b border-white/10" />

      {/* Detail Block */}
      <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
        
        {/* Left Column: Tracking and Items */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Tracking Step Board */}
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-6 lg:p-8 backdrop-blur-md space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest text-slate-500 font-bold">Trạng thái hiện tại</span>
                <div className="flex items-center gap-3 mt-1">
                  <h2 className="text-xl font-bold text-white">Theo dõi đơn hàng</h2>
                  <Tag color={statusInfo.color} className="font-bold text-xs uppercase px-2.5 py-0.5 rounded-full border-none">
                    {statusInfo.text}
                  </Tag>
                </div>
              </div>
              
              {/* Live Cancel Countdown */}
              {isCancellable && (
                <div className="flex items-center gap-3 bg-rose-500/10 border border-rose-500/20 px-4 py-2.5 rounded-2xl text-rose-300">
                  <ClockCircleOutlined className="animate-spin text-sm" />
                  <div>
                    <span className="block text-[10px] uppercase font-bold tracking-wider opacity-80">Hạn hủy đơn còn lại</span>
                    <span className="block text-sm font-black font-mono tracking-widest">{formatTime(timeLeft)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Custom Glowing Horizontal Steps timeline */}
            {order.status !== 'CANCELLED' ? (
              <div className="relative pt-6 pb-2">
                <div className="absolute top-[35px] left-4 right-4 h-1 bg-white/10 -z-10 rounded-full" />
                <div 
                  className="absolute top-[35px] left-4 h-1 bg-gradient-to-r from-amber-500 to-amber-400 -z-10 rounded-full transition-all duration-500" 
                  style={{ width: `${(statusInfo.step / 4) * 100}%` }}
                />
                
                <div className="flex justify-between items-start">
                  {stepsList.map((step, idx) => {
                    const isActive = idx <= statusInfo.step;
                    const isCurrent = idx === statusInfo.step;
                    const isCancelReq = order.status === 'CANCEL_REQUESTED' && step.key === 'PREPARING';
                    
                    return (
                      <div key={step.key} className="flex flex-col items-center text-center max-w-[80px] sm:max-w-[120px] shrink-0">
                        <div 
                          className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs border transition duration-300 ${
                            isCancelReq 
                              ? 'border-magenta-500 bg-magenta-500/20 text-magenta-400 animate-pulse'
                              : isCurrent 
                              ? 'border-amber-400 bg-slate-900 text-amber-400 ring-4 ring-amber-400/20 scale-110 shadow-lg shadow-amber-400/35' 
                              : isActive 
                              ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10'
                              : 'border-white/10 bg-slate-950 text-slate-500'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <span className={`block text-xs font-bold mt-3 ${isActive ? 'text-white' : 'text-slate-500'}`}>
                          {isCancelReq ? 'Chờ hủy đơn' : step.title}
                        </span>
                        <span className="hidden sm:block text-[9px] text-slate-400 mt-0.5 leading-tight">{step.desc}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-rose-500/10 bg-rose-500/5 p-6 text-center text-rose-300 flex items-center justify-center gap-3">
                <InfoCircleOutlined className="text-xl" />
                <span className="text-sm font-bold uppercase tracking-wider">Đơn hàng này đã bị hủy. Kho hàng đã được cập nhật lại hoàn trả đầy đủ.</span>
              </div>
            )}

            {/* Cancel Action buttons */}
            {isCancellable && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/5 pt-6 bg-slate-900/40 p-4 rounded-2xl">
                <div className="text-center sm:text-left">
                  <span className="block text-sm font-bold text-white">Bạn cần điều chỉnh hoặc muốn hủy?</span>
                  <span className="block text-xs text-slate-400 mt-0.5">
                    {order.status === 'PREPARING' 
                      ? 'Đơn hàng đang chuẩn bị, bạn có thể gửi yêu cầu hủy cho Shop duyệt.' 
                      : 'Đơn hàng đang chờ xác nhận, bạn có thể hủy đơn ngay lập tức.'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={handleCancelClick}
                  className="w-full sm:w-auto h-10 inline-flex items-center justify-center px-6 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-black uppercase tracking-wider hover:bg-rose-500 hover:text-white transition duration-300 cursor-pointer"
                >
                  {cancelling ? 'Đang xử lý...' : order.status === 'PREPARING' ? 'Gửi yêu cầu hủy đơn' : 'Hủy đơn hàng'}
                </button>
              </div>
            )}
            
            {!isCancellable && order.status !== 'CANCELLED' && (
              <div className="text-[11px] text-slate-500 text-center font-medium">
                * Đơn hàng đã chuyển sang giao hàng hoặc quá 30 phút nên không thể hủy/yêu cầu hủy trực tiếp nữa.
              </div>
            )}
          </div>

          {/* List of items in the order */}
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-6 lg:p-8 backdrop-blur-md space-y-4">
            <h3 className="text-base font-bold text-white pb-3 border-b border-white/5 uppercase tracking-wide">
              CHI TIẾT SẢN PHẨM CỦA ĐƠN HÀNG
            </h3>
            
            <div className="space-y-4">
              {order.items.map((item) => (
                <div 
                  key={item._id}
                  className="flex items-center justify-between gap-4 py-1"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 border border-white/5 font-mono text-xs font-bold text-amber-400">
                      {item.quantity}x
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-slate-400 uppercase mt-0.5">Phân loại màu: {item.color}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">{formatCurrency(item.price)} / sản phẩm</span>
                    <span className="block text-sm font-black text-amber-400 mt-0.5">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-white/5 pt-4 flex justify-between items-center text-sm font-bold text-white">
              <span>TỔNG TIỀN THANH TOÁN</span>
              <span className="text-xl font-black text-amber-400">{formatCurrency(order.totalAmount)}</span>
            </div>
          </div>

        </div>

        {/* Right Column: Order status logs history & Shipping Address Details */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Shipping Address details info */}
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/40 p-6 backdrop-blur-md space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-white/5">
              THÔNG TIN GIAO NHẬN
            </h3>

            <div className="space-y-4 text-xs font-medium">
              <div className="flex items-start gap-3">
                <UserOutlined className="text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-slate-500 uppercase tracking-wide text-[9px] font-bold">Người nhận</span>
                  <span className="block text-sm text-slate-200 mt-0.5">{order.shippingAddress.fullName}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <PhoneOutlined className="text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-slate-500 uppercase tracking-wide text-[9px] font-bold">Số điện thoại</span>
                  <span className="block text-sm text-slate-200 mt-0.5">{order.shippingAddress.phone}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <EnvironmentOutlined className="text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-slate-500 uppercase tracking-wide text-[9px] font-bold">Địa chỉ giao hàng</span>
                  <span className="block text-sm text-slate-200 mt-0.5 leading-relaxed">{order.shippingAddress.address}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-white/5">
                <CreditCardOutlined className="text-slate-400 mt-0.5" />
                <div>
                  <span className="block text-slate-500 uppercase tracking-wide text-[9px] font-bold">Thanh toán ({order.paymentMethod})</span>
                  <span className="block text-xs mt-0.5">
                    Trạng thái: 
                    <span className={`ml-1 font-bold ${order.paymentStatus === 'PAID' ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {order.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Status logs history tracking timeline */}
          <div className="rounded-[2rem] border border-white/10 bg-slate-950/40 p-6 backdrop-blur-md space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-white/5">
              LỊCH SỬ THAY ĐỔI
            </h3>

            <div className="relative pl-4 border-l border-white/10 space-y-5 py-1">
              {order.statusHistory && order.statusHistory.map((history, index) => {
                const statusDetails = getStatusDetails(history.status);
                
                return (
                  <div key={index} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-amber-400" />
                    <span className="block text-[10px] text-slate-500 font-mono">
                      {new Date(history.changedAt).toLocaleString('vi-VN')}
                    </span>
                    <span className="block text-slate-200 font-bold mt-0.5">
                      {statusDetails.text}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">
                      {history.note || `Đơn hàng chuyển sang trạng thái ${history.status}`}
                    </p>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold mt-0.5">
                      Thực hiện bởi: {history.changedBy}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition mt-8"
      >
        <ArrowLeftOutlined /> Quay lại lịch sử mua hàng
      </Link>
    </div>
  );
};

export default OrderDetailPage;
