import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../store/ToastContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError('');
    if (!username || !password) { setError('请填写用户名和密码'); return; }

    setLoading(true);
    try {
      await login(username, password);
      showToast('success', '登录成功 👋');
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-sm animate-fade-in">
        <div className="text-center mb-8">
          <span className="text-4xl">🛍️</span>
          <h1 className="text-2xl font-extrabold text-gray-800 mt-2">欢迎回来</h1>
          <p className="text-sm text-gray-400 mt-1">登录闲物集市账号</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-rose-50 text-rose-600 text-sm font-medium p-3 rounded-xl">{error}</div>
          )}
          <Input label="用户名" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="请输入用户名" />
          <Input label="密码" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="请输入密码" />
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? '登录中...' : '登录'}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          还没有账号？<Link to="/register" className="text-primary-500 font-semibold hover:text-primary-600 ml-1">立即注册</Link>
        </p>
        <p className="text-center text-xs text-gray-300 mt-3">测试账号: admin / 123456 或 user / 123456</p>
      </div>
    </div>
  );
}
