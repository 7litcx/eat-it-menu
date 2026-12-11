import React from 'react';

const statusConfigs = {
  // Order status (Unified with Customer View)
  pending: { label: 'تم الاستلام', bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/25' },
  confirmed: { label: 'قيد التحضير', bg: 'bg-primary-500/15', text: 'text-primary-400', border: 'border-primary-500/30' },
  preparing: { label: 'قيد التحضير', bg: 'bg-primary-500/15', text: 'text-primary-400', border: 'border-primary-500/30' },
  ready: { label: 'جاهز', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  completed: { label: 'جاهز', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  cancelled: { label: 'ملغي', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/25' },

  // Payment status
  unpaid: { label: 'غير مدفوع', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/25' },
  paid: { label: 'تم الدفع', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  refunded: { label: 'مسترجع', bg: 'bg-gray-500/15', text: 'text-gray-400', border: 'border-gray-500/25' },

  // General
  active: { label: 'نشط', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  inactive: { label: 'معطل', bg: 'bg-gray-500/15', text: 'text-gray-400', border: 'border-gray-500/25' },
};

export default function Badge({ status, customLabel, size = 'sm' }) {
  const config = statusConfigs[status] || {
    label: customLabel || status,
    bg: 'bg-gray-500/15',
    text: 'text-gray-400',
    border: 'border-gray-500/25',
  };

  const sizeClass = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px] font-black';

  return (
    <span
      className={`inline-flex items-center rounded-lg border ${config.bg} ${config.text} ${config.border} ${sizeClass}`}
    >
      {customLabel || config.label}
    </span>
  );
}
