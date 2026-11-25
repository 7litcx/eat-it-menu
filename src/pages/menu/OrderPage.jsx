import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Clock, Utensils, AlertCircle, ArrowRight, BellRing } from 'lucide-react';
import { ordersService } from '../../services/orders.service';
import { formatPrice, formatDate } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STEPS = [
  { key: 'pending', title: 'تم استلام الطلب', desc: 'وصل طلبك إلى الكاشير والمطبخ' },
  { key: 'confirmed', title: 'تم القبول', desc: 'تم قبول طلبك وبدء المعالجة' },
  { key: 'preparing', title: 'قيد التحضير', desc: 'يقوم الشيف بتحضير وجبتك الآن' },
  { key: 'ready', title: 'جاهز للاستلام', desc: 'وجبتك جاهزة، يمكنك استلامها' },
  { key: 'completed', title: 'تم التسليم', desc: 'بالهناء والشفاء، نتمنى لك تجربة ممتعة' },
];

export default function OrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = null;

    async function loadOrder() {
      try {
        setLoading(true);
        const data = await ordersService.getOrderById(id);
        setOrder(data);
      } catch (err) {
        console.warn('Could not load live order from database, using local display state:', err);
        // Fallback for demo display
        setOrder({
          id,
          order_number: 101,
          table_number: '5',
          status: 'pending',
          payment_status: 'unpaid',
          subtotal: 42.0,
          total: 42.0,
          created_at: new Date().toISOString(),
          order_items: [
            {
              id: 'oi-1',
              product_name: 'كلاسيك سماش برجر',
              unit_price: 32.0,
              quantity: 1,
              item_total: 42.0,
              order_item_options: [{ option_name: 'وجبة كاملة (مع بطاطس ومشروب)' }],
            },
          ],
        });
      } finally {
        setLoading(false);
      }
    }

    loadOrder();

    // Subscribe to realtime updates for this order
    unsubscribe = ordersService.subscribeToOrders(
      null,
      (updatedOrder) => {
        if (updatedOrder && updatedOrder.id === id) {
          setOrder((prev) => ({ ...prev, ...updatedOrder }));
        }
      }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-20">
        <LoadingSpinner text="جاري تحديث بيانات الطلب..." />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 text-center bg-white rounded-3xl border border-gray-100">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-gray-900 mb-2">لم يتم العثور على الطلب</h3>
        <p className="text-sm text-gray-500 mb-6">تأكد من صحة الرابط أو قم بالعودة للمنيو.</p>
        <Link to="/menu" className="text-primary-600 font-bold text-sm inline-flex items-center space-x-1 space-x-reverse">
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمنيو</span>
        </Link>
      </div>
    );
  }

  // Calculate step progress index
  const currentStepIndex = STEPS.findIndex((s) => s.key === order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle className="w-8 h-8" />
        </div>

        <div>
          <span className="text-xs font-bold text-gray-400 block mb-1">تم إرسال الطلب بنجاح</span>
          <h2 className="text-2xl font-black text-gray-900">
            طلب رقم #{order.order_number || order.id?.slice(0, 6)}
          </h2>
          <div className="flex items-center justify-center space-x-3 space-x-reverse mt-2">
            <span className="text-sm font-bold bg-orange-50 text-primary-700 px-3 py-1 rounded-full border border-orange-100">
              طاولة رقم: {order.table_number}
            </span>
            <Badge status={order.status} />
          </div>
        </div>

        <p className="text-xs text-gray-400">
          تاريخ الطلب: {formatDate(order.created_at)}
        </p>
      </div>

      {/* Visual Order Progress Tracker */}
      {!isCancelled ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs">
          <h3 className="text-sm font-bold text-gray-900 mb-6 flex items-center space-x-2 space-x-reverse">
            <BellRing className="w-4 h-4 text-primary-500" />
            <span>حالة الطلب المباشرة (تحديث تلقائي)</span>
          </h3>

          <div className="relative pr-4 border-r-2 border-gray-100 space-y-8 mr-2">
            {STEPS.map((step, index) => {
              const isPassed = currentStepIndex >= index;
              const isCurrent = currentStepIndex === index;

              return (
                <div key={step.key} className="relative pr-6">
                  {/* Step bullet */}
                  <div
                    className={`absolute -right-[29px] top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isPassed
                        ? 'bg-primary-500 text-white ring-4 ring-orange-100'
                        : 'bg-gray-100 text-gray-400 border border-gray-200'
                    }`}
                  >
                    {isPassed ? '✓' : index + 1}
                  </div>

                  <div>
                    <h4
                      className={`text-sm font-bold ${
                        isCurrent
                          ? 'text-primary-600 font-extrabold'
                          : isPassed
                          ? 'text-gray-900'
                          : 'text-gray-400'
                      }`}
                    >
                      {step.title}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center text-rose-800">
          <h3 className="font-bold text-base">تم إلغاء هذا الطلب</h3>
          <p className="text-xs mt-1">يرجى مراجعة الكاشير في حال وجود أي استفسار.</p>
        </div>
      )}

      {/* Order Summary Details */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-gray-900">تفاصيل الفاتورة</h3>

        <div className="divide-y divide-gray-100">
          {(order.order_items || []).map((item) => (
            <div key={item.id} className="py-3 flex items-start justify-between">
              <div>
                <span className="font-bold text-gray-900 text-sm">
                  {item.quantity}× {item.product_name}
                </span>
                {item.order_item_options && item.order_item_options.length > 0 && (
                  <div className="text-xs text-gray-500 mt-0.5 space-y-0.5">
                    {item.order_item_options.map((opt, i) => (
                      <span key={i} className="block text-gray-400">
                        + {opt.option_name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="font-bold text-sm text-gray-900">
                {formatPrice(item.item_total)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-gray-100 space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>المجموع الفرعي:</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-base font-black text-gray-900">
            <span>الإجمالي:</span>
            <span className="text-primary-600">{formatPrice(order.total)}</span>
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-xs text-gray-500">حالة السداد:</span>
            <Badge status={order.payment_status} />
          </div>
        </div>
      </div>

      <div className="text-center pt-2">
        <Link
          to="/menu"
          className="inline-flex items-center space-x-2 space-x-reverse text-sm font-bold text-primary-600 hover:text-primary-700"
        >
          <span>طلب وجبة أخرى</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
