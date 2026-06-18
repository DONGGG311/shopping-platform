import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services/productService';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../store/ToastContext';
import { formatPrice, formatDate } from '../../utils';
import { ProductDetailSkeleton } from '../../components/ProductCard/Skeleton';
import Button from '../../components/ui/Button';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'admin';

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [imageExpanded, setImageExpanded] = useState(false);

  useEffect(() => {
    if (id) {
      setLoading(true);
      productService
        .getById(id)
        .then((res) => setProduct(res.data))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      showToast('success', '已加入购物车 🛒');
    } catch {
      showToast('error', '加入购物车失败，请重试');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`确定要删除「${product?.title}」吗？此操作不可撤销。`)) return;
    setDeleting(true);
    try {
      await productService.delete(id!);
      showToast('success', '商品已删除');
      navigate('/');
    } catch (err: any) {
      showToast('error', err.message || '删除失败');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <ProductDetailSkeleton />;

  if (!product) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <span className="text-6xl block mb-4">🔍</span>
        <p className="text-gray-400 text-lg">商品不存在</p>
      </div>
    );
  }

  return (
    <>
      {/* 全屏图片预览 */}
      {imageExpanded && product.image_url && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center cursor-zoom-out animate-fade-in"
          onClick={() => setImageExpanded(false)}
        >
          <img src={product.image_url} alt={product.title} className="max-w-[95vw] max-h-[95vh] object-contain" />
          <button
            onClick={() => setImageExpanded(false)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20
                       rounded-full flex items-center justify-center text-white text-2xl transition-colors"
          >
            ×
          </button>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 py-6 sm:py-10 animate-fade-in">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* 左侧：图片 */}
            <div
              className={`bg-gray-50 flex items-center justify-center p-6 sm:p-10 min-h-[350px] sm:min-h-[450px] relative
                ${product.image_url ? 'cursor-zoom-in' : ''}`}
              onClick={() => product.image_url && setImageExpanded(true)}
            >
              {product.image_url ? (
                <>
                  <img
                    src={product.image_url}
                    alt={product.title}
                    className="max-w-full max-h-[450px] object-contain rounded-xl"
                  />
                  <div className="absolute bottom-4 right-4 bg-black/40 text-white text-xs
                                  px-2.5 py-1 rounded-full backdrop-blur-sm">
                    点击放大 🔍
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <span className="text-7xl sm:text-8xl block mb-3 opacity-30">📦</span>
                  <p className="text-gray-300 text-sm">暂无图片</p>
                </div>
              )}
            </div>

            {/* 右侧：信息 */}
            <div className="p-6 sm:p-8 flex flex-col">
              {product.category_name && (
                <span className="inline-block self-start text-xs font-semibold text-primary-500
                                 bg-primary-50 px-3 py-1 rounded-full">
                  {product.category_name}
                </span>
              )}

              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-800 mt-3 leading-tight">
                {product.title}
              </h1>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-primary-500">
                  {formatPrice(product.price)}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm">
                <span className={`inline-flex items-center gap-1.5 font-semibold ${
                  product.stock > 0 ? 'text-emerald-600' : 'text-rose-500'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${
                    product.stock > 0 ? 'bg-emerald-500' : 'bg-rose-500'
                  }`} />
                  {product.stock > 0 ? `有货 (${product.stock} 件)` : '已售罄'}
                </span>
              </div>

              {/* 描述 */}
              <div className="mt-6 flex-1">
                <h3 className="text-sm font-bold text-gray-700 mb-2">商品描述</h3>
                <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-wrap">
                  {product.description || '暂无描述'}
                </p>
              </div>

              {/* 时间 */}
              <div className="mt-6 pt-4 border-t border-gray-100">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-350">
                  <span>创建于 {formatDate(product.created_at)}</span>
                  {product.updated_at !== product.created_at && (
                    <span>更新于 {formatDate(product.updated_at)}</span>
                  )}
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border-2 border-gray-200 rounded-xl flex-shrink-0 overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2.5 hover:bg-gray-50 transition-colors text-gray-500 font-bold"
                      disabled={product.stock === 0}
                    >−</button>
                    <span className="px-4 py-2.5 border-x-2 border-gray-200 text-sm font-bold min-w-[44px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="px-3 py-2.5 hover:bg-gray-50 transition-colors text-gray-500 font-bold"
                      disabled={product.stock === 0}
                    >+</button>
                  </div>

                  <Button onClick={handleAddToCart} disabled={adding || product.stock === 0} className="flex-1" size="lg">
                    {adding ? '添加中...' : product.stock === 0 ? '已售罄' : '加入购物车'}
                  </Button>
                </div>

                {isAdmin && (
                  <div className="flex gap-3 pt-1">
                    <Link
                      to={`/products/${product.id}/edit`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5
                                 border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-600
                                 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-[0.98]"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      编辑
                    </Link>
                    <button
                      onClick={handleDelete}
                      disabled={deleting}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5
                                 border-2 border-rose-200 rounded-xl text-sm font-semibold text-rose-500
                                 hover:bg-rose-50 hover:border-rose-300 transition-all
                                 disabled:opacity-50 active:scale-[0.98]"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      {deleting ? '删除中...' : '删除'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
