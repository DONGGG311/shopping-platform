import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useEffect } from 'react';

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount, fetchCart } = useCart();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated, fetchCart]);

  return (
    <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 sm:h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-2xl">🛍️</span>
          <span className="text-lg font-extrabold text-primary-500 hidden sm:inline">
            闲物集市
          </span>
        </Link>

        {/* 导航 */}
        <nav className="flex items-center gap-0.5 sm:gap-1">
          <NavLink to="/">首页</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/cart">
                购物车
                {totalCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-[10px] rounded-full
                                   min-w-[16px] h-[16px] flex items-center justify-center px-1 font-bold">
                    {totalCount > 99 ? '99+' : totalCount}
                  </span>
                )}
              </NavLink>
              <NavLink to="/orders">订单</NavLink>
              {isAdmin && (
                <Link
                  to="/products/create"
                  className="hidden md:inline-flex items-center gap-1 text-xs font-semibold
                             bg-primary-500 text-white px-3 py-1.5 rounded-xl
                             hover:bg-primary-600 active:bg-primary-700
                             transition-all duration-200 active:scale-95 ml-1"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                  发布
                </Link>
              )}
            </>
          )}
        </nav>

        {/* 用户区 */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {isAuthenticated ? (
            <>
              <span className="text-xs sm:text-sm text-gray-600 font-medium flex items-center gap-1">
                {isAdmin && <span title="管理员">👑</span>}
                <span className="hidden sm:inline">{user?.username}</span>
              </span>
              <button
                onClick={logout}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors px-2 py-1"
              >
                退出
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-xs sm:text-sm text-gray-600 hover:text-primary-500 transition-colors px-2 py-1">
                登录
              </Link>
              <Link
                to="/register"
                className="text-xs sm:text-sm bg-primary-500 text-white px-3 sm:px-4 py-1.5 rounded-xl
                           hover:bg-primary-600 active:bg-primary-700 transition-all font-semibold active:scale-95"
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/** 导航链接组件 */
function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="relative text-xs sm:text-sm text-gray-600 hover:text-primary-500
                 transition-colors px-2 sm:px-3 py-1.5 font-medium"
    >
      {children}
    </Link>
  );
}
