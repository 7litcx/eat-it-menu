import React, { useState } from 'react';
import { Outlet, Navigate, useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { 
  Home, Utensils, Bell, BarChart2, LayoutGrid, 
  Users, Layers, ExternalLink, LogOut, Menu, X 
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/admin', label: 'الرئيسية', icon: Home, exact: true },
  { path: '/admin/orders', label: 'متابعة الطلبات', icon: Bell },
  { path: '/admin/products', label: 'إدارة المنيو', icon: Utensils, adminOnly: true },
  { path: '/admin/categories', label: 'تصنيفات المنيو', icon: Layers, adminOnly: true },
  { path: '/admin/options', label: 'الإضافات والخيارات', icon: LayoutGrid, adminOnly: true },
  { path: '/admin/reports', label: 'التقارير والمبيعات', icon: BarChart2, adminOnly: true },
  { path: '/admin/staff', label: 'طاقم العمل', icon: Users, adminOnly: true },
];

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, loading, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#090a0d] text-white font-cairo">
        <LoadingSpinner text="جاري التحقق من صلاحيات الدخول..." size="lg" />
      </div>
    );
  }

  // If user is not logged in, redirect to login page (unless demo dev bypass)
  const isDemoDev = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('placeholder');
  if (!user && !isDemoDev) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      // ignore
    }
    navigate('/admin/login');
  };

  const userName = profile?.full_name || profile?.name || 'مدير النظام';
  const isCashierUser = profile?.role === 'cashier';
  const userRole = isCashierUser ? 'كاشير' : 'مدير النظام';
  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || !isCashierUser);

  return (
    <div className="min-h-screen bg-[#090a0d] text-white flex flex-col lg:flex-row font-cairo selection:bg-primary-500 selection:text-white">
      {/* 1. Desktop Sidebar (RTL on the Right) */}
      <aside className="hidden lg:flex w-64 bg-[#0f1115] border-l border-white/5 flex-col justify-between shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="p-5 space-y-6">
          {/* Logo */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <Link to="/admin" className="flex items-center space-x-2 space-x-reverse">
              <img
                src="/logo.jpg"
                alt="Eat it"
                className="h-10 w-auto object-contain rounded-xl"
              />
            </Link>
            <span className="text-[10px] font-black uppercase tracking-wider bg-primary-500/10 text-primary-500 px-2.5 py-0.5 rounded-full border border-primary-500/20">
              لوحة الإدارة
            </span>
          </div>

          {/* User Profile Badge */}
          <div className="bg-[#14161b] border border-white/5 rounded-2xl p-3 flex items-center space-x-3 space-x-reverse">
            <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-500 font-black">
              {userName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-black text-white block truncate">{userName}</span>
              <span className="text-[10px] font-bold text-gray-400 block">{userRole}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact 
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-3 space-x-reverse px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                    isActive
                      ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/5 space-y-2">
          {/* Quick link to customer menu */}
          <Link
            to="/menu"
            target="_blank"
            className="flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-[#14161b] hover:bg-[#1a1d24] border border-white/5 transition-colors"
          >
            <span>عرض منيو العميل</span>
            <ExternalLink className="w-3.5 h-3.5 text-primary-500" />
          </Link>

          {/* Logout button */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <span>تسجيل الخروج</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* 2. Main Container (Responsive on Mobile and Desktop) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header (Mobile & Desktop) */}
        <header className="sticky top-0 z-30 bg-[#0f1115]/95 backdrop-blur-md border-b border-white/5 px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-[#14161b] text-gray-300 hover:text-white border border-white/5"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Live Indicator */}
            <div className="flex items-center space-x-2 space-x-reverse">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-gray-300 hidden sm:inline">
                نظام الطلبات الفوري متصل (Realtime)
              </span>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center space-x-3 space-x-reverse">
            <Link
              to="/menu"
              target="_blank"
              className="flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-primary-500 bg-primary-500/10 hover:bg-primary-500/20 px-3 py-1.5 rounded-xl border border-primary-500/20 transition-colors"
            >
              <span>منيو العميل</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <img
              src="/logo.jpg"
              alt="Eat it"
              className="h-8 w-auto object-contain rounded-lg lg:hidden"
            />
          </div>
        </header>

        {/* Mobile Slide-down Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0f1115] border-b border-white/10 p-4 space-y-2 animate-slide-down">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact 
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-bold ${
                    isActive
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleSignOut();
              }}
              className="w-full flex items-center space-x-3 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        )}

        {/* Page Content: Expands gracefully to full responsive width */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-24 lg:pb-8">
          <Outlet />
        </main>

        {/* Bottom Navigation Bar for Mobile (< lg) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0f1115]/95 backdrop-blur-xl border-t border-white/5 px-4 py-2 flex items-center justify-around">
          <Link
            to="/admin"
            className={`flex flex-col items-center py-1 ${
              location.pathname === '/admin' ? 'text-primary-500 font-black' : 'text-gray-400'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-bold">الرئيسية</span>
          </Link>

          {!isCashierUser && (
            <Link
              to="/admin/products"
              className={`flex flex-col items-center py-1 ${
                location.pathname.startsWith('/admin/products') || location.pathname.startsWith('/admin/categories')
                  ? 'text-primary-500 font-black'
                  : 'text-gray-400'
              }`}
            >
              <Utensils className="w-5 h-5" />
              <span className="text-[10px] mt-1 font-bold">المنيو</span>
            </Link>
          )}

          <Link
            to="/admin/orders"
            className={`flex flex-col items-center py-1 ${
              location.pathname === '/admin/orders' ? 'text-primary-500 font-black' : 'text-gray-400'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="text-[10px] mt-1 font-bold">الطلبات</span>
          </Link>

          {!isCashierUser && (
            <>
              <Link
                to="/admin/reports"
                className={`flex flex-col items-center py-1 ${
                  location.pathname === '/admin/reports' ? 'text-primary-500 font-black' : 'text-gray-400'
                }`}
              >
                <BarChart2 className="w-5 h-5" />
                <span className="text-[10px] mt-1 font-bold">التقارير</span>
              </Link>

              <Link
                to="/admin/staff"
                className={`flex flex-col items-center py-1 ${
                  location.pathname === '/admin/staff'
                    ? 'text-primary-500 font-black'
                    : 'text-gray-400'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="text-[10px] mt-1 font-bold">الموظفون</span>
              </Link>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}
