import React, { useState, useEffect } from 'react';
import { ordersService } from '../../services/orders.service';
import OrderCard from '../../components/dashboard/OrderCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Volume2, VolumeX, RefreshCw, Filter, Inbox } from 'lucide-react';
import { useNotification } from '../../contexts/NotificationContext';

const STATUS_FILTERS = [
  { key: 'all', label: 'جميع الحالات' },
  { key: 'pending', label: 'تم الاستلام' },
  { key: 'confirmed', label: 'قيد التحضير' },
  { key: 'completed', label: 'جاهز' },
];

const STATUS_ARABIC_MAP = {
  pending: 'تم الاستلام',
  confirmed: 'قيد التحضير',
  preparing: 'قيد التحضير',
  ready: 'جاهز',
  completed: 'جاهز',
  cancelled: 'ملغي',
};

function matchesStatusFilter(orderStatus, filterKey) {
  if (filterKey === 'all') return true;
  if (filterKey === 'confirmed') return orderStatus === 'confirmed' || orderStatus === 'preparing';
  if (filterKey === 'completed') return orderStatus === 'completed' || orderStatus === 'ready';
  return orderStatus === filterKey;
}

const PAYMENT_FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'unpaid', label: 'غير مدفوع' },
  { key: 'paid', label: 'مدفوع' },
];

function playOrderChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880.0, now + 0.15);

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
  const { notify } = useNotification();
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
      // Filter out cancelled / test orders so list is clean
      const activeOnly = (data || []).filter((o) => o.status !== 'cancelled');
      setOrders(activeOnly);
    } catch (err) {
      console.warn('Failed to fetch orders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Subscribe to realtime orders
    const unsubscribe = ordersService.subscribeToOrders(
      async (newOrder) => {
        if (newOrder.status !== 'cancelled') {
          if (soundEnabled) playOrderChime();
          notify.info(
            `طلب جديد رقم #${newOrder.order_number} (طاولة ${newOrder.table_number})`,
            'وصل طلب جديد!'
          );
          let fullOrder = newOrder;
          try {
            const fetched = await ordersService.getOrderById(newOrder.id);
            if (fetched) fullOrder = fetched;
          } catch {
            // fallback to payload
          }
          setOrders((prev) => {
            if (!matchesStatusFilter(fullOrder.status, selectedStatus)) return prev;
            if (selectedPayment !== 'all' && fullOrder.payment_status !== selectedPayment) return prev;
            return [fullOrder, ...prev.filter((o) => o.id !== fullOrder.id)];
          });
        }
      },
      (updatedOrder) => {
        setOrders((prev) =>
          prev
            .map((o) => (o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o))
            .filter(
              (o) =>
                o.status !== 'cancelled' &&
                matchesStatusFilter(o.status, selectedStatus) &&
                (selectedPayment === 'all' || o.payment_status === selectedPayment)
            )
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
        prev
          .map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
          .filter(
            (o) =>
              o.status !== 'cancelled' &&
              matchesStatusFilter(o.status, selectedStatus)
          )
      );
      const label = STATUS_ARABIC_MAP[newStatus] || newStatus;
      notify.success(`تم تحديث حالة الطلب إلى "${label}"`);
    } catch (err) {
      console.error('Failed to update order status:', err);
      notify.error('تعذر تحديث حالة الطلب');
    }
  };

  const handleUpdatePayment = async (orderId, newPaymentStatus) => {
    try {
      await ordersService.updatePaymentStatus(orderId, newPaymentStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, payment_status: newPaymentStatus } : o))
      );
      notify.success(newPaymentStatus === 'paid' ? 'تم تسجيل السداد بنجاح' : 'تم تغيير حالة السداد');
    } catch (err) {
      console.error('Failed to update payment status:', err);
      notify.error('تعذر تحديث حالة السداد');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-cairo">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            إدارة ومتابعة الطلبات المباشرة
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            استقبال الطلبات لحظة بلحظة وتحديث حالتها وتسجيل الدفع عند الكاشير.
          </p>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2.5 rounded-xl border text-xs font-bold flex items-center space-x-1.5 space-x-reverse transition-colors ${
              soundEnabled
                ? 'bg-primary-500/15 border-primary-500/30 text-primary-400'
                : 'bg-[#14161b] border-white/10 text-gray-400'
            }`}
            title={soundEnabled ? 'تعطيل التنبيه الصوتي' : 'تفعيل التنبيه الصوتي'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">
              {soundEnabled ? 'التنبيه الصوتي مفعل' : 'التنبيه الصوتي معطل'}
            </span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl border border-white/10 bg-[#14161b] text-gray-300 hover:text-white hover:bg-[#1a1d24] transition-colors"
            title="تحديث القائمة"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Filter Tabs */}
      <div className="bg-[#14161b] rounded-2xl border border-white/5 p-4 space-y-3 shadow-lg">
        <div className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-400">
          <Filter className="w-3.5 h-3.5 text-primary-500" />
          <span>تصفية حسب الحالة:</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              onClick={() => setSelectedStatus(filter.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                selectedStatus === filter.key
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'bg-[#1c1f26] text-gray-300 hover:bg-[#252933] hover:text-white border border-white/5'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 space-x-reverse pt-2.5 border-t border-white/5 text-xs">
          <span className="font-bold text-gray-400">حالة السداد:</span>
          {PAYMENT_FILTERS.map((pFilter) => (
            <button
              key={pFilter.key}
              onClick={() => setSelectedPayment(pFilter.key)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                selectedPayment === pFilter.key
                  ? 'bg-white text-gray-900 font-black'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {pFilter.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Orders Grid (Empty state when no orders) */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner text="جاري تحديث الطلبات..." />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24 bg-[#14161b] rounded-3xl border border-white/5 p-8 space-y-4 max-w-xl mx-auto my-6">
          <div className="w-16 h-16 bg-[#1a1d24] rounded-2xl flex items-center justify-center mx-auto text-gray-400 border border-white/5">
            <Inbox className="w-8 h-8 text-primary-500" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-black text-white">لا توجد طلبات جديدة حالياً</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
              صفحة الطلبات فارغة حالياً. ستظهر الطلبات الجديدة هنا فور قيام العملاء بإرسال طلباتهم من المنيو.
            </p>
          </div>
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
