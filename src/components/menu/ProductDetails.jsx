import React, { useState, useMemo } from 'react';
import { ChevronRight, Heart, Plus, Minus, ShoppingCart, Check } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useNotification } from '../../contexts/NotificationContext';

const DEFAULT_SAUCE_OPTIONS = [
  {
    id: 'a641ed25-4969-4084-8537-785602b44074',
    name: 'صوص باربيكيو',
    price: 2,
  },
  {
    id: 'e81ef8e6-014c-4a45-a757-ef3a79f7b615',
    name: 'صوص حار',
    price: 2,
  },
  {
    id: '35652a0c-2676-45bb-aad5-af6f5b507513',
    name: 'صوص ثوم',
    price: 2,
  },
];

export default function ProductDetails({ product, isOpen, onClose }) {
  const { addItem } = useCart();
  const { notify } = useNotification();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedSauces, setSelectedSauces] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({});

  // Reset when opening a new product
  React.useEffect(() => {
    if (isOpen) {
      setQuantity(1);
      setSelectedSauces([]);
      setSelectedOptions({});
    }
  }, [isOpen, product?.id]);

  if (!isOpen || !product) return null;

  const toggleSauce = (sauce) => {
    setSelectedSauces((prev) => {
      const exists = prev.some((s) => s.id === sauce.id);
      if (exists) {
        return prev.filter((s) => s.id !== sauce.id);
      } else {
        return [...prev, sauce];
      }
    });
  };

  const saucesTotal = selectedSauces.reduce((sum, s) => sum + s.price, 0);
  const basePrice = Number(product.price) || 0;
  const unitTotal = basePrice + saucesTotal;
  const grandTotal = unitTotal * quantity;

  const handleAddToCart = () => {
    const formattedOptions = selectedSauces.map((s) => ({
      id: s.id,
      name: s.name,
      additional_price: s.price,
    }));

    addItem({
      product,
      quantity,
      selectedOptions: formattedOptions,
      notes: '',
    });

    notify.success(`تمت إضافة "${product.name}" إلى السلة`, 'تمت الإضافة للسلة');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-md bg-[#101216] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Full Top Food Image with floating Back and Favorite buttons matching Mockup Screen 4 */}
        <div className="relative h-64 sm:h-72 w-full bg-[#090a0d] shrink-0">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&auto=format&fit=crop&q=80'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101216] via-transparent to-black/40" />

          {/* Floating Top Header Buttons */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
            {/* Back Button */}
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/10 active:scale-90 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Favorite Heart Button */}
            <button
              type="button"
              onClick={() => setIsFavorite(!isFavorite)}
              className="w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/10 active:scale-90 transition-all"
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  isFavorite ? 'fill-primary-500 text-primary-500' : 'text-white'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 2. Product Details & Sauces Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Title, Subtitle and Price */}
          <div className="space-y-1.5">
            <h3 className="text-xl font-black text-white">
              {product.name}
            </h3>
            {product.description && (
              <p className="text-xs text-gray-400 font-medium leading-relaxed">
                {product.description}
              </p>
            )}
            <div className="text-2xl font-black text-primary-500 pt-1">
              {Math.round(unitTotal)} ريال
            </div>
          </div>

          {/* 3. Sauces / Additions Section: الإضافات (اختياري) matching Screen 4 */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-white">
                الإضافات (اختياري)
              </h4>
              <span className="text-[10px] text-gray-400 font-bold">
                اختر ما يناسبك
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {DEFAULT_SAUCE_OPTIONS.map((sauce) => {
                const isSelected = selectedSauces.some((s) => s.id === sauce.id);
                return (
                  <button
                    key={sauce.id}
                    type="button"
                    onClick={() => toggleSauce(sauce)}
                    className={`p-3 rounded-2xl border text-center transition-all duration-200 flex flex-col items-center justify-center min-h-[72px] relative active:scale-95 ${
                      isSelected
                        ? 'bg-primary-500/15 border-primary-500 text-white shadow-md shadow-primary-500/20 ring-1 ring-primary-500'
                        : 'bg-[#15171d] border-white/10 hover:border-white/20 text-gray-300'
                    }`}
                  >
                    {/* Small check indicator */}
                    {isSelected && (
                      <div className="absolute top-2 left-2 w-4 h-4 rounded-full bg-primary-500 text-white flex items-center justify-center shadow">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                    
                    <span className="text-xs font-black text-white line-clamp-1">
                      {sauce.name}
                    </span>
                    <span className="text-[11px] font-black text-primary-500 mt-1">
                      +{sauce.price} ريال
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Quantity Selector Capsule matching Screen 4 */}
          <div className="flex items-center justify-center pt-2">
            <div className="bg-[#15171d] border border-white/10 rounded-full px-4 py-1.5 flex items-center space-x-5 space-x-reverse shadow-inner">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-7 h-7 rounded-full bg-[#20242e] hover:bg-[#2b303d] text-white flex items-center justify-center active:scale-90 transition-all font-bold"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-base font-black text-white w-4 text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-7 h-7 rounded-full bg-[#20242e] hover:bg-[#2b303d] text-white flex items-center justify-center active:scale-90 transition-all font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. Bottom Action Button: أضف إلى السلة matching Mockup Screen 4 */}
        <div className="p-4 bg-[#101216] border-t border-white/5">
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full bg-primary-500 hover:bg-primary-600 active:scale-98 text-white font-black py-3.5 px-6 rounded-2xl flex items-center justify-center space-x-2 space-x-reverse shadow-xl shadow-primary-500/30 transition-all"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="text-sm font-black">
              أضف إلى السلة • {Math.round(grandTotal)} ريال
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
