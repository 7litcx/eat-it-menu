import React from 'react';
import { Clock, DollarSign, Check, X, AlertCircle } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { formatPrice, formatDate } from '../../utils/formatters';

export default function OrderCard({ order, onUpdateStatus, onUpdatePayment }) {
  const isPaid = order.payment_status === 'paid';

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xs hover:shadow-md transition-all p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-gray-100">
        <div>
          <div className="flex items-center space-x-2 space-x-reverse">
            <span className="text-lg font-black text-gray-900">
              #{order.order_number || order.id?.slice(0, 6)}
            </span>
            <span className="text-xs font-bold bg-orange-50 text-primary-700 px-2.5 py-0.5 rounded-full border border-orange-100">
              طاولة {order.table_number}
            </span>
          </div>
          <span className="text-xs text-gray-400 mt-0.5 block flex items-center space-x-1 space-x-reverse">
            <Clock className="w-3 h-3 inline" />
            <span>{formatDate(order.created_at)}</span>
          </span>
        </div>

        <div className="flex items-center space-x-2 space-x-reverse">
          <Badge status={order.status} />
          <Badge status={order.payment_status} />
        </div>
      </div>

      {/* Order Items */}
      <div className="space-y-2 py-1 max-h-48 overflow-y-auto pr-1">
        {(order.order_items || []).map((item, idx) => (
          <div key={item.id || idx} className="text-xs">
            <div className="flex justify-between font-bold text-gray-800">
              <span>
                {item.quantity}× {item.product_name}
              </span>
              <span>{formatPrice(item.item_total)}</span>
            </div>
            {item.order_item_options && item.order_item_options.length > 0 && (
              <div className="pr-4 text-gray-400 space-y-0.5">
                {item.order_item_options.map((opt, i) => (
                  <span key={i} className="block">
                    + {opt.option_name}
                  </span>
                ))}
              </div>
            )}
            {item.notes && (
              <p className="pr-4 text-amber-600 font-medium italic mt-0.5">
                ملاحظة: {item.notes}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Order Notes */}
      {order.notes && (
        <div className="p-2.5 bg-amber-50/60 rounded-xl border border-amber-100 text-xs text-amber-800">
          <span className="font-bold block mb-0.5">ملاحظات العميل:</span>
          {order.notes}
        </div>
      )}

      {/* Total & Payment Action */}
      <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
        <div>
          <span className="text-xs text-gray-400 block">الإجمالي:</span>
          <span className="text-lg font-black text-primary-600">{formatPrice(order.total)}</span>
        </div>

        <button
          onClick={() => onUpdatePayment(order.id, isPaid ? 'unpaid' : 'paid')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 space-x-reverse ${
            isPaid
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>{isPaid ? 'مدفوع (تغيير)' : 'تسجيل الدفع'}</span>
        </button>
      </div>

      {/* Fast Status Change Actions */}
      <div className="pt-2 flex flex-wrap gap-1.5 border-t border-gray-100">
        {order.status === 'pending' && (
          <Button
            size="sm"
            variant="primary"
            className="flex-1 text-xs font-bold"
            onClick={() => onUpdateStatus(order.id, 'confirmed')}
          >
            قبول الطلب
          </Button>
        )}
        {order.status === 'confirmed' && (
          <Button
            size="sm"
            variant="primary"
            className="flex-1 text-xs font-bold"
            onClick={() => onUpdateStatus(order.id, 'preparing')}
          >
            بدء التحضير
          </Button>
        )}
        {order.status === 'preparing' && (
          <Button
            size="sm"
            variant="success"
            className="flex-1 text-xs font-bold"
            onClick={() => onUpdateStatus(order.id, 'ready')}
          >
            جاهز للاستلام
          </Button>
        )}
        {order.status === 'ready' && (
          <Button
            size="sm"
            variant="secondary"
            className="flex-1 text-xs font-bold bg-slate-800 text-white hover:bg-slate-900"
            onClick={() => onUpdateStatus(order.id, 'completed')}
          >
            تم التسليم
          </Button>
        )}
        {order.status !== 'completed' && order.status !== 'cancelled' && (
          <Button
            size="sm"
            variant="danger"
            className="text-xs"
            onClick={() => onUpdateStatus(order.id, 'cancelled')}
          >
            إلغاء
          </Button>
        )}
      </div>
    </div>
  );
}
