import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Globe, ShoppingCart, Home, LayoutGrid, LogIn, Menu, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useNotification } from '../contexts/NotificationContext';

export default function MenuLayout() {
  const { totalQuantity, subtotal } = useCart();
  const { notify } = useNotification();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location.pathname === '/menu';
  const isCategory = location.pathname.startsWith('/menu/category');
  const isCart = location.pathname === '/menu/cart';

  const handleCategoriesClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname === '/menu') {
      const target = document.getElementById('menu-categories-section');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/menu');
      setTimeout(() => {
        const target = document.getElementById('menu-categories-section');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }, 250);
    }
  };

  return (
    <div className="min-h-screen bg-[#090a0d] text-white flex flex-col font-cairo selection:bg-primary-500 selection:text-white">
      {/* 1. Full-width Modern Web Header */}
      <header className="sticky top-0 z-40 bg-[#0f1115]/95 backdrop-blur-md border-b border-white/5 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          {/* Right (RTL): Mobile Menu Toggle + Brand Logo */}
          <div className="flex items-center space-x-3 space-x-reverse">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-[#14161b] text-gray-300 hover:text-white border border-white/10 transition-colors"
              aria-label="قائمة التنقل"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/menu" onClick={() => setMobileMenuOpen(false)} className="flex items-center group">
              <img
                src="/logo.jpg"
                alt="Eat it"
                className="h-10 sm:h-12 w-auto object-contain rounded-xl group-hover:scale-105 transition-transform"
              />
            </Link>
          </div>

          {/* Center (Desktop Web Navigation) */}
          <nav className="hidden md:flex items-center space-x-8 space-x-reverse">
            <Link
              to="/menu"
              className={`text-xs sm:text-sm font-black transition-colors ${
                isHome ? 'text-primary-500' : 'text-gray-300 hover:text-white'
              }`}
            >
              الرئيسية
            </Link>
            <a
              href="#menu-categories-section"
              onClick={handleCategoriesClick}
              className={`text-xs sm:text-sm font-bold transition-colors ${
                isCategory ? 'text-primary-500' : 'text-gray-300 hover:text-primary-500'
              }`}
            >
              تصنيفات المنيو
            </a>
            <Link
              to="/menu/cart"
              className={`text-xs sm:text-sm font-bold transition-colors ${
                isCart ? 'text-primary-500' : 'text-gray-300 hover:text-white'
              }`}
            >
              سلة الطلب
            </Link>
            <Link
              to="/admin/login"
              className="text-xs font-bold text-gray-400 hover:text-white transition-colors"
            >
              دخول الموظفين
            </Link>
          </nav>

          {/* Left: Language & Cart Button */}
          <div className="flex items-center space-x-3 space-x-reverse">
            {/* Language Switch */}
            <button
              onClick={() => notify.info('النسخة الإنجليزية ستكون متاحة قريباً', 'تغيير اللغة')}
              className="hidden sm:flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-gray-400 hover:text-white bg-[#14161b] hover:bg-[#1a1d24] px-3 py-2 rounded-xl border border-white/5 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-gray-400" />
              <span>English</span>
            </button>

            {/* Cart Button */}
            <Link
              to="/menu/cart"
              aria-label="سلة الطلب"
              className="flex items-center space-x-2 space-x-reverse bg-primary-500 hover:bg-primary-600 text-white px-3.5 sm:px-4 py-2 rounded-xl shadow-lg shadow-primary-500/20 active:scale-95 transition-all"
            >
              <div className="relative">
                <ShoppingCart className="w-4 h-4" />
                {totalQuantity > 0 && (
                  <span className="absolute -top-2 -right-2 bg-white text-gray-900 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-pop">
                    {totalQuantity}
                  </span>
                )}
              </div>
              <span className="text-xs font-black hidden sm:inline">
                {totalQuantity > 0 ? `${Math.round(subtotal)} ريال` : 'السلة'}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Slide-Down Navigation Drawer (< md) */}
        {mobileMenuOpen && (
          <nav className="md:hidden bg-[#0f1115] border-t border-white/5 px-4 py-3 space-y-1.5 animate-fade-in">
            <Link
              to="/menu"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center space-x-3 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-black transition-colors ${
                isHome ? 'bg-primary-500 text-white' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>الرئيسية</span>
            </Link>

            <a
              href="#menu-categories-section"
              onClick={handleCategoriesClick}
              className={`flex items-center space-x-3 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                isCategory ? 'bg-primary-500 text-white' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>تصنيفات المنيو</span>
            </a>

            <Link
              to="/menu/cart"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                isCart ? 'bg-primary-500 text-white' : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3 space-x-reverse">
                <ShoppingCart className="w-4 h-4" />
                <span>سلة الطلب</span>
              </div>
              {totalQuantity > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-white text-gray-900 text-[10px] font-black">
                  {totalQuantity}
                </span>
              )}
            </Link>

            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>دخول الموظفين</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                notify.info('النسخة الإنجليزية ستكون متاحة قريباً', 'تغيير اللغة');
              }}
              className="w-full sm:hidden flex items-center space-x-3 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span>English</span>
            </button>
          </nav>
        )}
      </header>

      {/* 2. Responsive Web Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>

      {/* 3. Modern Web Footer (Extra bottom padding on mobile for bottom navbar) */}
      <footer className="bg-[#0c0d11] border-t border-white/5 mt-auto pt-10 pb-24 md:pb-8 text-gray-400 text-xs font-cairo">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/5">
            {/* Col 1: Brand */}
            <div className="space-y-3">
              <div className="flex items-center space-x-2 space-x-reverse">
                <img src="/logo.jpg" alt="Eat it" className="h-9 w-auto rounded-lg" />
                <span className="text-base font-black text-white">Eat it™</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                أشهى برجر مشوي ودجاج مقرمش طازج يومياً بتتبيلة خاصة ومكونات عالية الجودة.
              </p>
            </div>

            {/* Col 2: Quick Links */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-black text-white">روابط سريعة</h4>
              <ul className="space-y-1.5 text-xs">
                <li><Link to="/menu" className="hover:text-primary-500 transition-colors">قائمة الطعام</Link></li>
                <li><Link to="/menu/cart" className="hover:text-primary-500 transition-colors">سلة الطلبات</Link></li>
                <li><Link to="/admin/login" className="hover:text-primary-500 transition-colors">بوابة الإدارة والكاشير</Link></li>
              </ul>
            </div>

            {/* Col 3: Contact info */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-black text-white">التواصل وساعات العمل</h4>
              <p className="text-xs text-gray-400">يومياً من 12:00 ظهراً حتى 2:00 صباحاً</p>
              <p className="text-xs text-gray-400">هاتف الطلبات: 920000000</p>
              <p className="text-xs text-gray-400">الدفع نقداً أو شبكة عند الاستلام</p>
            </div>

            {/* Col 4: Note */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-black text-white">الطلب المباشر</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                اطلب وجبتك مباشرة وسيتم تحضيرها فورياً في المطبخ لتستلمها ساخنة وطازجة.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500">
            <span>© {new Date().getFullYear()} Eat it™. جميع الحقوق محفوظة.</span>
            <span className="mt-2 sm:mt-0 font-medium">طعم لا يُقاوم في كل لقمة 🔥</span>
          </div>
        </div>
      </footer>

      {/* 4. Sticky Mobile Bottom Navigation Bar (< md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0f1115]/95 backdrop-blur-xl border-t border-white/10 px-4 py-2 flex items-center justify-around">
        <Link
          to="/menu"
          onClick={() => setMobileMenuOpen(false)}
          className={`flex flex-col items-center py-1 transition-colors ${
            isHome ? 'text-primary-500 font-black' : 'text-gray-400 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">الرئيسية</span>
        </Link>

        <a
          href="#menu-categories-section"
          onClick={handleCategoriesClick}
          className={`flex flex-col items-center py-1 transition-colors ${
            isCategory ? 'text-primary-500 font-black' : 'text-gray-400 hover:text-white'
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">التصنيفات</span>
        </a>

        <Link
          to="/menu/cart"
          onClick={() => setMobileMenuOpen(false)}
          className={`relative flex flex-col items-center py-1 transition-colors ${
            isCart ? 'text-primary-500 font-black' : 'text-gray-400 hover:text-white'
          }`}
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {totalQuantity > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-primary-500 text-white text-[9px] font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                {totalQuantity}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-1 font-bold">السلة</span>
        </Link>

        <Link
          to="/admin/login"
          onClick={() => setMobileMenuOpen(false)}
          className="flex flex-col items-center py-1 text-gray-400 hover:text-white transition-colors"
        >
          <LogIn className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">الموظفين</span>
        </Link>
      </nav>
    </div>
  );
}
