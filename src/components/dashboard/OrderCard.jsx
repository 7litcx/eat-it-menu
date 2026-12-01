import React from 'react';
import { Clock, DollarSign, Check, X, AlertCircle } from 'lucide-react';
import Badge from '../common/Badge';
import { formatPrice, formatDate } from '../../utils/formatters';

export default function OrderCard({ order, onUpdateStatus, onUpdatePayment }) {
  const isPaid = order.payment_status === 'paid';

  return (
    <div className="bg-[#14161b] hover:bg-[#181b22] rounded-3xl border border-white/5 hover:border-primary-500/30 transition-all p-5 space-y-4 shadow-xl">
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
      <div className="space-y-2 py-1 max-h-48 overflow-y-auto pr-1">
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

      {/* Fast Status Change Actions: 2-Step Workflow (قبول الطلب -> تسليم الطلب) */}
      <div className="pt-2 flex flex-wrap gap-2 border-t border-white/5">
        {order.status === 'pending' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'confirmed')}
            className="flex-1 bg-primary-500 hover:bg-primary-600 text-white text-xs font-black py-2.5 px-3 rounded-xl transition-all active:scale-95 shadow-md shadow-primary-500/20 flex items-center justify-center space-x-1.5 space-x-reverse"
          >
            <Check className="w-3.5 h-3.5" />
            <span>قبول الطلب</span>
          </button>
        )}

        {(order.status === 'confirmed' || order.status === 'preparing' || order.status === 'ready') && (
          <button
            onClick={() => onUpdateStatus(order.id, 'completed')}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black py-2.5 px-3 rounded-xl transition-all active:scale-95 shadow-md shadow-emerald-500/20 flex items-center justify-center space-x-1.5 space-x-reverse"
          >
            <Check className="w-3.5 h-3.5" />
            <span>تسليم الطلب</span>
          </button>
        )}

        {order.status !== 'completed' && order.status !== 'cancelled' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'cancelled')}
            className="px-3 py-2.5 bg-[#20242e] hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 text-xs font-bold rounded-xl border border-white/5 transition-colors"
          >
            إلغاء
          </button>
        )}
      </div>
    </div>
  );
}
