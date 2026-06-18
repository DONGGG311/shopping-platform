import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { CartProvider } from './store/CartContext';
import { ToastProvider } from './store/ToastContext';
import ToastContainer from './components/ui/Toast';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout/Layout';
import HomePage from './pages/Home';
import ProductDetailPage from './pages/ProductDetail';
import CreateProductPage from './pages/CreateProduct';
import EditProductPage from './pages/EditProduct';
import CartPage from './pages/Cart';
import OrdersPage from './pages/Orders';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';

/** 管理员路由守卫 */
function AdminRoute() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-20 animate-fade-in">
        <span className="text-6xl block mb-4">🔒</span>
        <p className="text-gray-400 text-lg">无权限访问此页面</p>
      </div>
    );
  }
  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="products/:id" element={<ProductDetailPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />

                {/* 管理员路由 */}
                <Route element={<AdminRoute />}>
                  <Route path="products/create" element={<CreateProductPage />} />
                  <Route path="products/:id/edit" element={<EditProductPage />} />
                </Route>
              </Route>
            </Routes>
            <ToastContainer />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
