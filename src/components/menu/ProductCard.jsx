import React from 'react';
import { Plus, Star } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';

export default function ProductCard({ product, onSelect }) {
  const hasOptions = product?.product_option_groups && product.product_option_groups.length > 0;

  return (
    <div
      onClick={() => onSelect(product)}
      className="group relative bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col cursor-pointer hover:-translate-y-0.5"
    >
      {/* Product Image */}
      <div className="relative h-48 w-full bg-gray-100 overflow-hidden shrink-0">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            لا توجد صورة
          </div>
        )}

        {/* Featured Badge */}
        {product.is_featured && (
          <div className="absolute top-2.5 right-2.5 bg-amber-500/95 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center space-x-1 space-x-reverse shadow-xs backdrop-blur-xs">
            <Star className="w-3 h-3 fill-current" />
            <span>مميز</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-gray-900 text-base group-hover:text-primary-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-gray-500 text-xs mt-1 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div>
            <span className="text-xs text-gray-400 block font-normal">السعر</span>
            <span className="font-extrabold text-gray-900 text-base text-primary-600">
              {formatPrice(product.price)}
            </span>
          </div>

          <button
            type="button"
            className="p-2.5 rounded-xl bg-orange-50 text-primary-600 hover:bg-primary-500 hover:text-white transition-all shadow-xs group-hover:bg-primary-500 group-hover:text-white"
            title={hasOptions ? 'تخصيص وإضافة' : 'إضافة إلى السلة'}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
