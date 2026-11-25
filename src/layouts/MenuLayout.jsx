import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, UtensilsCrossed, ShieldAlert } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/formatters';
import CartDrawer from '../components/menu/CartDrawer';

export default function MenuLayout() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalQuantity, subtotal, tableNumber } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-cairo">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 h-18 flex items-center justify-between">
          {/* Logo & Restaurant Title */}
          <Link to="/menu" className="flex items-center space-x-3 space-x-reverse">
            <div className="w-10 h-10 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-gray-900 text-lg leading-tight">
                برجر أند مور
              </h1>
              <p className="text-[11px] text-gray-400 font-medium">قائمة الطعام الرقمية</p>
            </div>
          </Link>

          {/* Table Indicator & Cart Button */}
          <div className="flex items-center space-x-3 space-x-reverse">
            {tableNumber && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">
                طاولة رقم: {tableNumber}
              </span>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-primary-600 transition-colors"
              title="سلة الطلبات"
              aria-label="سلة الطلبات"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalQuantity > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs animate-scale-in">
                  {totalQuantity}
                </span>
              )}
            </button>

            {/* Staff portal quick link */}
            <Link
              to="/admin/login"
              className="text-xs text-gray-400 hover:text-gray-600 p-2 rounded-xl transition-colors hidden md:block"
              title="دخول الموظفين"
            >
              لوحة الإدارة
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 pb-24">
        <Outlet />
      </main>

      {/* Floating Bottom Cart Bar for Mobile */}
      {totalQuantity > 0 && (
        <div className="fixed bottom-4 inset-x-4 max-w-lg mx-auto z-40 sm:hidden">
          <div
            onClick={() => setIsCartOpen(true)}
            className="bg-primary-500 text-white rounded-2xl p-3.5 shadow-xl shadow-primary-500/30 flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="text-xs text-orange-100 block">{totalQuantity} أصناف في السلة</span>
                <span className="text-base font-extrabold">{formatPrice(subtotal)}</span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate('/menu/checkout');
              }}
              className="bg-white text-primary-600 font-bold text-xs px-4 py-2 rounded-xl shadow-xs"
            >
              متابعة الطلب
            </button>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
