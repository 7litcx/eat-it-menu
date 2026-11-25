import React, { useState, useEffect } from 'react';
import { ordersService } from '../../services/orders.service';
import OrderCard from '../../components/dashboard/OrderCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Volume2, VolumeX, RefreshCw, Filter } from 'lucide-react';

const STATUS_FILTERS = [
  { key: 'all', label: 'جميع الحالات' },
  { key: 'pending', label: 'جديد (انتظار)' },
  { key: 'confirmed', label: 'مقبول' },
  { key: 'preparing', label: 'قيد التحضير' },
  { key: 'ready', label: 'جاهز' },
  { key: 'completed', label: 'مكتمل' },
  { key: 'cancelled', label: 'ملغي' },
];

const PAYMENT_FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'unpaid', label: 'غير مدفوع' },
  { key: 'paid', label: 'مدفوع' },
];

// Browser Web Audio API Chime for incoming orders
function playOrderChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880.0, now + 0.15); // A5

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.5);
  } catch (err) {
    console.warn('Audio chime error:', err);
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPayment, setSelectedPayment] = useState('all');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersService.getOrders({
        status: selectedStatus,
        paymentStatus: selectedPayment,
      });
      setOrders(data);
    } catch (err) {
      console.warn('Using local orders state');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Subscribe to realtime orders
    const unsubscribe = ordersService.subscribeToOrders(
      (newOrder) => {
        if (soundEnabled) playOrderChime();
        setOrders((prev) => [newOrder, ...prev]);
      },
      (updatedOrder) => {
        setOrders((prev) =>
          prev.map((o) => (o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o))
        );
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [selectedStatus, selectedPayment]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await ordersService.updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdatePayment = async (orderId, newPaymentStatus) => {
    try {
      await ordersService.updatePaymentStatus(orderId, newPaymentStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, payment_status: newPaymentStatus } : o))
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">إدارة ومتابعة الطلبات المباشرة</h2>
          <p className="text-xs text-gray-500 mt-1">
            استقبال الطلبات لحظة بلحظة وتحديث حالتها وتسجيل الدفع عند الكاشير.
          </p>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2.5 rounded-xl border text-xs font-bold flex items-center space-x-1.5 space-x-reverse transition-colors ${
              soundEnabled
                ? 'bg-orange-50 border-orange-200 text-primary-600'
                : 'bg-gray-100 border-gray-200 text-gray-500'
            }`}
            title={soundEnabled ? 'تعطيل التنبيه الصوتي' : 'تفعيل التنبيه الصوتي'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden md:inline">
              {soundEnabled ? 'التنبيه الصوتي مفعل' : 'التنبيه الصوتي معطل'}
            </span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            title="تحديث القائمة"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
        <div className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-500">
          <Filter className="w-3.5 h-3.5" />
          <span>تصفية حسب الحالة:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setSelectedStatus(filter.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedStatus === filter.key
                  ? 'bg-primary-500 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 space-x-reverse pt-2 border-t border-gray-100 text-xs">
          <span className="font-bold text-gray-500">حالة السداد:</span>
          {PAYMENT_FILTERS.map((pFilter) => (
            <button
              key={pFilter.key}
              onClick={() => setSelectedPayment(pFilter.key)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                selectedPayment === pFilter.key
                  ? 'bg-slate-800 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {pFilter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Grid */}
      {loading ? (
        <LoadingSpinner text="جاري تحميل الطلبات..." />
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100">
          <h3 className="text-base font-bold text-gray-900">لا توجد طلبات في هذا التصنيف</h3>
          <p className="text-xs text-gray-500 mt-1">ستظهر الطلبات الجديدة هنا فور إرسالها من العملاء.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onUpdateStatus={handleUpdateStatus}
              onUpdatePayment={handleUpdatePayment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
