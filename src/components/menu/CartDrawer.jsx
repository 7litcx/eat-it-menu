import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { formatPrice } from '../../utils/formatters';
import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';

export default function CartDrawer({ isOpen, onClose }) {
  const { items, updateQuantity, removeItem, clearCart, subtotal, totalQuantity } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCheckout = () => {
    onClose();
    navigate('/menu/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-[#121418] border-r border-white/5 shadow-2xl flex flex-col text-white animate-fade-in-up">
          {/* Header */}
          <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#15171d]">
            <div className="flex items-center space-x-2.5 space-x-reverse">
              <div className="w-8 h-8 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <h2 className="text-base font-black text-white">سلة الطلبات ({totalQuantity})</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-[#1b1e26] border border-white/5 flex items-center justify-center mb-3 text-gray-500">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-black text-white mb-1">السلة فارغة</h3>
                <p className="text-xs text-gray-500 max-w-xs">
                  أضف برجر أو وجبة دجاج مقرمشة للمتابعة إلى الدفع.
                </p>
              </div>
            ) : (
              items.map((item) => {
                const basePrice = Number(item.product.price) || 0;
                const optionsPrice = (item.selectedOptions || []).reduce(
                  (sum, opt) => sum + (Number(opt.additional_price) || 0),
                  0
                );
                const itemUnitPrice = basePrice + optionsPrice;

                return (
                  <div
                    key={item.itemKey}
                    className="flex flex-col p-3.5 bg-[#171920] rounded-2xl border border-white/5 space-y-2 relative"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        {item.product.image_url && (
                          <img
                            src={item.product.image_url}
                            alt={item.product.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 bg-black"
                          />
                        )}
                        <div>
                          <h4 className="font-black text-white text-xs">{item.product.name}</h4>
                          <span className="text-[11px] font-black text-primary-500">
                            {formatPrice(itemUnitPrice)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.itemKey)}
                        className="text-gray-500 hover:text-rose-400 p-1 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Selected Options list */}
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="pr-2 space-y-0.5 text-[11px] text-gray-400 border-r-2 border-primary-500/50">
                        {item.selectedOptions.map((opt, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>+ {opt.name}</span>
                            {Number(opt.additional_price) > 0 && (
                              <span className="text-primary-500">+{formatPrice(opt.additional_price)}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Notes */}
                    {item.notes && (
                      <p className="text-[11px] text-gray-400 bg-[#121317] p-2 rounded-lg border border-white/5">
                        ملاحظة: {item.notes}
                      </p>
                    )}

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between pt-2 border-t border-white/5">
                      <div className="flex items-center space-x-1.5 space-x-reverse bg-[#111216] border border-white/5 rounded-xl px-1.5 py-0.5">
                        <button
                          onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                          className="text-gray-400 hover:text-white p-1"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-black w-6 text-center text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                          className="text-gray-400 hover:text-white p-1"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-black text-xs text-white">
                        {formatPrice(itemUnitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="p-5 border-t border-white/5 bg-[#15171d] space-y-3">
              <div className="flex items-center justify-between text-sm font-black text-white">
                <span>المجموع:</span>
                <span className="text-xl text-primary-500 tracking-tight">{formatPrice(subtotal)}</span>
              </div>

              <div className="flex space-x-2 space-x-reverse">
                <Button
                  variant="primary"
                  size="lg"
                  className="flex-1 font-black flex items-center justify-center space-x-2 space-x-reverse shadow-lg shadow-primary-500/25 active:scale-95 transition-all"
                  onClick={handleCheckout}
                >
                  <span>متابعة الطلب</span>
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={clearCart}
                  title="تفريغ السلة"
                  className="text-gray-500 hover:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
