import React from 'react';

export default function StatsCard({ title, value, icon: Icon, change, trend = 'up', color = 'orange' }) {
  const colorMap = {
    orange: 'bg-primary-500/15 border-primary-500/30 text-primary-500',
    blue: 'bg-blue-500/15 border-blue-500/30 text-blue-400',
    emerald: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
    purple: 'bg-purple-500/15 border-purple-500/30 text-purple-400',
  };

  return (
    <div className="bg-[#14161b] hover:bg-[#181b22] rounded-3xl border border-white/5 hover:border-primary-500/30 p-5 shadow-xl flex items-center justify-between transition-all">
      <div>
        <span className="text-xs font-bold text-gray-400 block mb-1">{title}</span>
        <h3 className="text-2xl font-black text-white">{value}</h3>
        {change && (
          <span className="text-[11px] font-bold text-emerald-400 mt-1 block">
            {change} مقارنة بالأمس
          </span>
        )}
      </div>

      <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${colorMap[color] || colorMap.orange}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}
