import React, { useState, useMemo } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../contexts/CartContext';
import { Plus, Minus, Check } from 'lucide-react';

export default function ProductDetails({ product, isOpen, onClose }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [notes, setNotes] = useState('');

  // Extract option groups from product
  const optionGroups = useMemo(() => {
    if (!product?.product_option_groups) return [];
    return product.product_option_groups
      .map((pog) => pog.option_groups)
      .filter(Boolean);
  }, [product]);

  // Handle option toggle
  const handleOptionToggle = (group, option) => {
    setSelectedOptions((prev) => {
      const current = prev[group.id] || [];

      if (group.selection_type === 'single') {
        return {
          ...prev,
          [group.id]: [option],
        };
      }

      // Multiple selection
      const exists = current.some((opt) => opt.id === option.id);
      let updated;
      if (exists) {
        updated = current.filter((opt) => opt.id !== option.id);
      } else {
        if (group.max_selections && current.length >= group.max_selections) {
          return prev;
        }
        updated = [...current, option];
      }

      return {
        ...prev,
        [group.id]: updated,
      };
    });
  };

  // Live dynamic totals
  const optionsTotal = useMemo(() => {
    return Object.values(selectedOptions)
      .flat()
      .reduce((sum, opt) => sum + (Number(opt.additional_price) || 0), 0);
  }, [selectedOptions]);

  const unitTotal = (Number(product?.price) || 0) + optionsTotal;
  const grandTotal = unitTotal * quantity;

  // Validation
  const isValid = useMemo(() => {
    for (const group of optionGroups) {
      if (group.is_required) {
        const selections = selectedOptions[group.id] || [];
        if (selections.length < (group.min_selections || 1)) {
          return false;
        }
      }
    }
    return true;
  }, [optionGroups, selectedOptions]);

  const handleAddToCart = () => {
    if (!isValid || !product) return;

    const flatOptions = Object.values(selectedOptions).flat();
    addItem({
      product,
      quantity,
      selectedOptions: flatOptions,
      notes: notes.trim(),
    });

    onClose();
    setQuantity(1);
    setSelectedOptions({});
    setNotes('');
  };

  if (!product) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product.name} maxWidth="max-w-lg">
      <div className="space-y-5">
        {/* Product Image */}
        {product.image_url && (
          <div className="relative h-56 -mx-6 -mt-4 mb-3 overflow-hidden rounded-b-2xl bg-black">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.is_featured && (
              <div className="absolute top-3 right-3 bg-primary-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md shadow-lg">
                مميز
              </div>
            )}
          </div>
        )}

        {/* Title, Base Price & Description */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <h3 className="text-xl font-black text-white">{product.name}</h3>
            <span className="text-xl font-black text-primary-500">
              {formatPrice(product.price)}
            </span>
          </div>
          {product.description && (
            <p className="text-xs text-gray-400 leading-relaxed">{product.description}</p>
          )}
        </div>

        {/* Option Groups */}
        {optionGroups.length > 0 && (
          <div className="space-y-4 border-t border-white/5 pt-4">
            {optionGroups.map((group) => {
              const currentSelected = selectedOptions[group.id] || [];

              return (
                <div key={group.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white tracking-wide">
                      {group.name}
                    </span>
                    <span className="text-[11px] font-bold text-gray-400">
                      {group.is_required ? (
                        <span className="text-rose-400">* إجباري</span>
                      ) : (
                        'اختياري'
                      )}
                      {group.max_selections > 1 && ` (حتى ${group.max_selections} خيارات)`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(group.option_values || [])
                      .filter((val) => val.is_available)
                      .map((opt) => {
                        const isChosen = currentSelected.some((o) => o.id === opt.id);

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleOptionToggle(group, opt)}
                            className={`flex items-center justify-between p-3 rounded-xl border text-right transition-all duration-150 active:scale-95 ${
                              isChosen
                                ? 'border-primary-500 bg-primary-500/10 text-white ring-1 ring-primary-500/50'
                                : 'border-white/5 bg-[#1a1d24] hover:bg-[#222731] text-gray-300'
                            }`}
                          >
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center border transition-colors ${
                                  isChosen
                                    ? 'bg-primary-500 border-primary-500 text-white'
                                    : 'border-gray-600 bg-transparent'
                                }`}
                              >
                                {isChosen && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </div>
                              <span className="text-xs font-bold">{opt.name}</span>
                            </div>

                            {Number(opt.additional_price) > 0 && (
                              <span className="text-xs font-black text-primary-500">
                                +{formatPrice(opt.additional_price)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Special Instructions */}
        <div className="border-t border-white/5 pt-4 space-y-1.5">
          <label className="text-xs font-black text-white block">
            ملاحظات خاصة (اختياري)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: بدون مايونيز، صوص إضافي..."
            className="w-full text-xs font-medium text-white rounded-xl border border-white/5 bg-[#1a1d24] px-3.5 py-2.5 focus:border-primary-500 focus:outline-none placeholder:text-gray-500"
          />
        </div>

        {/* Footer: Quantity Counter & Add Button */}
        <div className="flex items-center space-x-3 space-x-reverse border-t border-white/5 pt-4">
          <div className="flex items-center border border-white/5 rounded-xl bg-[#1a1d24] p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-8 text-center font-black text-white text-sm">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <Button
            variant="primary"
            size="lg"
            disabled={!isValid}
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-between text-xs font-black shadow-lg shadow-primary-500/25 active:scale-95 transition-all"
          >
            <span>إضافة إلى السلة</span>
            <span className="font-black text-sm">{formatPrice(grandTotal)}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
