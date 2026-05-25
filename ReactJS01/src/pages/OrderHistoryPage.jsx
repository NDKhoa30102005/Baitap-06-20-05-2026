import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrdersApi } from '../util/api';
import { 
  FileTextOutlined, 
  ClockCircleOutlined,
  RightOutlined,
  ShoppingOutlined 
} from '@ant-design/icons';
import { Spin, Tag, notification } from 'antd';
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
      return { text: 'Chờ duyệt hủy', color: 'magenta' };
    default:
      return { text: status, color: 'default' };
  }
};

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getOrdersApi();
        if (res && res.EC === 0) {
          setOrders(res.DT || []);
        }
      } catch (error) {
        console.error(error);
        notification.error({
          message: 'Lỗi',
          description: 'Không thể tải lịch sử đơn hàng.'
        });
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-10">
        <Spin size="large" tip="Đang tải lịch sử mua hàng..." />
      </div>
    );
  }

  // Filter logic
  const filteredOrders = activeTab === 'ALL' 
    ? orders 
    : orders.filter(order => order.status === activeTab);

  const tabs = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'NEW', label: 'Đơn mới' },
    { key: 'CONFIRMED', label: 'Xác nhận' },
    { key: 'PREPARING', label: 'Chuẩn bị' },
    { key: 'SHIPPING', label: 'Đang giao' },
    { key: 'DELIVERED', label: 'Đã giao' },
    { key: 'CANCEL_REQUESTED', label: 'Chờ hủy' },
    { key: 'CANCELLED', label: 'Đã hủy' }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <Link to="/" className="transition hover:text-amber-400">Home</Link>
        <span>&gt;</span>
        <span className="text-white">Lịch sử mua hàng</span>
      </nav>

      <div className="mb-8 border-b border-white/10" />

      <h1 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
        <FileTextOutlined className="text-amber-400" /> LỊCH SỬ MUA HÀNG
      </h1>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-4 mb-6 scrollbar-none border-b border-white/5">
        {tabs.map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition duration-200 cursor-pointer ${
              activeTab === tab.key 
                ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/10' 
                : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white'
            }`}
          >
            {tab.label} ({tab.key === 'ALL' ? orders.length : orders.filter(o => o.status === tab.key).length})
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-[2.5rem] border border-white/10 bg-slate-900/40 p-16 text-center backdrop-blur-xl">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-slate-800/80 text-amber-400 text-2xl">
            <ShoppingOutlined />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Không tìm thấy đơn hàng</h2>
          <p className="text-slate-400 max-w-sm mx-auto mb-6 text-xs">
            Bạn không có đơn hàng nào ở bộ lọc này trong lịch sử mua sắm.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map(order => {
            const statusInfo = getStatusDetails(order.status);
            const firstItem = order.items && order.items.length > 0 ? order.items[0] : null;
            const itemsCount = order.items ? order.items.reduce((sum, i) => sum + i.quantity, 0) : 0;
            
            return (
              <div 
                key={order._id}
                className="rounded-[2rem] border border-white/10 bg-slate-950/30 p-6 backdrop-blur-md space-y-4 hover:border-white/20 transition duration-300"
              >
                {/* Header row: Order ID & Status */}
                <div className="flex flex-wrap justify-between items-center gap-4 border-b border-white/5 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono">ID: {order._id}</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                      <ClockCircleOutlined /> {new Date(order.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <Tag color={statusInfo.color} className="font-bold text-xs uppercase tracking-wider px-3 py-1 rounded-full border-none">
                    {statusInfo.text}
                  </Tag>
                </div>

                {/* Body row: Items preview & total */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Item preview details */}
                  {firstItem && (
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-white/10 text-xs font-bold text-amber-400">
                        {firstItem.quantity}x
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white line-clamp-1">{firstItem.name}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 uppercase">
                          Màu: {firstItem.color}
                          {order.items.length > 1 && ` (+${order.items.length - 1} sản phẩm khác)`}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Total and action */}
                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-6 shrink-0">
                    <div className="text-left md:text-right">
                      <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Tổng tiền ({itemsCount} món)</span>
                      <span className="block text-lg font-black text-amber-400 mt-0.5">{formatCurrency(order.totalAmount)}</span>
                    </div>

                    <Link
                      to={`/order/${order._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 hover:text-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-300 transition cursor-pointer"
                    >
                      Xem chi tiết <RightOutlined className="text-[10px]" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
