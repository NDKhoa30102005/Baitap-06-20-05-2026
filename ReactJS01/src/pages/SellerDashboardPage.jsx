import React, { useEffect, useState } from 'react';
import { 
  getSellerOrdersApi, 
  updateOrderStatusApi, 
  handleCancelRequestApi 
} from '../util/api';
import { 
  ShopOutlined, 
  SearchOutlined, 
  FilterOutlined,
  DollarCircleOutlined,
  ShoppingOutlined,
  CloseCircleOutlined,
  CheckCircleOutlined,
  DoubleRightOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { Spin, Pagination, Select, Input, Tag, notification, Modal } from 'antd';
import { formatCurrency } from '../data/products';

const getStatusDetails = (status) => {
  switch (status) {
    case 'NEW':
      return { text: 'Đơn mới', color: 'gold' };
    case 'CONFIRMED':
      return { text: 'Đã xác nhận', color: 'blue' };
    case 'PREPARING':
      return { text: 'Chuẩn bị hàng', color: 'purple' };
    case 'SHIPPING':
      return { text: 'Đang giao hàng', color: 'orange' };
    case 'DELIVERED':
      return { text: 'Đã giao thành công', color: 'success' };
    case 'CANCELLED':
      return { text: 'Đã hủy', color: 'error' };
    case 'CANCEL_REQUESTED':
      return { text: 'Yêu cầu hủy đơn', color: 'magenta' };
    default:
      return { text: status, color: 'default' };
  }
};

const SellerDashboardPage = () => {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, cancelledOrders: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 5, // 5 orders per page for compact layout
        status: statusFilter || undefined,
        search: searchQuery || undefined
      };
      
      const res = await getSellerOrdersApi(params);
      if (res && res.EC === 0) {
        setOrders(res.DT.orders || []);
        setTotalPages(res.DT.pagination.totalPages || 1);
        setTotalItems(res.DT.pagination.totalItems || 0);
        if (res.DT.stats) {
          setStats(res.DT.stats);
        }
      }
    } catch (error) {
      console.error(error);
      notification.error({
        message: 'Lỗi tải đơn hàng',
        description: 'Bạn không có quyền truy cập hoặc lỗi kết nối máy chủ.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const handleUpdateStatus = async (orderId, nextStatus) => {
    Modal.confirm({
      title: `Cập nhật trạng thái đơn hàng`,
      content: (
        <div className="space-y-3 mt-3">
          <p>Bạn có chắc muốn cập nhật trạng thái đơn hàng này sang <b>{getStatusDetails(nextStatus).text}</b> không?</p>
          <Input 
            placeholder="Nhập ghi chú tùy chọn (ví dụ: Đã đóng gói hàng, mã vận đơn...)" 
            onChange={(e) => setStatusNote(e.target.value)}
          />
        </div>
      ),
      okText: 'Xác nhận',
      cancelText: 'Hủy',
      onOk: async () => {
        setActionLoading(true);
        try {
          const res = await updateOrderStatusApi(orderId, nextStatus, statusNote);
          if (res && res.EC === 0) {
            notification.success({
              message: 'Cập nhật thành công',
              description: `Đơn hàng đã được chuyển sang trạng thái ${getStatusDetails(nextStatus).text}`
            });
            fetchOrders();
          } else {
            notification.error({
              message: 'Cập nhật thất bại',
              description: res?.EM || 'Không thể cập nhật trạng thái.'
            });
          }
        } catch (error) {
          notification.error({
            message: 'Lỗi',
            description: error?.response?.data?.EM || 'Lỗi hệ thống khi cập nhật.'
          });
        } finally {
          setActionLoading(false);
          setStatusNote('');
        }
      }
    });
  };

  const handleResolveCancel = async (orderId, action) => {
    const isApprove = action === 'APPROVE';
    
    Modal.confirm({
      title: isApprove ? 'Duyệt hủy đơn hàng' : 'Từ chối hủy đơn hàng',
      content: (
        <div className="space-y-3 mt-3">
          <p>{isApprove ? 'Bạn đồng ý hủy đơn hàng này và hoàn lại kho?' : 'Từ chối hủy và tiếp tục xử lý chuẩn bị đơn?'}</p>
          <Input 
            placeholder="Nhập ghi chú gửi cho khách hàng..." 
            onChange={(e) => setStatusNote(e.target.value)}
          />
        </div>
      ),
      okText: 'Đồng ý',
      okType: isApprove ? 'danger' : 'primary',
      cancelText: 'Hủy',
      onOk: async () => {
        setActionLoading(true);
        try {
          const res = await handleCancelRequestApi(orderId, action, statusNote);
          if (res && res.EC === 0) {
            notification.success({
              message: isApprove ? 'Đã duyệt hủy đơn' : 'Đã từ chối hủy',
              description: res.EM
            });
            fetchOrders();
          } else {
            notification.error({
              message: 'Thao tác thất bại',
              description: res?.EM
            });
          }
        } catch (error) {
          notification.error({
            message: 'Lỗi',
            description: error?.response?.data?.EM || 'Lỗi hệ thống.'
          });
        } finally {
          setActionLoading(false);
          setStatusNote('');
        }
      }
    });
  };

  const statusOptions = [
    { value: '', label: 'Tất cả trạng thái' },
    { value: 'NEW', label: 'Đơn mới' },
    { value: 'CONFIRMED', label: 'Đã xác nhận' },
    { value: 'PREPARING', label: 'Shop chuẩn bị hàng' },
    { value: 'SHIPPING', label: 'Đang giao hàng' },
    { value: 'DELIVERED', label: 'Đã giao thành công' },
    { value: 'CANCELLED', label: 'Đã hủy' },
    { value: 'CANCEL_REQUESTED', label: 'Yêu cầu hủy đơn' }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/10 pb-6 mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">Kênh vận hành cửa hàng</span>
          <h1 className="text-3xl font-black text-white mt-1 flex items-center gap-3">
            <ShopOutlined className="text-emerald-400" /> QUẢN LÝ ĐƠN HÀNG
          </h1>
        </div>
        <p className="text-xs text-slate-400 max-w-xs leading-normal">
          Dành riêng cho Shop/Seller để quản lý toàn bộ đơn hàng trong hệ thống, cập nhật trạng thái, xử lý yêu cầu hủy đơn từ khách hàng.
        </p>
      </div>

      {/* Stats Block */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3 mb-8">
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 text-xl">
            <DollarCircleOutlined />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Doanh thu hoàn thành</span>
            <span className="block text-xl font-black text-white mt-0.5">{formatCurrency(stats.totalRevenue)}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 text-xl">
            <ShoppingOutlined />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Tổng số đơn hàng</span>
            <span className="block text-xl font-black text-white mt-0.5">{stats.totalOrders} đơn</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 text-xl">
            <CloseCircleOutlined />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">Số đơn đã hủy</span>
            <span className="block text-xl font-black text-white mt-0.5">{stats.cancelledOrders} đơn</span>
          </div>
        </div>
      </div>

      {/* Filter and Search controls */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-4 mb-6 items-center">
        {/* Search query input */}
        <div className="relative flex-1 w-full">
          <SearchOutlined className="absolute left-4 top-3.5 text-slate-400 text-sm" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo ID đơn, họ tên người nhận, số điện thoại..."
            className="w-full rounded-xl border border-white/10 bg-slate-950/40 pl-11 pr-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400"
          />
        </div>

        {/* Status filter selection */}
        <div className="w-full sm:w-60 flex gap-2 shrink-0">
          <Select
            value={statusFilter}
            onChange={(value) => { setStatusFilter(value); setPage(1); }}
            options={statusOptions}
            className="w-full h-11 seller-select-custom"
            dropdownStyle={{ backgroundColor: '#090d16', color: '#fff' }}
          />
          <button
            type="submit"
            className="h-11 inline-flex items-center justify-center px-5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 transition cursor-pointer"
          >
            Tìm
          </button>
        </div>
      </form>

      {/* Orders list container */}
      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spin size="large" tip="Đang truy vấn đơn hàng..." />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[2.5rem] border border-white/10 bg-slate-900/20 p-16 text-center text-slate-400">
          <ExclamationCircleOutlined className="text-3xl text-slate-500 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">Không tìm thấy đơn hàng phù hợp</h3>
          <p className="text-xs">Không tìm thấy bản ghi đơn hàng nào khớp với tìm kiếm và bộ lọc của bạn.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const statusInfo = getStatusDetails(order.status);
            const itemsCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

            return (
              <div 
                key={order._id}
                className="rounded-[2rem] border border-white/10 bg-slate-950/20 p-6 backdrop-blur-md space-y-4 hover:border-white/20 transition duration-300"
              >
                {/* Header info */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono block">ID: {order._id}</span>
                    <span className="text-xs text-slate-400 block mt-0.5">Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Tag color={statusInfo.color} className="font-bold text-[10px] uppercase tracking-wider px-3 py-0.5 rounded-full border-none">
                      {statusInfo.text}
                    </Tag>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${order.paymentStatus === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                      {order.paymentStatus === 'PAID' ? 'ĐÃ TT' : 'CHƯA TT'} ({order.paymentMethod})
                    </span>
                  </div>
                </div>

                {/* Recipient details */}
                <div className="grid gap-4 grid-cols-1 md:grid-cols-3 text-xs border-b border-white/5 pb-4">
                  <div>
                    <span className="block text-slate-500 font-bold uppercase tracking-wider text-[9px]">Người nhận</span>
                    <span className="block text-slate-200 mt-1">{order.shippingAddress.fullName}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-bold uppercase tracking-wider text-[9px]">Số điện thoại</span>
                    <span className="block text-slate-200 mt-1">{order.shippingAddress.phone}</span>
                  </div>
                  <div>
                    <span className="block text-slate-500 font-bold uppercase tracking-wider text-[9px]">Địa chỉ giao</span>
                    <span className="block text-slate-200 mt-1 line-clamp-1" title={order.shippingAddress.address}>
                      {order.shippingAddress.address}
                    </span>
                  </div>
                </div>

                {/* Products ordered in this card */}
                <div className="bg-slate-900/40 p-4 rounded-xl space-y-2">
                  <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Danh sách sản phẩm</span>
                  {order.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-semibold">{item.quantity}x {item.name} ({item.color})</span>
                      <span className="text-slate-400">{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/5 pt-2 flex justify-between items-center font-bold text-xs text-white">
                    <span>Tổng đơn</span>
                    <span className="text-sm text-amber-400">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>

                {/* Status operations controller */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  {/* Status History preview */}
                  <div className="text-[11px] text-slate-500 italic max-w-sm">
                    Lịch sử gần nhất: {order.statusHistory[order.statusHistory.length - 1]?.note || `Trạng thái ${order.status}`}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    
                    {/* Handle Cancel Request */}
                    {order.status === 'CANCEL_REQUESTED' && (
                      <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/25 px-3 py-2 rounded-xl">
                        <span className="text-xs text-rose-300 font-bold flex items-center gap-1.5">
                          <ExclamationCircleOutlined /> Yêu cầu hủy:
                        </span>
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleResolveCancel(order._id, 'APPROVE')}
                          className="px-3.5 py-1.5 bg-rose-500 text-slate-950 font-bold text-[10px] uppercase rounded-lg hover:bg-rose-400 transition cursor-pointer"
                        >
                          Duyệt Hủy
                        </button>
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => handleResolveCancel(order._id, 'REJECT')}
                          className="px-3.5 py-1.5 bg-slate-800 text-slate-200 border border-white/10 font-bold text-[10px] uppercase rounded-lg hover:bg-white/10 transition cursor-pointer"
                        >
                          Từ Chối
                        </button>
                      </div>
                    )}

                    {/* Standard Order transition buttons */}
                    {order.status === 'NEW' && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleUpdateStatus(order._id, 'CONFIRMED')}
                        className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider transition cursor-pointer"
                      >
                        Xác nhận đơn <DoubleRightOutlined />
                      </button>
                    )}

                    {order.status === 'CONFIRMED' && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleUpdateStatus(order._id, 'PREPARING')}
                        className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-extrabold text-[10px] uppercase tracking-wider transition cursor-pointer"
                      >
                        Chuẩn bị hàng <DoubleRightOutlined />
                      </button>
                    )}

                    {order.status === 'PREPARING' && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleUpdateStatus(order._id, 'SHIPPING')}
                        className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider transition cursor-pointer"
                      >
                        Giao đơn hàng <DoubleRightOutlined />
                      </button>
                    )}

                    {order.status === 'SHIPPING' && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleUpdateStatus(order._id, 'DELIVERED')}
                        className="h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider transition cursor-pointer"
                      >
                        Xác nhận đã giao <CheckCircleOutlined />
                      </button>
                    )}

                    {order.status === 'DELIVERED' && (
                      <Tag color="success" className="font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-xl border-none">
                        Giao dịch hoàn thành
                      </Tag>
                    )}

                    {order.status === 'CANCELLED' && (
                      <Tag color="error" className="font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-xl border-none">
                        Đơn đã hủy
                      </Tag>
                    )}

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8 seller-pagination-custom">
          <Pagination
            current={page}
            total={totalItems}
            pageSize={5}
            onChange={(page) => setPage(page)}
            showSizeChanger={false}
          />
        </div>
      )}
    </div>
  );
};

export default SellerDashboardPage;
