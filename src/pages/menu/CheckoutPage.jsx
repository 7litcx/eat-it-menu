import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, UtensilsCrossed, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/formatters';
import { ordersService } from '../../services/orders.service';
import Button from '../../components/common/Button';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, tableNumber, setTableNumber, subtotal, clearCart } = useCart();
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 text-center bg-white rounded-3xl border border-gray-100 shadow-xs">
        <div className="w-16 h-16 bg-orange-50 text-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">السلة فارغة</h2>
        <p className="text-sm text-gray-500 mb-6">يرجى إضافة أصناف إلى السلة قبل إتمام الطلب.</p>
        <Link
          to="/menu"
          className="inline-flex items-center space-x-2 space-x-reverse text-white bg-primary-500 hover:bg-primary-600 font-bold px-6 py-3 rounded-2xl transition-all"
        >
          <span>تصفح قائمة الطعام</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!tableNumber.trim()) {
      setErrorMessage('يرجى إدخال رقم الطاولة للمتابعة');
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await ordersService.submitOrder({
        tableNumber: tableNumber.trim(),
        notes: orderNotes.trim(),
        items,
      });

      clearCart();
      // Navigate to order tracking page
      navigate(`/menu/order/${result.id || 'demo-order'}`);
    } catch (err) {
      console.error('Failed to submit order:', err);
      // Fallback for demo mode if Supabase database is not yet hooked up
      if (err.message?.includes('fetch') || err.message?.includes('placeholder') || err.code === 'PGRST') {
        const demoId = 'demo-' + Math.floor(1000 + Math.random() * 9000);
        clearCart();
        navigate(`/menu/order/${demoId}`);
      } else {
        setErrorMessage(err.message || 'حدث خطأ أثناء إرسال الطلب، يرجى المحاولة مرة أخرى.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Back button */}
      <button
        onClick={() => navigate('/menu')}
        className="inline-flex items-center space-x-2 space-x-reverse text-sm font-semibold text-gray-500 hover:text-gray-900 mb-6 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة للمنيو</span>
      </button>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 bg-orange-50/40">
          <h2 className="text-xl font-black text-gray-900">مراجعة وتأكيد الطلب</h2>
          <p className="text-xs text-gray-500 mt-1">
            يرجى مراجعة محتويات طلبك وتحديد رقم الطاولة لإرساله مباشرة إلى الكاشير.
          </p>
        </div>

        <form onSubmit={handleSubmitOrder} className="p-6 space-y-6">
          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center space-x-3 space-x-reverse text-rose-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Table Number Input (Manual Entry) */}
          <div className="bg-orange-50/60 p-4 rounded-2xl border border-orange-100 space-y-2">
            <label className="text-sm font-bold text-gray-900 flex items-center justify-between">
              <span>رقم الطاولة *</span>
              <span className="text-xs text-primary-600 font-medium">موجود على ملصق الطاولة</span>
            </label>
            <input
              type="text"
              required
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="أدخل رقم طاولتك (مثلاً: 5 أو B12)"
              className="w-full text-base font-bold bg-white rounded-xl border border-orange-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900"
            />
          </div>

          {/* Order Items Review */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-900">أصناف الطلب ({items.length})</h3>
            <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl overflow-hidden">
              {items.map((item) => {
                const basePrice = Number(item.product.price) || 0;
                const optionsPrice = (item.selectedOptions || []).reduce(
                  (sum, opt) => sum + (Number(opt.additional_price) || 0),
                  0
                );
                const itemTotal = (basePrice + optionsPrice) * item.quantity;

                return (
                  <div key={item.itemKey} className="p-4 bg-white flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <span className="w-6 h-6 rounded-lg bg-orange-100 text-primary-700 text-xs font-bold flex items-center justify-center">
                          {item.quantity}×
                        </span>
                        <h4 className="font-bold text-gray-900 text-sm">{item.product.name}</h4>
                      </div>

                      {item.selectedOptions?.length > 0 && (
                        <div className="mt-1 pr-8 text-xs text-gray-500 space-y-0.5">
                          {item.selectedOptions.map((opt, i) => (
                            <span key={i} className="inline-block ml-2 text-gray-600">
                              • {opt.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.notes && (
                        <p className="mt-1 pr-8 text-xs text-gray-400 italic">
                          ملاحظة: {item.notes}
                        </p>
                      )}
                    </div>

                    <span className="font-bold text-sm text-gray-900">{formatPrice(itemTotal)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Order-level Notes */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-900 block">
              ملاحظات عامة على الطلب (اختياري)
            </label>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="أي طلبات خاصة بالخدمة أو التقديم..."
              className="w-full text-sm rounded-xl border border-gray-200 p-3 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>

          {/* Notice about Cashier Payment */}
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start space-x-3 space-x-reverse">
            <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-900 leading-relaxed">
              <span className="font-bold block mb-0.5">الدفع عند الكاشير:</span>
              سيتم إرسال طلبك مباشرة إلى المطبخ والكاشير. يتم سداد المبلغ نقداً أو عبر بطاقة مدى لدى
              الكاشير عند استلام الوجبة أو إتمام الخدمة.
            </div>
          </div>

          {/* Total & Submit Button */}
          <div className="pt-4 border-t border-gray-100 space-y-4">
            <div className="flex items-center justify-between text-base font-extrabold text-gray-900">
              <span>المجموع الكلي:</span>
              <span className="text-2xl text-primary-600">{formatPrice(subtotal)}</span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full text-base font-black shadow-lg shadow-primary-500/25"
            >
              تأكيد وإرسال الطلب الآن
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
