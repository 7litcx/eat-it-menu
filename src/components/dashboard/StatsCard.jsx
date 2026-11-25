import React from 'react';

export default function StatsCard({ title, value, icon: Icon, change, trend = 'up', color = 'orange' }) {
  const colorMap = {
    orange: 'bg-orange-50 text-orange-600',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs flex items-center justify-between">
      <div>
        <span className="text-xs font-bold text-gray-400 block mb-1">{title}</span>
        <h3 className="text-2xl font-black text-gray-900">{value}</h3>
        {change && (
          <span className="text-[11px] font-semibold text-emerald-600 mt-1 block">
            {change} مقارنة بالأمس
          </span>
        )}
      </div>

      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorMap[color] || colorMap.orange}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
