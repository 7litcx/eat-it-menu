import React from 'react';

const statusConfigs = {
  // Order status
  pending: { label: 'طلب جديد', bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-200' },
  confirmed: { label: 'تم القبول', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200' },
  preparing: { label: 'قيد التحضير', bg: 'bg-indigo-100', text: 'text-indigo-800', border: 'border-indigo-200' },
  ready: { label: 'جاهز للاستلام', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-200' },
  completed: { label: 'تم التسليم', bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200' },
  cancelled: { label: 'ملغي', bg: 'bg-rose-100', text: 'text-rose-800', border: 'border-rose-200' },

  // Payment status
  unpaid: { label: 'غير مدفوع', bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-200' },
  paid: { label: 'تم الدفع', bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  refunded: { label: 'مسترجع', bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' },

  // General
  active: { label: 'نشط', bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' },
  inactive: { label: 'معطل', bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200' },
};

export default function Badge({ status, customLabel, size = 'sm' }) {
  const config = statusConfigs[status] || {
    label: customLabel || status,
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-200',
  };

  const sizeClass = size === 'xs' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center rounded-full border ${config.bg} ${config.text} ${config.border} ${sizeClass}`}
    >
      {customLabel || config.label}
    </span>
  );
}
