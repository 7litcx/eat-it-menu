import React from 'react';
import { Utensils } from 'lucide-react';

export default function CategoryList({ categories, selectedCategoryId, onSelectCategory }) {
  return (
    <div className="sticky top-[72px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 py-3 shadow-xs">
      <div className="max-w-5xl mx-auto px-4 overflow-x-auto no-scrollbar flex items-center space-x-2 space-x-reverse">
        {/* All categories button */}
        <button
          onClick={() => onSelectCategory(null)}
          className={`flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-200 ${
            selectedCategoryId === null
              ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25 scale-[1.02]'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Utensils className="w-4 h-4" />
          <span>الكل</span>
        </button>

        {/* Categories list */}
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center space-x-2 space-x-reverse px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-200 ${
                isSelected
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25 scale-[1.02]'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.image_url ? (
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-5 h-5 rounded-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : null}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
