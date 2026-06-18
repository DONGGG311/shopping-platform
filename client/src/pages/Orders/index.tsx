import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { formatPrice, formatDate, ORDER_STATUS_MAP } from '../../utils';
import type { Order } from '../../types';

const statusStyle: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700',
  paid: 'bg-sky-50 text-sky-700',
  shipped: 'bg-indigo-50 text-indigo-700',
  completed: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-gray-100 text-gray-500',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getList().then((res) => setOrders(res.data.list)).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-primary-200 border-t-primary-500" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center animate-fade-in">
        <span className="text-6xl block mb-4">📋</span>
        <p className="text-gray-400 text-lg mb-2">暂无订单</p>
        <Link to="/" className="text-primary-500 font-semibold hover:text-primary-600">去逛逛 →</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      <h1 className="text-xl sm:text-2xl font-extrabold mb-6">我的订单</h1>

      <div className="space-y-3">
        {orders.map((order) => (
          <Link
            key={order.id}
            to={`/orders/${order.id}`}
            className="block bg-white rounded-2xl shadow-sm p-4 sm:p-5
                       hover:shadow-md transition-all duration-200 active:scale-[0.99]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-400 font-medium">
                订单号: {order.id.slice(0, 8)}...
              </span>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyle[order.status] || 'bg-gray-100 text-gray-500'}`}>
                {ORDER_STATUS_MAP[order.status] || order.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-lg sm:text-xl font-extrabold text-primary-500">
                {formatPrice(order.total)}
              </span>
              <span className="text-xs text-gray-350">{formatDate(order.created_at)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
