import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Check,
  Home,
  ChefHat,
  AlertCircle,
  CheckCircle2,
  ConciergeBell,
  XCircle,
} from 'lucide-react';
import { ordersService } from '../../services/orders.service';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ORDER_STEPS = [
  { key: 'received', label: 'تم الاستلام', Icon: CheckCircle2 },
  { key: 'preparing', label: 'قيد التحضير', Icon: ChefHat },
  { key: 'ready', label: 'جاهز', Icon: ConciergeBell },
];

function getOrderStage(status) {
  switch (status) {
    case 'cancelled':
      return {
        stepIndex: -1,
        headline: 'تم إلغاء الطلب',
        subtitle: 'نعتذر، تم إلغاء هذا الطلب. يرجى مراجعة الكاشير لمزيد من التفاصيل.',
        badgeText: 'ملغي',
      };
    case 'ready':
    case 'completed':
      return {
        stepIndex: 2,
        headline: 'طلبك جاهز!',
        subtitle: 'بالهناء والعافية! وجبتك جاهزة الآن وسيتم تقديمها لطاولتك',
        badgeText: 'جاهز',
      };
    case 'confirmed':
    case 'preparing':
      return {
        stepIndex: 1,
        headline: 'طلبك قيد التحضير!',
        subtitle: 'تم قبول طلبك ويعمل فريق المطبخ على تجهيز وجبتك الآن',
        badgeText: 'قيد التحضير',
      };
    case 'pending':
    default:
      return {
        stepIndex: 0,
        headline: 'تم إرسال طلبك بنجاح!',
        subtitle: 'تم استلام طلبك بنجاح وبانتظار القبول من الكاشير',
        badgeText: 'تم الاستلام',
      };
  }
}

export default function OrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchOrder(showLoader = false) {
      if (!id) {
        if (isMounted) {
          setNotFound(true);
          setLoading(false);
        }
        return;
      }

      try {
        if (showLoader && isMounted) setLoading(true);
        const data = await ordersService.getOrderById(id);
        if (!isMounted) return;
        if (data) {
          setOrder(data);
          setNotFound(false);
        } else {
          setNotFound(true);
        }
      } catch (e) {
        console.error('Error fetching order:', e);
        if (isMounted && showLoader) setNotFound(true);
      } finally {
        if (isMounted && showLoader) setLoading(false);
      }
    }

    fetchOrder(true);

    // Realtime listener for this specific order
    const unsub = id
      ? ordersService.subscribeToOrderById(id, (updated) => {
          if (updated && isMounted) {
            setOrder((prev) => (prev ? { ...prev, ...updated } : updated));
          }
        })
      : null;

    // Gentle polling fallback every 5 seconds in case network drops Realtime WebSocket
    const pollInterval = setInterval(() => {
      fetchOrder(false);
    }, 5000);

    return () => {
      isMounted = false;
      if (unsub) unsub();
      clearInterval(pollInterval);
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
  const stage = getOrderStage(order.status);
  const isCancelled = stage.stepIndex === -1;
  const isPreparing = stage.stepIndex === 1;
  const isReady = stage.stepIndex === 2;

  const progressWidth =
    stage.stepIndex <= 0 ? '0%' : stage.stepIndex === 1 ? '50%' : '100%';

  return (
    <div className="max-w-2xl mx-auto py-8 sm:py-14 px-4 select-none relative overflow-hidden font-cairo">
      {/* Background ambient lighting */}
      <div
        className={`absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          isCancelled
            ? 'bg-rose-500/10'
            : isPreparing
            ? 'bg-primary-500/15'
            : 'bg-emerald-500/10'
        }`}
      />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Order Card */}
      <div className="bg-[#14161b] rounded-3xl border border-white/5 p-6 sm:p-10 text-center shadow-2xl flex flex-col items-center justify-center space-y-6 relative z-10 animate-fade-in-up">
        {/* Top Dynamic Status Icon */}
        <div className="relative flex items-center justify-center">
          {!isCancelled && (
            <>
              <div
                className={`absolute w-28 h-28 rounded-full border animate-ping opacity-30 ${
                  isPreparing ? 'border-primary-500/30' : 'border-emerald-500/30'
                }`}
              />
              <div
                className={`absolute w-36 h-36 rounded-full border border-dashed animate-spin-slow ${
                  isPreparing ? 'border-primary-500/20' : 'border-emerald-500/20'
                }`}
              />
            </>
          )}

          <div
            className={`w-20 h-20 rounded-full text-white flex items-center justify-center transform hover:scale-105 transition-all ${
              isCancelled
                ? 'bg-rose-500 shadow-[0_0_40px_rgba(244,63,94,0.45)]'
                : isPreparing
                ? 'bg-primary-500 shadow-[0_0_40px_rgba(255,90,0,0.5)]'
                : 'bg-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.5)]'
            }`}
          >
            {isCancelled ? (
              <XCircle className="w-10 h-10 stroke-[2.5]" />
            ) : isPreparing ? (
              <ChefHat className="w-10 h-10 stroke-[2.5]" />
            ) : isReady ? (
              <ConciergeBell className="w-10 h-10 stroke-[2.5]" />
            ) : (
              <Check className="w-10 h-10 stroke-[3.5]" />
            )}
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {stage.headline}
          </h1>
          <span className="text-xs sm:text-sm text-gray-400 font-bold block">
            رقم الطلب الخاص بك
          </span>
        </div>

        {/* Giant Orange Badge with Order Number */}
        <div className="bg-[#181a20] border-2 border-primary-500/80 text-primary-500 px-8 py-3 rounded-2xl shadow-xl shadow-primary-500/20 transform hover:scale-105 transition-all">
          <span className="text-3xl sm:text-5xl font-black tracking-wider">
            {displayOrderNumber}
          </span>
        </div>

        {/* Live 3-Step Order Status Tracker */}
        {isCancelled ? (
          <div className="w-full bg-rose-500/10 border border-rose-500/25 rounded-2xl p-4 text-rose-400 text-xs sm:text-sm font-bold">
            تم إلغاء هذا الطلب من قبل الكاشير
          </div>
        ) : (
          <div className="w-full bg-[#181a20] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black text-gray-300">حالة الطلب الحالية</span>
              <span
                className={`inline-flex items-center space-x-1.5 space-x-reverse px-2.5 py-0.5 rounded-full text-[11px] font-black border ${
                  isReady
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : isPreparing
                    ? 'bg-primary-500/15 text-primary-400 border-primary-500/30'
                    : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    isReady
                      ? 'bg-emerald-400'
                      : isPreparing
                      ? 'bg-primary-400'
                      : 'bg-amber-400'
                  }`}
                />
                <span>{stage.badgeText}</span>
              </span>
            </div>

            {/* Progress Stepper (RTL: Step 0 right -> Step 2 left) */}
            <div className="relative pt-1 pb-1">
              {/* Connecting Track */}
              <div className="absolute top-6 right-[16%] left-[16%] h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-emerald-500 via-primary-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: progressWidth }}
                />
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-2">
                {ORDER_STEPS.map((step, idx) => {
                  const Icon = step.Icon;
                  const isCompleted = stage.stepIndex > idx || (isReady && idx === 2);
                  const isActive = stage.stepIndex === idx;

                  return (
                    <div key={step.key} className="flex flex-col items-center space-y-2">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                          isCompleted
                            ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/30'
                            : isActive
                            ? 'bg-primary-500 border-primary-400 text-white shadow-lg shadow-primary-500/40 scale-110'
                            : 'bg-[#12141a] border-white/10 text-gray-500'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-xs font-black transition-colors ${
                          isCompleted
                            ? 'text-emerald-400'
                            : isActive
                            ? 'text-white'
                            : 'text-gray-500'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Subtitle & Kitchen info */}
        <div className="space-y-1">
          <p className="text-sm font-bold text-gray-300">
            طاولة رقم ({order.table_number}) • {stage.subtitle}
          </p>
          <p className="text-xs text-gray-500">
            يتم تحديث حالة طلبك تلقائياً دون الحاجة لتحديث الصفحة
          </p>
        </div>

        {/* Bottom Button */}
        <div className="pt-2 w-full max-w-xs">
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
