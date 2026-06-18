import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../store/ToastContext';
import { formatPrice } from '../../utils';
import Button from '../../components/ui/Button';
import { orderService } from '../../services/orderService';

export default function CartPage() {
  const { items, loading, totalPrice, fetchCart, updateQuantity, removeItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleRemove = async (id: string, title: string) => {
    try {
      await removeItem(id);
      showToast('success', `已移除「${title}」`);
    } catch {
      showToast('error', '移除失败');
    }
  };

  const handleCheckout = async () => {
    try {
      await orderService.create();
      showToast('success', '下单成功！🎉');
      navigate('/orders');
      fetchCart();
    } catch (err: any) {
      showToast('error', err?.response?.data?.message || '下单失败');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-primary-200 border-t-primary-500" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center animate-fade-in">
        <span className="text-6xl block mb-4">🛒</span>
        <p className="text-gray-400 text-lg mb-2">购物车是空的</p>
        <Link to="/" className="text-primary-500 font-semibold hover:text-primary-600 inline-flex items-center gap-1">
          去逛逛 →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fade-in">
      <h1 className="text-xl sm:text-2xl font-extrabold mb-6">购物车</h1>

      {/* 商品列表 */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 sm:gap-4 p-4 border-b border-gray-50 last:border-b-0">
            {/* 图片 */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0">
              {item.product_image_url ? (
                <img src={item.product_image_url} alt={item.product_title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">📦</div>
              )}
            </div>

            {/* 信息 */}
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-800 truncate">{item.product_title}</h3>
              <p className="text-primary-500 font-bold mt-1">{formatPrice(item.product_price)}</p>
            </div>

            {/* 数量 */}
            <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden flex-shrink-0">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 text-gray-500 text-sm font-bold transition-colors"
              >−</button>
              <span className="w-8 text-center text-xs font-bold border-x-2 border-gray-200 py-1">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 text-gray-500 text-sm font-bold transition-colors"
              >+</button>
            </div>

            {/* 删除 */}
            <button
              onClick={() => handleRemove(item.id, item.product_title)}
              className="text-gray-300 hover:text-rose-400 transition-colors p-1 flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* 结算 */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm p-4 sm:p-5 flex items-center justify-between">
        <div>
          <span className="text-sm text-gray-400">合计 </span>
          <span className="text-xl sm:text-2xl font-extrabold text-primary-500">{formatPrice(totalPrice)}</span>
        </div>
        <Button size="lg" onClick={handleCheckout}>立即下单</Button>
      </div>
    </div>
  );
}
