import React, { useState, useEffect } from 'react';
import { ShoppingCart, DollarSign, Clock, CheckCircle2, TrendingUp, Plus } from 'lucide-react';
import StatsCard from '../../components/dashboard/StatsCard';
import OrderCard from '../../components/dashboard/OrderCard';
import { ordersService } from '../../services/orders.service';
import { formatPrice } from '../../utils/formatters';
import { Link } from 'react-router-dom';

// Demo orders for initial dashboard rendering if DB is empty
const DEMO_ORDERS = [
  {
    id: 'ord-1',
    order_number: 104,
    table_number: '4',
    status: 'pending',
    payment_status: 'unpaid',
    subtotal: 74.0,
    total: 74.0,
    created_at: new Date(Date.now() - 5 * 60000).toISOString(),
    notes: 'بدون شطة لو سمحت',
    order_items: [
      { id: 'item-1', product_name: 'كلاسيك سماش برجر', quantity: 2, item_total: 64.0 },
      { id: 'item-2', product_name: 'موهيتو ليمون ونعناع', quantity: 1, item_total: 10.0 },
    ],
  },
  {
    id: 'ord-2',
    order_number: 103,
    table_number: '7',
    status: 'preparing',
    payment_status: 'paid',
    subtotal: 42.0,
    total: 42.0,
    created_at: new Date(Date.now() - 15 * 60000).toISOString(),
    order_items: [
      { id: 'item-3', product_name: 'بيتزا مارجريتا نابوليتان', quantity: 1, item_total: 42.0 },
    ],
  },
];

export default function DashboardPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const liveOrders = await ordersService.getOrders({ limit: 10 });
        if (liveOrders?.length > 0) {
          setOrders(liveOrders);
        } else {
          setOrders(DEMO_ORDERS);
        }
      } catch (e) {
        setOrders(DEMO_ORDERS);
      } finally {
        setLoading(false);
      }
    }
    load();

    // Subscribe to realtime updates
    const unsubscribe = ordersService.subscribeToOrders(
      (newOrder) => {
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
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await ordersService.updateOrderStatus(orderId, newStatus);
    } catch {
      // Local fallback for demo
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }
  };

  const handleUpdatePayment = async (orderId, newPaymentStatus) => {
    try {
      await ordersService.updatePaymentStatus(orderId, newPaymentStatus);
    } catch {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, payment_status: newPaymentStatus } : o))
      );
    }
  };

  // Quick stats calculation
  const totalSales = orders
    .filter((o) => o.payment_status === 'paid')
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;
  const preparingOrders = orders.filter((o) => o.status === 'preparing').length;

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Links */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">نظرة عامة على النشاط</h2>
          <p className="text-xs text-gray-500 mt-1">
            متابعة إحصائيات المبيعات وحركة الطلبات الحية داخل الصالة.
          </p>
        </div>

        <Link
          to="/admin/orders"
          className="inline-flex items-center space-x-2 space-x-reverse bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-primary-500/20"
        >
          <span>لوحة الطلبات المباشرة</span>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
            {orders.length}
          </span>
        </Link>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="طلبات جديدة قيد الانتظار"
          value={pendingOrders}
          icon={Clock}
          color="orange"
        />
        <StatsCard
          title="قيد التحضير في المطبخ"
          value={preparingOrders}
          icon={ShoppingCart}
          color="blue"
        />
        <StatsCard
          title="إجمالي طلبات اليوم"
          value={orders.length}
          icon={TrendingUp}
          color="purple"
        />
        <StatsCard
          title="المبيعات المسددة اليوم"
          value={formatPrice(totalSales)}
          icon={DollarSign}
          color="emerald"
        />
      </div>

      {/* Recent Orders Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">الطلبات الحديثة في المطعم</h3>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-primary-600 hover:text-primary-700"
          >
            عرض جميع الطلبات ←
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {orders.slice(0, 6).map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onUpdateStatus={handleUpdateStatus}
              onUpdatePayment={handleUpdatePayment}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
