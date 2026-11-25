import React, { useState, useMemo } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../contexts/CartContext';
import { Plus, Minus, Check, Star } from 'lucide-react';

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

  // Handle option selection for single and multiple selection groups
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
          return prev; // Reached max allowed selections
        }
        updated = [...current, option];
      }

      return {
        ...prev,
        [group.id]: updated,
      };
    });
  };

  // Calculate live dynamic total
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
    // Reset state
    setQuantity(1);
    setSelectedOptions({});
    setNotes('');
  };

  if (!product) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={product.name} maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Product Image */}
        {product.image_url && (
          <div className="relative h-56 -mx-6 -mt-4 mb-4 overflow-hidden">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.is_featured && (
              <div className="absolute top-3 right-3 bg-amber-500/95 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center space-x-1 space-x-reverse shadow-md backdrop-blur-xs">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>مميز</span>
              </div>
            )}
          </div>
        )}

        {/* Description & Base Price */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xl font-bold text-gray-900">{product.name}</h3>
            <span className="text-xl font-extrabold text-primary-600">
              {formatPrice(product.price)}
            </span>
          </div>
          {product.description && (
            <p className="text-sm text-gray-500 leading-relaxed">{product.description}</p>
          )}
        </div>

        {/* Option Groups */}
        {optionGroups.length > 0 && (
          <div className="space-y-5 border-t border-gray-100 pt-4">
            {optionGroups.map((group) => {
              const currentSelected = selectedOptions[group.id] || [];

              return (
                <div key={group.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-900">{group.name}</span>
                    <span className="text-xs text-gray-400">
                      {group.is_required ? (
                        <span className="text-rose-500 font-semibold">* إجباري</span>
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
                            className={`flex items-center justify-between p-3 rounded-xl border text-right transition-all duration-150 ${
                              isChosen
                                ? 'border-primary-500 bg-orange-50/50 text-gray-900 ring-1 ring-primary-500'
                                : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            <div className="flex items-center space-x-2 space-x-reverse">
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center border transition-colors ${
                                  isChosen
                                    ? 'bg-primary-500 border-primary-500 text-white'
                                    : 'border-gray-300'
                                }`}
                              >
                                {isChosen && <Check className="w-3 h-3 stroke-[3]" />}
                              </div>
                              <span className="text-sm font-medium">{opt.name}</span>
                            </div>

                            {Number(opt.additional_price) > 0 && (
                              <span className="text-xs font-semibold text-primary-600">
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

        {/* Special Instructions / Notes */}
        <div className="border-t border-gray-100 pt-4 space-y-2">
          <label className="text-sm font-bold text-gray-900 block">
            ملاحظات خاصة على الصنف (اختياري)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: بدون بصل، صوص إضافي على جنب..."
            className="w-full text-sm rounded-xl border border-gray-200 px-3.5 py-2.5 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
          />
        </div>

        {/* Footer: Quantity Counter & Add Button */}
        <div className="flex items-center space-x-4 space-x-reverse border-t border-gray-100 pt-4">
          <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2 text-gray-500 hover:text-primary-600 rounded-lg hover:bg-white transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-gray-900">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-2 text-gray-500 hover:text-primary-600 rounded-lg hover:bg-white transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <Button
            variant="primary"
            size="lg"
            disabled={!isValid}
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-between"
          >
            <span>إضافة إلى السلة</span>
            <span className="font-extrabold">{formatPrice(grandTotal)}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
