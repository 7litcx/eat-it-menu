import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Field validation states
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({ email: false, password: false });

  const from = location.state?.from?.pathname || '/admin';

  // Validation functions
  const validateEmail = (val) => {
    if (!val.trim()) {
      return 'يرجى إدخال البريد الإلكتروني';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val.trim())) {
      return 'صيغة البريد الإلكتروني غير صحيحة (مثال: admin@restaurant.com)';
    }
    return '';
  };

  const validatePassword = (val) => {
    if (!val) {
      return 'يرجى إدخال كلمة المرور';
    }
    if (val.length < 6) {
      return 'كلمة المرور يجب أن تتكون من 6 أحرف أو أرقام على الأقل';
    }
    return '';
  };

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setEmail(val);
    if (touched.email) {
      setFieldErrors((prev) => ({ ...prev, email: validateEmail(val) }));
    }
  };

  const handlePasswordChange = (e) => {
    const val = e.target.value;
    setPassword(val);
    if (touched.password) {
      setFieldErrors((prev) => ({ ...prev, password: validatePassword(val) }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === 'email') {
      setFieldErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    } else if (field === 'password') {
      setFieldErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Mark both touched
    setTouched({ email: true, password: true });

    // Validate both fields
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);

    setFieldErrors({ email: emailErr, password: passwordErr });

    if (emailErr || passwordErr) {
      return;
    }

    try {
      setIsLoading(true);
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      if (err.message === 'ACCOUNT_DISABLED') {
        setErrorMessage('هذا الحساب معطل حالياً، يرجى التواصل مع مدير النظام.');
      } else if (err.message?.includes('Email not confirmed')) {
        setErrorMessage('الحساب بانتظار التفعيل، يرجى مراجعة مدير النظام لإعادة تعيين كلمة المرور.');
      } else if (err.message?.includes('Invalid login credentials') || err.message?.includes('invalid')) {
        setErrorMessage('البريد الإلكتروني أو كلمة المرور غير صحيحة، يرجى المحاولة ثانية.');
      } else {
        setErrorMessage(err.message || 'تعذر تسجيل الدخول، يرجى التحقق من الاتصال والمحاولة ثانية.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0d] flex items-center justify-center p-4 font-cairo selection:bg-primary-500 selection:text-white relative overflow-hidden">
      {/* Background ambient glow matching Eat It signature colors */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-orange-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-[#14161b] rounded-3xl p-7 sm:p-8 shadow-2xl border border-white/10 space-y-6 relative z-10 animate-fade-in-up">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-block p-1 bg-black/40 rounded-2xl border border-white/10 shadow-inner">
            <img
              src="/logo.jpg"
              alt="Eat it"
              className="h-14 w-auto object-contain rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              تسجيل الدخول للموظفين
            </h2>
            <p className="text-xs font-bold text-gray-400">
              لوحة الإدارة ونقاط البيع لنظام Eat it™
            </p>
          </div>
        </div>

        {/* Global Error Banner */}
        {errorMessage && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center space-x-2.5 space-x-reverse text-rose-400 text-xs font-bold animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Email Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-gray-200 block">
              البريد الإلكتروني <span className="text-primary-500">*</span>
            </label>
            <div className="relative">
              <Mail className={`w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                fieldErrors.email ? 'text-rose-400' : 'text-gray-400'
              }`} />
              <input
                type="email"
                dir="ltr"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur('email')}
                placeholder="name@restaurant.com"
                className={`w-full text-sm font-bold rounded-2xl border bg-[#1a1d24] text-white placeholder:text-gray-500 pr-11 pl-4 py-3 outline-none transition-all ${
                  fieldErrors.email
                    ? 'border-rose-500/80 bg-rose-500/5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                    : 'border-white/10 hover:border-white/20 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-[11px] font-bold text-rose-400 flex items-center space-x-1 space-x-reverse mt-1 animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fieldErrors.email}</span>
              </p>
            )}
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-gray-200 block">
              كلمة المرور <span className="text-primary-500">*</span>
            </label>
            <div className="relative">
              <Lock className={`w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors ${
                fieldErrors.password ? 'text-rose-400' : 'text-gray-400'
              }`} />
              <input
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur('password')}
                placeholder="••••••••"
                className={`w-full text-sm font-bold rounded-2xl border bg-[#1a1d24] text-white placeholder:text-gray-500 pr-11 pl-11 py-3 outline-none transition-all ${
                  fieldErrors.password
                    ? 'border-rose-500/80 bg-rose-500/5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
                    : 'border-white/10 hover:border-white/20 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1 transition-colors"
                title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-[11px] font-bold text-rose-400 flex items-center space-x-1 space-x-reverse mt-1 animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-black py-3.5 px-6 rounded-2xl flex items-center justify-center space-x-2 space-x-reverse shadow-xl shadow-primary-500/30 active:scale-98 transition-all text-sm mt-2"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2 space-x-reverse">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>جاري تسجيل الدخول...</span>
              </div>
            ) : (
              <span>دخول للنظام</span>
            )}
          </button>
        </form>

        {/* Security badge & Return to menu link */}
        <div className="pt-2 border-t border-white/5 flex flex-col items-center space-y-3 text-center">
          <div className="flex items-center space-x-1.5 space-x-reverse text-[11px] text-gray-500 font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>نظام تسجيل دخول مشفر ومحمي بصلاحيات الأدوار</span>
          </div>

          <Link
            to="/menu"
            className="inline-flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-gray-400 hover:text-primary-500 transition-colors"
          >
            <span>العودة إلى قائمة طعام العملاء</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
