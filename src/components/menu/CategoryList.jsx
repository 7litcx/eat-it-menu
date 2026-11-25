import React from 'react';
import { Flame } from 'lucide-react';

export default function CategoryList({ categories, selectedCategoryId, onSelectCategory }) {
  return (
    <div className="sticky top-20 z-30 bg-[#0e1013]/95 backdrop-blur-xl border-b border-white/5 py-3.5 transition-all">
      <div className="max-w-5xl mx-auto px-4 overflow-x-auto no-scrollbar flex items-center space-x-2 space-x-reverse">
        {/* All items category */}
        <button
          onClick={() => onSelectCategory(null)}
          className={`flex items-center space-x-2 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all duration-200 active:scale-95 ${
            selectedCategoryId === null
              ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30 scale-[1.02]'
              : 'bg-[#1a1d24] text-gray-300 hover:text-white hover:bg-[#232732] border border-white/5'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>الكل</span>
        </button>

        {/* Categories list */}
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center space-x-2 space-x-reverse px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all duration-200 active:scale-95 ${
                isSelected
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30 scale-[1.02]'
                  : 'bg-[#1a1d24] text-gray-300 hover:text-white hover:bg-[#232732] border border-white/5'
              }`}
            >
              {cat.image_url && (
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-4 h-4 rounded-full object-cover shrink-0"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              )}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
