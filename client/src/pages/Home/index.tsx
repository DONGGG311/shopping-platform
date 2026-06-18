import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import { ProductGridSkeleton } from '../../components/ProductCard/Skeleton';
import { productService } from '../../services/productService';
import { useAuth } from '../../hooks/useAuth';
import type { Product, Category } from '../../types';

export default function HomePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [keyword, setKeyword] = useState('');
  const [searchText, setSearchText] = useState('');
  const [total, setTotal] = useState(0);
  const [page] = useState(1);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    productService.getCategories().then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    productService
      .getList({ page, pageSize: 20, category_id: selectedCategory, keyword: keyword || undefined })
      .then((res) => {
        setProducts(res.data.list);
        setTotal(res.data.total);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, keyword, page]);

  // 防抖搜索
  const handleSearchInput = (value: string) => {
    setSearchText(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setKeyword(value), 400);
  };

  return (
    <div className="animate-fade-in">
      {/* ===== Banner ===== */}
      <div className="bg-gradient-to-br from-primary-500 via-primary-500 to-accent-400 text-white">
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
          <div className="max-w-lg">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              发现好物
            </h1>
            <p className="mt-2 text-white/80 text-sm sm:text-base">
              精选优质商品，总有一款适合你
            </p>
          </div>

          {/* 搜索栏 */}
          <div className="mt-6 max-w-xl relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300"
              fill="none" viewBox="0 0 24 24" stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchText}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="搜索你想要的商品..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-gray-800 bg-white/95
                         shadow-xl focus:outline-none focus:ring-4 focus:ring-white/30
                         placeholder:text-gray-350 text-sm sm:text-base
                         backdrop-blur-sm transition-all"
            />
          </div>
        </div>
      </div>

      {/* ===== 内容区 ===== */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* 操作栏 */}
        <div className="flex items-center justify-between mb-5">
          {/* 分类筛选标签 */}
          <div className="flex gap-2 overflow-x-auto pb-1 flex-1 mr-4 no-scrollbar">
            <FilterTag
              active={!selectedCategory}
              onClick={() => setSelectedCategory(undefined)}
            >
              全部
            </FilterTag>
            {categories.map((cat) => (
              <FilterTag
                key={cat.id}
                active={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </FilterTag>
            ))}
          </div>

          {/* 发布按钮 */}
          {isAdmin && (
            <Link
              to="/products/create"
              className="flex-shrink-0 inline-flex items-center gap-1.5 bg-primary-500 text-white
                         px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold
                         hover:bg-primary-600 active:bg-primary-700 transition-all
                         shadow-sm hover:shadow-md active:scale-95"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">发布商品</span>
            </Link>
          )}
        </div>

        {/* 商品列表 */}
        {loading ? (
          <ProductGridSkeleton count={10} />
        ) : products.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <span className="text-6xl block mb-4">📭</span>
            <p className="text-gray-400 text-base mb-1">
              {keyword ? `未找到「${keyword}」相关商品` : '暂无商品'}
            </p>
            {keyword && (
              <button
                onClick={() => { setKeyword(''); setSearchText(''); }}
                className="text-primary-500 text-sm font-medium hover:text-primary-600 mt-2"
              >
                清除搜索
              </button>
            )}
            {isAdmin && !keyword && (
              <Link to="/products/create" className="text-primary-500 text-sm font-medium hover:text-primary-600 mt-2 inline-block">
                去发布第一个商品 →
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="text-xs sm:text-sm text-gray-400 mb-4 font-medium">
              共 <span className="text-gray-600">{total}</span> 件商品
              {keyword && <span className="ml-2">— 搜索「{keyword}」</span>}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} showActions={isAdmin} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** 分类筛选标签 */
function FilterTag({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap
        transition-all duration-200 active:scale-95
        ${active
          ? 'bg-primary-500 text-white shadow-md shadow-primary-200'
          : 'bg-white text-gray-500 hover:bg-gray-50 shadow-sm hover:shadow'
        }`}
    >
      {children}
    </button>
  );
}
