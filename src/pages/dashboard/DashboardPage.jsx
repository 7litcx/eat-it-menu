import React, { useState, useEffect } from 'react';
import { ShoppingCart, DollarSign, Bell, CheckCircle2, ChevronLeft, User, ExternalLink, Inbox } from 'lucide-react';
import { ordersService } from '../../services/orders.service';
import { useAuth } from '../../contexts/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLiveOrders() {
      try {
        setLoading(true);
        const live = await ordersService.getOrders({ limit: 10 });
        const activeOnly = (live || []).filter((o) => o.status !== 'cancelled');
        setOrders(activeOnly);
      } catch (e) {
        console.warn('Failed to load dashboard orders:', e);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }
    loadLiveOrders();

    const unsub = ordersService.subscribeToOrders(
      (newOrd) => {
        if (newOrd.status !== 'cancelled') {
          setOrders((prev) => [newOrd, ...prev.filter((o) => o.id !== newOrd.id)]);
        }
      },
      (upd) => {
        setOrders((prev) =>
          prev
            .map((o) => (o.id === upd.id ? { ...o, ...upd } : o))
            .filter((o) => o.status !== 'cancelled')
        );
      }
    );

    return () => {
      if (unsub) unsub();
    };
  }, []);

  const userName = profile?.full_name || profile?.name || 'مدير النظام';
  const userRole = profile?.role === 'cashier' ? 'كاشير' : 'مدير';

  // Compute stats strictly from real orders
  const totalSalesCalc = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const totalOrdersCalc = orders.length;
  const newOrdersCalc = orders.filter((o) => o.status === 'pending').length;
  const completedCalc = orders.filter((o) => o.status === 'completed' || o.status === 'ready').length;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 animate-fade-in font-cairo">
      {/* 1. Top Header Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div className="flex items-center space-x-3 space-x-reverse">
          <div className="w-12 h-12 rounded-2xl bg-[#14161b] border border-white/10 flex items-center justify-center text-primary-500 shadow-md">
            <User className="w-6 h-6 text-gray-300" />
          </div>
          <div>
            <span className="text-xs text-gray-400 block font-medium">أهلاً بك</span>
            <div className="flex items-center space-x-2 space-x-reverse">
              <h2 className="text-base sm:text-lg font-black text-white">{userName}</h2>
              <span className="text-[10px] font-bold bg-[#1e222b] text-gray-400 px-2.5 py-0.5 rounded-full border border-white/5">
                {userRole}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3 space-x-reverse">
          <Link
            to="/menu"
            target="_blank"
            className="hidden sm:inline-flex items-center space-x-1.5 space-x-reverse text-xs font-bold text-primary-500 bg-primary-500/10 hover:bg-primary-500/20 px-3 py-1.5 rounded-xl border border-primary-500/20 transition-colors"
          >
            <span>منيو العميل</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <Link to="/menu" title="مشاهدة منيو العميل">
            <img
              src="/logo.jpg"
              alt="Eat it"
              className="h-10 w-auto object-contain rounded-xl"
            />
          </Link>
        </div>
      </div>

      {/* 2. Responsive Stats Grid: Calculated strictly from real orders */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Sales */}
        <div className="bg-[#14161b] border border-white/5 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
              المبيعات
            </span>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {totalSalesCalc > 0 ? `${totalSalesCalc.toLocaleString()} ريال` : '0 ريال'}
            </div>
            <span className="text-xs font-bold text-gray-400 mt-0.5 block">
              إجمالي المبيعات
            </span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-[#14161b] border border-white/5 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md">
              الطلبات
            </span>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {totalOrdersCalc}
            </div>
            <span className="text-xs font-bold text-gray-400 mt-0.5 block">
              إجمالي الطلبات
            </span>
          </div>
        </div>

        {/* New Orders */}
        <div className="bg-[#14161b] border border-white/5 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-500 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            {newOrdersCalc > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-primary-500 animate-ping" />
            )}
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-primary-500 tracking-tight">
              {newOrdersCalc}
            </div>
            <span className="text-xs font-bold text-gray-400 mt-0.5 block">
              طلبات جديدة (انتظار)
            </span>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-[#14161b] border border-white/5 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {completedCalc}
            </div>
            <span className="text-xs font-bold text-gray-400 mt-0.5 block">
              طلبات مكتملة
            </span>
          </div>
        </div>
      </div>

      {/* 3. Recent Orders Section (Only real orders or empty state) */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 space-x-reverse">
            <span className="w-2 h-2 rounded-full bg-primary-500" />
            <h3 className="text-base font-black text-white">الطلبات الحديثة</h3>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-primary-500 hover:text-primary-400 transition-colors"
          >
            عرض الكل والتحكم بالطلبات ←
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-[#14161b] rounded-3xl border border-white/5 p-12 text-center space-y-3">
            <div className="w-14 h-14 bg-[#1a1d24] rounded-2xl flex items-center justify-center mx-auto text-gray-500 border border-white/5">
              <Inbox className="w-7 h-7 text-primary-500" />
            </div>
            <h4 className="text-sm font-black text-white">لا توجد طلبات مسجلة حالياً</h4>
            <p className="text-xs text-gray-400">ستظهر الطلبات الجديدة هنا فور إرسالها من العملاء عبر المنيو.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                onClick={() => navigate('/admin/orders')}
                className="group cursor-pointer bg-[#14161b] hover:bg-[#191c22] border border-white/5 hover:border-primary-500/30 rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 active:scale-98 shadow-md space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <span className="text-sm font-black text-white">
                      #{ord.order_number}
                    </span>
                    {ord.table_number && (
                      <span className="text-[11px] font-black px-2 py-0.5 rounded-lg bg-primary-500/15 text-primary-400 border border-primary-500/30">
                        طاولة {ord.table_number}
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] font-black px-2.5 py-1 rounded-full border ${
                    ord.status === 'completed'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : ord.status === 'confirmed' || ord.status === 'preparing' || ord.status === 'ready'
                      ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                      : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                  }`}>
                    {ord.status === 'completed'
                      ? 'تم تسليم الطلب'
                      : ord.status === 'confirmed' || ord.status === 'preparing' || ord.status === 'ready'
                      ? 'تم قبول الطلب'
                      : 'طلب جديد'}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-400 font-bold border-t border-white/5 pt-2">
                  <span>{new Date(ord.created_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="text-white font-black">{Math.round(ord.total)} ريال</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
