import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronRight, Send, AlertCircle, ShoppingBag, ShieldCheck, UtensilsCrossed, FileText } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { ordersService } from '../../services/orders.service';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const [tableNumber, setTableNumber] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 text-center bg-[#14161b] rounded-3xl border border-white/5 shadow-2xl animate-fade-in-up font-cairo">
        <div className="w-16 h-16 bg-[#1f2229] text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5">
          <ShoppingBag className="w-8 h-8 text-primary-500" />
        </div>
        <h2 className="text-xl font-black text-white mb-2">السلة فارغة</h2>
        <p className="text-xs text-gray-400 mb-6">يرجى إضافة أصناف إلى السلة قبل إتمام الطلب.</p>
        <Link
          to="/menu"
          className="inline-flex items-center space-x-2 space-x-reverse text-white bg-primary-500 hover:bg-primary-600 font-black text-xs px-6 py-3 rounded-xl transition-all active:scale-95 shadow-lg shadow-primary-500/25"
        >
          <span>تصفح قائمة الطعام</span>
        </Link>
      </div>
    );
  }

  const total = Math.round(subtotal);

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

      if (!result?.id) {
        throw new Error('لم يتم استلام معرف الطلب');
      }

      clearCart();
      navigate(`/menu/order/${result.id}`);
    } catch (err) {
      console.error('Order placement error:', err);
      setErrorMessage('تعذر إرسال الطلب: ' + (err.message || 'يرجى المحاولة مرة أخرى أو مراجعة الكاشير'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in font-cairo">
      {/* Header */}
      <div className="flex items-center space-x-3 space-x-reverse pb-4 border-b border-white/5">
        <button
          onClick={() => navigate('/menu/cart')}
          className="w-9 h-9 rounded-full bg-[#14161b] hover:bg-[#1a1d24] border border-white/5 flex items-center justify-center text-gray-300 hover:text-white transition-all active:scale-95"
          title="رجوع للسلة"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white">تأكيد وإرسال الطلب</h1>
          <p className="text-xs text-gray-400 mt-0.5">مراجعة أصناف الوجبات وإرسال الطلب مباشرة للمطبخ</p>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center space-x-2 space-x-reverse text-rose-400 text-xs font-bold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 2-Column Responsive Web Checkout */}
      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Table Number & Notes (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#14161b] border border-white/5 rounded-3xl p-6 space-y-5 shadow-xl">
            <h3 className="text-base font-black text-white border-b border-white/5 pb-3 flex items-center space-x-2 space-x-reverse">
              <UtensilsCrossed className="w-4 h-4 text-primary-500" />
              <span>بيانات الطلب في الصالة</span>
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-white flex items-center justify-between">
                  <span>رقم الطاولة <span className="text-primary-500">*</span></span>
                  <span className="text-[10px] text-gray-400 font-normal">مكتوب على طاولتك</span>
                </label>
                <input
                  type="text"
                  required
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="مثلاً: 5"
                  className="w-full text-base font-black rounded-xl border border-white/10 bg-[#1a1d24] text-white px-4 py-3 outline-none focus:border-primary-500 transition-colors text-center tracking-wider"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-300 block">الملاحظات (اختياري)</label>
                <textarea
                  rows={3}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="مثلاً: بدون بصل، زيادة صوص، أو أي تفضيلات خاصة..."
                  className="w-full text-xs font-medium rounded-xl border border-white/10 bg-[#1a1d24] text-white p-3 outline-none focus:border-primary-500 transition-colors resize-none leading-relaxed"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#14161b] border border-white/5 rounded-3xl p-5 flex items-center space-x-3 space-x-reverse text-xs text-gray-400">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>سيتم تحضير الطلب فورياً وإيصاله إلى رقم طاولتك، والدفع عند الاستلام.</span>
          </div>
        </div>

        {/* Right Column: Order Items Summary & Submit CTA (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#14161b] border border-white/5 rounded-3xl p-6 space-y-5 shadow-2xl">
            <h3 className="text-base font-black text-white border-b border-white/5 pb-3">
              أصناف الطلب ({items.length})
            </h3>

            {/* Items list */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-white/5">
              {items.map((item, idx) => {
                const basePrice = Number(item.product.price) || 0;
                const optionsPrice = (item.selectedOptions || []).reduce(
                  (sum, o) => sum + (Number(o.additional_price) || 0),
                  0
                );
                const unitTotal = basePrice + optionsPrice;

                return (
                  <div key={idx} className="flex items-center justify-between pt-2.5 first:pt-0">
                    <div className="space-y-0.5">
                      <h4 className="text-sm font-black text-white">{item.product.name}</h4>
                      <p className="text-xs font-bold text-gray-400">
                        {item.quantity} × {Math.round(unitTotal)} ريال
                      </p>
                      {item.selectedOptions?.length > 0 && (
                        <p className="text-[10px] text-gray-500">
                          {item.selectedOptions.map((o) => o.name).join('، ')}
                        </p>
                      )}
                    </div>

                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#0a0b0d] border border-white/10 shrink-0">
                      <img
                        src={item.product.image_url || 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=200&auto=format&fit=crop&q=80'}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pricing breakdown - بدون ضريبة */}
            <div className="border-t border-white/5 pt-4 space-y-2.5 text-xs font-bold text-gray-400">
              <div className="flex items-center justify-between">
                <span>المجموع الفرعي</span>
                <span className="text-white font-black">{total} ريال</span>
              </div>
              <div className="border-t border-white/5 pt-3 flex items-center justify-between text-sm">
                <span className="text-white font-black">الإجمالي المطلوب</span>
                <span className="text-2xl font-black text-primary-500">
                  {total} ريال
                </span>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary-500 hover:bg-primary-600 active:scale-98 disabled:opacity-50 text-white font-black py-4 px-6 rounded-2xl flex items-center justify-center space-x-2 space-x-reverse shadow-xl shadow-primary-500/25 transition-all text-sm"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'جاري إرسال الطلب...' : 'إرسال الطلب الآن'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
