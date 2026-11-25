import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';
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
      <div className="max-w-md mx-auto my-16 p-8 text-center bg-[#15171c] rounded-3xl border border-white/5 shadow-2xl animate-fade-in-up">
        <div className="w-16 h-16 bg-[#1f2229] text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-white mb-2">السلة فارغة</h2>
        <p className="text-xs text-gray-400 mb-6">يرجى إضافة أصناف إلى السلة قبل إتمام الطلب.</p>
        <Link
          to="/menu"
          className="inline-flex items-center space-x-2 space-x-reverse text-white bg-primary-500 hover:bg-primary-600 font-black text-xs px-6 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-primary-500/25"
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
      navigate(`/menu/order/${result.id || 'demo-order'}`);
    } catch (err) {
      console.error('Failed to submit order:', err);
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
    <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in-up">
      {/* Back button */}
      <button
        onClick={() => navigate('/menu')}
        className="inline-flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة للمنيو</span>
      </button>

      <div className="bg-[#15171c] rounded-3xl border border-white/5 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-white/5 bg-[#181a20]">
          <h2 className="text-xl font-black text-white">تأكيد الطلب</h2>
          <p className="text-xs text-gray-400 mt-1">
            حدد رقم طاولتك لمباشرة تحضير الوجبة فورياً في المطبخ.
          </p>
        </div>

        <form onSubmit={handleSubmitOrder} className="p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center space-x-2.5 space-x-reverse text-rose-400 text-xs font-bold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Table Number Input */}
          <div className="bg-[#1a1d24] p-4 rounded-2xl border border-white/5 space-y-2">
            <label className="text-xs font-black text-white flex items-center justify-between">
              <span>رقم الطاولة *</span>
              <span className="text-[11px] text-primary-500 font-bold">موجود على ملصق طاولتك</span>
            </label>
            <input
              type="text"
              required
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="مثلاً: 4 أو A2"
              className="w-full text-base font-black bg-[#121418] text-white rounded-xl border border-white/10 px-4 py-3 focus:outline-none focus:border-primary-500"
            />
          </div>

          {/* Order Items Review */}
          <div className="space-y-3">
            <h3 className="text-xs font-black text-gray-300 uppercase tracking-wider">
              أصناف الطلب ({items.length})
            </h3>
            <div className="divide-y divide-white/5 border border-white/5 rounded-2xl overflow-hidden bg-[#181a20]">
              {items.map((item) => {
                const basePrice = Number(item.product.price) || 0;
                const optionsPrice = (item.selectedOptions || []).reduce(
                  (sum, opt) => sum + (Number(opt.additional_price) || 0),
                  0
                );
                const itemTotal = (basePrice + optionsPrice) * item.quantity;

                return (
                  <div key={item.itemKey} className="p-3.5 flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 space-x-reverse">
                        <span className="w-5 h-5 rounded-md bg-primary-500/20 text-primary-500 text-xs font-black flex items-center justify-center">
                          {item.quantity}×
                        </span>
                        <h4 className="font-black text-white text-xs">{item.product.name}</h4>
                      </div>

                      {item.selectedOptions?.length > 0 && (
                        <div className="mt-1 pr-7 text-[11px] text-gray-400 space-y-0.5">
                          {item.selectedOptions.map((opt, i) => (
                            <span key={i} className="inline-block ml-2 text-gray-400">
                              • {opt.name}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.notes && (
                        <p className="mt-1 pr-7 text-[11px] text-primary-500/80 italic">
                          ملاحظة: {item.notes}
                        </p>
                      )}
                    </div>

                    <span className="font-black text-xs text-white">{formatPrice(itemTotal)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-white block">
              ملاحظات عامة على الطلب (اختياري)
            </label>
            <textarea
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="مثال: زيادة كاتشب، تقديم الوجبة معاً..."
              className="w-full text-xs font-medium text-white rounded-xl border border-white/5 bg-[#181a20] p-3 focus:outline-none focus:border-primary-500 resize-none placeholder:text-gray-500"
            />
          </div>

          {/* Payment Notice */}
          <div className="p-3.5 bg-[#1a1d24] border border-white/5 rounded-2xl flex items-center space-x-3 space-x-reverse">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-xs text-gray-300">
              <span className="font-black text-white ml-1">الدفع عند الكاشير:</span>
              يتم سداد الحساب لدى الكاشير نقداً أو بالبطاقة عند الاستلام.
            </div>
          </div>

          {/* Total & Submit */}
          <div className="pt-4 border-t border-white/5 space-y-4">
            <div className="flex items-center justify-between text-base font-black text-white">
              <span>المجموع الكلي:</span>
              <span className="text-2xl text-primary-500 tracking-tight">{formatPrice(subtotal)}</span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full text-sm font-black shadow-xl shadow-primary-500/25 active:scale-95 transition-all"
            >
              إرسال الطلب الآن
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
