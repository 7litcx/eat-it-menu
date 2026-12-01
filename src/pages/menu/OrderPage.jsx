import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Check, Home, Clock, Sparkles, ChefHat, AlertCircle } from 'lucide-react';
import { ordersService } from '../../services/orders.service';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function OrderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function fetchOrder() {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await ordersService.getOrderById(id);
        if (data) {
          setOrder(data);
          setNotFound(false);
        } else {
          setNotFound(true);
        }
      } catch (e) {
        console.error('Error fetching order:', e);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }

    fetchOrder();

    const unsub = ordersService.subscribeToOrders(null, (updated) => {
      if (updated && updated.id === id) {
        setOrder((prev) => (prev ? { ...prev, ...updated } : updated));
      }
    });

    return () => {
      if (unsub) unsub();
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <LoadingSpinner text="جاري استرجاع بيانات الطلب..." />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 text-center bg-[#14161b] rounded-3xl border border-white/5 shadow-2xl font-cairo">
        <div className="w-16 h-16 bg-[#1f2229] text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
          <AlertCircle className="w-8 h-8 text-rose-500" />
        </div>
        <h2 className="text-xl font-black text-white mb-2">الطلب غير موجود</h2>
        <p className="text-xs text-gray-400 mb-6">لم يتم العثور على تفاصيل هذا الطلب، يرجى مراجعة الكاشير أو تقديم طلب جديد.</p>
        <Link
          to="/menu"
          className="inline-flex items-center space-x-2 space-x-reverse text-white bg-primary-500 hover:bg-primary-600 font-black text-xs px-6 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-primary-500/25"
        >
          <Home className="w-4 h-4" />
          <span>العودة إلى قائمة الطعام</span>
        </Link>
      </div>
    );
  }

  const displayOrderNumber = `#${order.order_number}`;

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-16 px-4 select-none relative overflow-hidden font-cairo">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Order Success Card */}
      <div className="bg-[#14161b] rounded-3xl border border-white/5 p-8 sm:p-12 text-center shadow-2xl flex flex-col items-center justify-center space-y-6 z-10 animate-fade-in-up">
        {/* Glowing Green Animated Circle */}
        <div className="relative flex items-center justify-center">
          <div className="absolute w-28 h-28 rounded-full border border-emerald-500/30 animate-ping opacity-30" />
          <div className="absolute w-36 h-36 rounded-full border border-dashed border-emerald-500/20 animate-spin-slow" />
          
          <div className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.5)] transform hover:scale-105 transition-transform">
            <Check className="w-10 h-10 stroke-[3.5]" />
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            تم إرسال طلبك بنجاح!
          </h1>
          <span className="text-xs sm:text-sm text-gray-400 font-bold block">
            رقم الطلب الخاص بك
          </span>
        </div>

        {/* Giant Orange Badge with Order Number */}
        <div className="bg-[#181a20] border-2 border-primary-500/80 text-primary-500 px-8 py-3.5 rounded-2xl shadow-xl shadow-primary-500/20 transform hover:scale-105 transition-all">
          <span className="text-3xl sm:text-5xl font-black tracking-wider">
            {displayOrderNumber}
          </span>
        </div>

        {/* Subtitle & Kitchen info */}
        <div className="space-y-1">
          <p className="text-sm font-bold text-gray-300">
            طاولة رقم ({order.table_number}) • سيتم تجهيز طلبك في المطبخ قريباً
          </p>
          <p className="text-xs text-gray-500">
            يرجى إبراز رقم الطلب عند استلام الوجبة أو الدفع عند الكاشير
          </p>
        </div>

        {/* Bottom Button: العودة إلى القائمة 🏠 */}
        <div className="pt-4 w-full max-w-xs">
          <Link
            to="/menu"
            className="w-full bg-primary-500 hover:bg-primary-600 text-white font-black py-3.5 px-6 rounded-2xl flex items-center justify-center space-x-2 space-x-reverse transition-all active:scale-95 shadow-xl shadow-primary-500/25 text-sm"
          >
            <Home className="w-4 h-4" />
            <span>العودة إلى قائمة الطعام</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
