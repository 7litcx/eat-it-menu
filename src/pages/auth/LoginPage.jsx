import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Utensils, Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const from = location.state?.from?.pathname || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      setErrorMessage(err.message || 'بيانات الدخول غير صحيحة، يرجى المحاولة ثانية.');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Demo Login: fills credentials and logs in directly
  const handleDemoLogin = async (role) => {
    setIsLoading(true);
    setErrorMessage('');
    const demoEmail = role === 'admin' ? 'admin@restaurant.com' : 'cashier@restaurant.com';
    const demoPassword = 'admin123456';
    setEmail(demoEmail);
    setPassword(demoPassword);

    try {
      await login(demoEmail, demoPassword);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Demo login error:', err);
      setErrorMessage(err.message || 'فشل تسجيل الدخول التلقائي');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-cairo">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-slate-800 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-orange-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-orange-500/30">
            <Utensils className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-gray-900">تسجيل الدخول للموظفين</h2>
          <p className="text-xs text-gray-500">
            لوحة الإدارة والكاشير لنظام المنيو الإلكتروني
          </p>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-2 space-x-reverse text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">البريد الإلكتروني</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@restaurant.com"
                className="w-full text-sm rounded-xl border border-gray-200 pr-10 pl-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700 block">كلمة المرور</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-sm rounded-xl border border-gray-200 pr-10 pl-4 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full font-bold shadow-md shadow-primary-500/20"
          >
            دخول للنظام
          </Button>
        </form>

        {/* Quick Demo Mode Box */}
        <div className="pt-4 border-t border-gray-100 text-center space-y-2">
          <span className="text-[11px] text-gray-400 block">
            أو المعاينة المباشرة أثناء التطوير (تجربة سريعة):
          </span>
          <div className="flex space-x-2 space-x-reverse justify-center">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleDemoLogin('admin')}
              className="text-xs font-bold flex-1"
            >
              دخول كـ مدير (Admin)
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleDemoLogin('cashier')}
              className="text-xs font-bold flex-1"
            >
              دخول كـ كاشير (Cashier)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
