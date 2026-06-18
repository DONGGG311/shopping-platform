import { Link } from 'react-router-dom';
import { useState } from 'react';
import type { Product } from '../../types';
import { formatPrice } from '../../utils';
import { Skeleton } from '../ui/Skeleton';

interface ProductCardProps {
  product: Product;
  showActions?: boolean;
}

export default function ProductCard({ product, showActions }: ProductCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imgSrc = product.thumbnail_url || product.image_url;
  const showImage = imgSrc && !imageError;

  return (
    <div className="group relative animate-fade-in">
      <Link
        to={`/products/${product.id}`}
        className="block bg-white rounded-2xl shadow-sm hover:shadow-lg
                   transition-all duration-300 overflow-hidden
                   active:scale-[0.98]"
      >
        {/* 图片区域 */}
        <div className="aspect-square bg-gray-50 relative overflow-hidden">
          {/* 骨架屏 / 占位 */}
          {!imageLoaded && showImage && (
            <Skeleton className="absolute inset-0" rounded="none" />
          )}

          {showImage ? (
            <img
              src={imgSrc}
              alt={product.title}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => { setImageError(true); setImageLoaded(true); }}
              className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500
                ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
              <span className="text-4xl sm:text-5xl opacity-30">📦</span>
            </div>
          )}

          {/* 库存不足标识 */}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white text-sm font-bold bg-black/60 px-3 py-1 rounded-full backdrop-blur-sm">
                已售罄
              </span>
            </div>
          )}

          {/* 管理员编辑按钮 */}
          {showActions && (
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <Link
                to={`/products/${product.id}/edit`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 bg-white/90 backdrop-blur-sm text-gray-600
                           px-2.5 py-1.5 rounded-xl text-xs font-medium shadow-sm
                           hover:bg-white hover:text-primary-500 transition-colors"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
            </div>
          )}
        </div>

        {/* 信息区域 */}
        <div className="p-3 sm:p-3.5">
          <h3 className="text-sm font-semibold text-gray-800 truncate group-hover:text-primary-500 transition-colors leading-tight">
            {product.title}
          </h3>

          <div className="mt-1.5 flex items-center gap-1.5">
            {product.category_name && (
              <span className="text-[10px] sm:text-xs text-primary-500 bg-primary-50 px-1.5 py-0.5 rounded-full font-medium">
                {product.category_name}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-end justify-between">
            <span className="text-primary-500 font-extrabold text-base sm:text-lg leading-none">
              {formatPrice(product.price)}
            </span>
            <span className="text-[10px] sm:text-xs text-gray-300">
              {product.stock > 0 ? `库存${product.stock}` : ''}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
