import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronRight, Trash2, Plus, Minus, ArrowLeft, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

export default function CartPage() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, subtotal } = useCart();

  const total = Math.round(subtotal);

  return (
    <div className="space-y-6 animate-fade-in font-cairo">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div className="flex items-center space-x-3 space-x-reverse">
          <button
            onClick={() => navigate('/menu')}
            className="w-9 h-9 rounded-full bg-[#14161b] hover:bg-[#1a1d24] border border-white/5 flex items-center justify-center text-gray-300 hover:text-white transition-all active:scale-95"
            title="رجوع للمنيو"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <h1 className="text-xl sm:text-2xl font-black text-white">سلة الطلب</h1>
        </div>

        <Link
          to="/menu"
          className="text-xs font-bold text-primary-500 hover:text-primary-400 transition-colors"
        >
          + إضافة المزيد من الوجبات
        </Link>
      </div>

      {items.length === 0 ? (
        /* Empty Cart State - NO "تحميل أصناف العرض" button! */
        <div className="max-w-md mx-auto py-16 text-center space-y-5 bg-[#14161b] rounded-3xl border border-white/5 p-8 shadow-xl animate-fade-in-up my-8">
          <div className="w-20 h-20 bg-[#1c1f26] rounded-3xl flex items-center justify-center mx-auto text-gray-400 border border-white/5 shadow-inner">
            <ShoppingBag className="w-10 h-10 text-primary-500" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-black text-white">السلة فارغة حالياً</h3>
            <p className="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
              لم تقم بإضافة أي وجبة إلى سلتك حتى الآن، استمتع بتصفح قائمة طعام Eat it™.
            </p>
          </div>

          <div className="pt-3">
            <Link
              to="/menu"
              className="inline-flex items-center space-x-2 space-x-reverse bg-primary-500 hover:bg-primary-600 text-white text-xs font-black py-3 px-6 rounded-2xl shadow-xl shadow-primary-500/25 active:scale-95 transition-all"
            >
              <span>تصفح قائمة الطعام</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        /* Modern 2-Column Responsive Web Cart */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Cart Items (8 cols on desktop) */}
          <div className="lg:col-span-8 space-y-3">
            <div className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">
              الأصناف المختارة ({items.length})
            </div>

            {items.map((item) => {
              const basePrice = Number(item.product.price) || 0;
              const optionsPrice = (item.selectedOptions || []).reduce(
                (sum, opt) => sum + (Number(opt.additional_price) || 0),
                0
              );
              const unitTotal = basePrice + optionsPrice;

              return (
                <div
                  key={item.itemKey}
                  className="bg-[#14161b] hover:bg-[#181b22] border border-white/5 rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl transition-all"
                >
                  {/* Product Info */}
                  <div className="flex items-center space-x-3.5 space-x-reverse">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#0a0b0d] shrink-0 border border-white/5">
                      <img
                        src={item.product.image_url || 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400&auto=format&fit=crop&q=80'}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm sm:text-base font-black text-white">
                        {item.product.name}
                      </h4>
                      <div className="text-xs sm:text-sm font-black text-primary-500">
                        {Math.round(unitTotal)} ريال
                      </div>
                      {item.selectedOptions?.length > 0 && (
                        <p className="text-[11px] text-gray-400">
                          {item.selectedOptions.map((o) => o.name).join('، ')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Quantity Controls & Delete Icon */}
                  <div className="flex items-center justify-between sm:justify-end space-x-3 space-x-reverse border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                    <div className="bg-[#1a1d24] border border-white/10 rounded-full px-3 py-1.5 flex items-center space-x-3 space-x-reverse shadow-inner">
                      <button
                        onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                        className="w-6 h-6 rounded-full bg-[#242833] text-gray-200 flex items-center justify-center hover:bg-white/10 active:scale-90"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs sm:text-sm font-black text-white w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                        className="w-6 h-6 rounded-full bg-[#242833] text-gray-200 flex items-center justify-center hover:bg-white/10 active:scale-90"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.itemKey)}
                      className="w-9 h-9 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center transition-colors"
                      title="حذف الصنف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Order Summary (4 cols on desktop sticky) */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
            <div className="bg-[#14161b] border border-white/5 rounded-3xl p-6 space-y-5 shadow-2xl">
              <h3 className="text-base font-black text-white border-b border-white/5 pb-3">
                ملخص الفاتورة
              </h3>

              <div className="space-y-3 text-xs font-bold text-gray-400">
                <div className="flex items-center justify-between">
                  <span>المجموع الفرعي</span>
                  <span className="text-white font-black">{total} ريال</span>
                </div>
                <div className="border-t border-white/5 pt-3 flex items-center justify-between text-sm">
                  <span className="text-white font-black">المجموع الكلي</span>
                  <span className="text-2xl font-black text-primary-500">
                    {total} ريال
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate('/menu/checkout')}
                className="w-full bg-primary-500 hover:bg-primary-600 active:scale-98 text-white font-black py-4 px-6 rounded-2xl flex items-center justify-center space-x-2 space-x-reverse shadow-xl shadow-primary-500/25 transition-all text-sm"
              >
                <span>متابعة الطلب والتأكيد</span>
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="pt-2 flex items-center justify-center space-x-1.5 space-x-reverse text-[11px] text-gray-500 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>تحضير فوري ودفع عند الاستلام أو الكاشير</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
