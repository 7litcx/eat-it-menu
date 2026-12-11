import React from 'react';
import { Clock, DollarSign, CheckCircle2, ChefHat, ConciergeBell, X } from 'lucide-react';
import Badge from '../common/Badge';
import { formatPrice, formatDate } from '../../utils/formatters';

const STATUS_ACTIONS = [
  {
    key: 'pending',
    label: 'تم الاستلام',
    Icon: CheckCircle2,
    activeClass: 'bg-amber-500 text-white border-amber-400 shadow-md shadow-amber-500/25',
  },
  {
    key: 'confirmed',
    label: 'قيد التحضير',
    Icon: ChefHat,
    activeClass: 'bg-primary-500 text-white border-primary-400 shadow-md shadow-primary-500/25',
  },
  {
    key: 'completed',
    label: 'جاهز',
    Icon: ConciergeBell,
    activeClass: 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-500/25',
  },
];

function normalizeStatusKey(status) {
  if (status === 'preparing') return 'confirmed';
  if (status === 'ready') return 'completed';
  return status || 'pending';
}

export default function OrderCard({ order, onUpdateStatus, onUpdatePayment }) {
  const isPaid = order.payment_status === 'paid';
  const currentStatus = normalizeStatusKey(order.status);

  return (
    <div className="bg-[#14161b] hover:bg-[#181b22] rounded-3xl border border-white/5 hover:border-primary-500/30 transition-all p-5 space-y-4 shadow-xl flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-white/5 gap-2">
        <div>
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-lg font-black text-white">
              #{order.order_number || order.id?.slice(0, 6)}
            </span>
            {order.table_number && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-primary-500/15 border border-primary-500/30 text-primary-400 text-xs font-black">
                طاولة {order.table_number}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400 mt-1 flex items-center space-x-1 space-x-reverse">
            <Clock className="w-3 h-3 inline" />
            <span>{formatDate(order.created_at)}</span>
          </span>
        </div>

        <div className="flex items-center space-x-1.5 space-x-reverse shrink-0">
          <Badge status={order.status} />
          <Badge status={order.payment_status} />
        </div>
      </div>

      {/* Order Items */}
      <div className="space-y-2 py-1 max-h-48 overflow-y-auto pr-1 flex-1">
        {(order.order_items || []).map((item, idx) => (
          <div key={item.id || idx} className="text-xs border-b border-white/5 pb-2 last:border-0 last:pb-0">
            <div className="flex justify-between font-bold text-white">
              <span>
                {item.quantity}× {item.product_name}
              </span>
              <span className="text-primary-400">{formatPrice(item.item_total)}</span>
            </div>
            {item.order_item_options && item.order_item_options.length > 0 && (
              <div className="pr-4 text-gray-400 space-y-0.5 mt-0.5">
                {item.order_item_options.map((opt, i) => (
                  <span key={i} className="block text-[11px]">
                    + {opt.option_name}
                  </span>
                ))}
              </div>
            )}
            {item.notes && (
              <p className="pr-4 text-amber-400 font-medium italic mt-0.5">
                ملاحظة: {item.notes}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Customer Notes */}
      {order.notes && (
        <div className="p-3 bg-[#1e222b] rounded-2xl border border-white/5 text-xs text-amber-300">
          <span className="font-bold block mb-0.5">ملاحظات العميل:</span>
          {order.notes}
        </div>
      )}

      {/* Total & Payment Action */}
      <div className="pt-3 border-t border-white/5 flex items-center justify-between">
        <div>
          <span className="text-xs text-gray-400 block font-bold">الإجمالي:</span>
          <span className="text-xl font-black text-primary-500">{formatPrice(order.total)}</span>
        </div>

        <button
          onClick={() => onUpdatePayment(order.id, isPaid ? 'unpaid' : 'paid')}
          className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center space-x-1.5 space-x-reverse ${
            isPaid
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>{isPaid ? 'مدفوع (تغيير)' : 'تسجيل الدفع'}</span>
        </button>
      </div>

      {/* Unified 3-Status Selector matching Customer View */}
      <div className="pt-3 border-t border-white/5 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-gray-400 font-bold">
          <span>تحديث حالة الطلب:</span>
          {currentStatus !== 'completed' && currentStatus !== 'cancelled' && (
            <button
              onClick={() => onUpdateStatus(order.id, 'cancelled')}
              className="inline-flex items-center space-x-1 space-x-reverse text-rose-400 hover:text-rose-300 transition-colors"
              title="إلغاء الطلب"
            >
              <X className="w-3 h-3" />
              <span>إلغاء الطلب</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {STATUS_ACTIONS.map((action) => {
            const Icon = action.Icon;
            const isActive = currentStatus === action.key;
            return (
              <button
                key={action.key}
                type="button"
                disabled={isActive}
                onClick={() => onUpdateStatus(order.id, action.key)}
                className={`py-2 px-2 rounded-xl text-[11px] font-black border transition-all flex flex-col items-center justify-center gap-1 ${
                  isActive
                    ? `${action.activeClass} cursor-default`
                    : 'bg-[#1a1d24] hover:bg-[#232732] text-gray-300 hover:text-white border-white/5 active:scale-95'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
