import React from 'react';
import { Plus } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';

export default function ProductCard({ product, onSelect, index = 0 }) {
  const hasOptions = product?.product_option_groups && product.product_option_groups.length > 0;

  return (
    <div
      onClick={() => onSelect(product)}
      style={{ animationDelay: `${index * 60}ms` }}
      className="group relative bg-[#15171c] rounded-2xl border border-white/5 hover:border-primary-500/40 shadow-lg hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-300 ease-out overflow-hidden flex flex-col cursor-pointer hover:-translate-y-1.5 animate-fade-in-up"
    >
      {/* Product Image */}
      <div className="relative h-48 w-full bg-[#1b1e24] overflow-hidden shrink-0">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-out"
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs font-bold">
            Eat it
          </div>
        )}

        {/* Featured Tag (Clean & Punchy) */}
        {product.is_featured && (
          <div className="absolute top-2.5 right-2.5 bg-primary-500 text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow-md backdrop-blur-md">
            مميز
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-black text-white text-base group-hover:text-primary-500 transition-colors line-clamp-1">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-gray-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 border-t border-white/5">
          <div>
            <span className="text-[10px] text-gray-500 block font-semibold">السعر</span>
            <span className="font-black text-primary-500 text-lg tracking-tight">
              {formatPrice(product.price)}
            </span>
          </div>

          <button
            type="button"
            className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500 hover:bg-primary-500 hover:text-white group-hover:bg-primary-500 group-hover:text-white transition-all duration-200 active:scale-90 shadow-sm"
            title={hasOptions ? 'تخصيص وإضافة' : 'إضافة إلى السلة'}
            aria-label="إضافة إلى السلة"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>
    </div>
  );
}
