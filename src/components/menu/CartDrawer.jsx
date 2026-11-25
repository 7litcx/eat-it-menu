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
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
            <div className="flex items-center space-x-2 space-x-reverse">
              <ShoppingBag className="w-6 h-6 text-primary-500" />
              <h2 className="text-lg font-bold text-gray-900">سلة الطلبات ({totalQuantity})</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mb-4 text-primary-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">السلة فارغة</h3>
                <p className="text-sm text-gray-500 max-w-xs">
                  تصفح الأصناف الشهية من القائمة وأضف ما ترغب لتجربة طعام مميزة.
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
                    className="flex flex-col p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 relative"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        {item.product.image_url && (
                          <img
                            src={item.product.image_url}
                            alt={item.product.name}
                            className="w-14 h-14 rounded-xl object-cover"
                          />
                        )}
                        <div>
                          <h4 className="font-bold text-gray-900 text-sm">{item.product.name}</h4>
                          <span className="text-xs font-semibold text-primary-600">
                            {formatPrice(itemUnitPrice)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.itemKey)}
                        className="text-gray-400 hover:text-rose-500 p-1 transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Selected Options list */}
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="pr-2 space-y-0.5 text-xs text-gray-500 border-r-2 border-primary-200">
                        {item.selectedOptions.map((opt, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>+ {opt.name}</span>
                            {Number(opt.additional_price) > 0 && (
                              <span>+{formatPrice(opt.additional_price)}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Notes */}
                    {item.notes && (
                      <p className="text-xs text-gray-400 italic bg-white p-2 rounded-lg border border-gray-100">
                        ملاحظة: {item.notes}
                      </p>
                    )}

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200/60">
                      <div className="flex items-center space-x-2 space-x-reverse bg-white border border-gray-200 rounded-xl px-2 py-1">
                        <button
                          onClick={() => updateQuantity(item.itemKey, item.quantity - 1)}
                          className="text-gray-500 hover:text-primary-600 p-1"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.itemKey, item.quantity + 1)}
                          className="text-gray-500 hover:text-primary-600 p-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-bold text-sm text-gray-900">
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
            <div className="p-5 border-t border-gray-100 bg-white space-y-3">
              <div className="flex items-center justify-between text-base font-bold text-gray-900">
                <span>المجموع المقدر:</span>
                <span className="text-lg text-primary-600">{formatPrice(subtotal)}</span>
              </div>

              <p className="text-xs text-gray-400">
                * يتم تأكيد الأسعار النهائية وحسابها بدقة من النظام عند تأكيد الطلب.
              </p>

              <div className="flex space-x-2 space-x-reverse">
                <Button
                  variant="primary"
                  size="lg"
                  className="flex-1 font-bold flex items-center justify-center space-x-2 space-x-reverse"
                  onClick={handleCheckout}
                >
                  <span>متابعة تأكيد الطلب</span>
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="lg" onClick={clearCart} title="تفريغ السلة">
                  <Trash2 className="w-5 h-5 text-gray-400 hover:text-rose-500" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
