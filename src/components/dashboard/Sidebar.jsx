import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  Tags,
  SlidersHorizontal,
  BarChart3,
  Settings,
  Users,
  LogOut,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { profile, isAdmin, logout } = useAuth();

  const navItems = [
    { name: 'الرئيسية', path: '/admin', icon: LayoutDashboard, exact: true },
    { name: 'إدارة الطلبات', path: '/admin/orders', icon: ClipboardList },
    // Admin only pages
    ...(isAdmin
      ? [
          { name: 'الأصناف', path: '/admin/products', icon: UtensilsCrossed },
          { name: 'التصنيفات', path: '/admin/categories', icon: Tags },
          { name: 'مجموعات الإضافات', path: '/admin/options', icon: SlidersHorizontal },
          { name: 'التقارير والإحصائيات', path: '/admin/reports', icon: BarChart3 },
          { name: 'إعدادات المطعم', path: '/admin/settings', icon: Settings },
          { name: 'إدارة الموظفين', path: '/admin/staff', icon: Users },
        ]
      : []),
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 right-0 z-40 h-screen w-64 bg-slate-900 text-white flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Logo / Brand header */}
        <div className="h-18 flex items-center px-6 border-b border-slate-800 space-x-3 space-x-reverse">
          <div className="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold shadow-md shadow-orange-500/20">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-base block leading-tight">لوحة التحكم</span>
            <span className="text-[11px] text-slate-400">
              {isAdmin ? 'صلاحيات المدير' : 'صلاحيات الكاشير'}
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 space-x-reverse px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="flex items-center space-x-3 space-x-reverse px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-orange-400">
              {profile?.full_name ? profile.full_name[0] : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-slate-200 block truncate">
                {profile?.full_name || 'موظف النظام'}
              </span>
              <span className="text-[11px] text-slate-500 block">
                {profile?.role === 'admin' ? 'مدير عام' : 'كاشير'}
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center space-x-2 space-x-reverse px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
}
