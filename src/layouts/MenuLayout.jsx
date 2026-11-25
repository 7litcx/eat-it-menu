import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { formatPrice } from '../utils/formatters';
import CartDrawer from '../components/menu/CartDrawer';

export default function MenuLayout() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalQuantity, subtotal, tableNumber } = useCart();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0e1013] text-gray-100 flex flex-col font-cairo selection:bg-primary-500 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#121418]/90 backdrop-blur-xl border-b border-white/5 transition-all duration-300">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          {/* Logo & Brand Name */}
          <Link to="/menu" className="flex items-center space-x-3.5 space-x-reverse group">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-black p-0.5 border border-white/10 shadow-lg group-hover:border-primary-500/50 transition-colors shrink-0">
              <img
                src="/logo.jpg"
                alt="Eat it Logo"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <div className="flex items-center space-x-1.5 space-x-reverse">
                <span className="font-black text-white text-xl tracking-wide group-hover:text-primary-500 transition-colors">
                  Eat it
                </span>
                <span className="text-[10px] font-bold uppercase text-primary-500 tracking-wider bg-primary-500/10 px-1.5 py-0.5 rounded-md border border-primary-500/20">
                  TM
                </span>
              </div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Fried Chicken & Burgers
              </p>
            </div>
          </Link>

          {/* Table Indicator & Cart Action */}
          <div className="flex items-center space-x-3 space-x-reverse">
            {tableNumber && (
              <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1a1d24] text-gray-200 border border-white/5">
                طاولة: <span className="text-primary-500 mr-1 font-black">{tableNumber}</span>
              </span>
            )}

            {/* Cart Trigger Button with Pop Animation */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 rounded-2xl bg-[#1a1d24] hover:bg-[#222630] border border-white/5 text-gray-200 hover:text-white active:scale-95 transition-all duration-200 shadow-sm"
              title="سلة الطلبات"
              aria-label="سلة الطلبات"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalQuantity > 0 && (
                <span
                  key={totalQuantity}
                  className="absolute -top-1.5 -right-1.5 bg-primary-500 text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-primary-500/40 animate-pop"
                >
                  {totalQuantity}
                </span>
              )}
            </button>

            {/* Staff Link */}
            <Link
              to="/admin/login"
              className="text-xs text-gray-400 hover:text-primary-500 px-2 py-1 transition-colors hidden md:block font-medium"
            >
              لوحة الإدارة
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-28">
        <Outlet />
      </main>

      {/* Floating Bottom Cart Bar for Mobile */}
      {totalQuantity > 0 && (
        <div className="fixed bottom-4 inset-x-4 max-w-md mx-auto z-40 sm:hidden animate-slide-up">
          <div
            onClick={() => setIsCartOpen(true)}
            className="bg-primary-500 text-white rounded-2xl p-4 shadow-2xl shadow-primary-500/40 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform duration-200 border border-primary-400/30 backdrop-blur-md"
          >
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="w-9 h-9 rounded-xl bg-black/20 flex items-center justify-center font-black text-sm">
                {totalQuantity}
              </div>
              <div>
                <span className="text-[11px] text-orange-100 font-medium block">
                  وجبات في السلة
                </span>
                <span className="text-base font-black tracking-tight">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate('/menu/checkout');
              }}
              className="bg-white text-gray-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-md hover:bg-orange-50 active:scale-95 transition-all flex items-center space-x-1.5 space-x-reverse"
            >
              <span>إتمام الطلب</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
