import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../store/ToastContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError('');
    if (!username || !password) { setError('请填写用户名和密码'); return; }
    if (username.length < 2 || username.length > 20) { setError('用户名长度应为 2-20 个字符'); return; }
    if (password.length < 6) { setError('密码长度不能少于 6 位'); return; }
    if (password !== confirmPassword) { setError('两次密码输入不一致'); return; }

    setLoading(true);
    try {
      await register(username, password);
      showToast('success', '注册成功！🎉');
      navigate('/');
    } catch (err: any) {
      setError(err?.response?.data?.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-sm p-8 w-full max-w-sm animate-fade-in">
        <div className="text-center mb-8">
          <span className="text-4xl">✨</span>
          <h1 className="text-2xl font-extrabold text-gray-800 mt-2">创建账号</h1>
          <p className="text-sm text-gray-400 mt-1">加入闲物集市</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-rose-50 text-rose-600 text-sm font-medium p-3 rounded-xl">{error}</div>}
          <Input label="用户名" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="2-20 个字符" />
          <Input label="密码" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少 6 位密码" />
          <Input label="确认密码" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="再次输入密码" />
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? '注册中...' : '注册'}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          已有账号？<Link to="/login" className="text-primary-500 font-semibold hover:text-primary-600 ml-1">立即登录</Link>
        </p>
      </div>
    </div>
  );
}
