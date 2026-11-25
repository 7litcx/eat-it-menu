import React from 'react';
import { BarChart3, TrendingUp, DollarSign, Award, Users, ShoppingBag } from 'lucide-react';
import StatsCard from '../../components/dashboard/StatsCard';
import { formatPrice } from '../../utils/formatters';

const TOP_PRODUCTS = [
  { name: 'كلاسيك سماش برجر', count: 142, revenue: 4544, share: '42%' },
  { name: 'بيتزا مارجريتا نابوليتان', count: 98, revenue: 4116, share: '29%' },
  { name: 'برجر الدجاج المقرمش الحار', count: 85, revenue: 2380, share: '25%' },
  { name: 'بطاطس مقرمشة بالجبن', count: 64, revenue: 1216, share: '18%' },
  { name: 'موهيتو ليمون ونعناع', count: 52, revenue: 728, share: '15%' },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-gray-900">التقارير والإحصائيات</h2>
        <p className="text-xs text-gray-500 mt-1">
          مؤشرات أداء المبيعات، ومعدل الطلبات المكتملة والأصناف الأكثر طلباً.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="إجمالي المبيعات المحققة"
          value={formatPrice(12984)}
          icon={DollarSign}
          change="+18%"
          color="emerald"
        />
        <StatsCard
          title="إجمالي عدد الطلبات"
          value="441"
          icon={ShoppingBag}
          change="+12%"
          color="orange"
        />
        <StatsCard
          title="الطلبات المكتملة بنجاح"
          value="426"
          icon={Award}
          color="blue"
        />
        <StatsCard
          title="متوسط قيمة الطلب"
          value={formatPrice(29.4)}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Top Selling Products List */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2 space-x-reverse">
          <Award className="w-5 h-5 text-amber-500" />
          <span>الأصناف الأكثر طلباً في المطعم</span>
        </h3>

        <div className="divide-y divide-gray-100">
          {TOP_PRODUCTS.map((item, index) => (
            <div key={index} className="py-3.5 flex items-center justify-between">
              <div className="flex items-center space-x-3 space-x-reverse">
                <span className="w-6 h-6 rounded-full bg-orange-100 text-primary-700 font-black text-xs flex items-center justify-center">
                  {index + 1}
                </span>
                <div>
                  <span className="font-bold text-gray-900 text-sm block">{item.name}</span>
                  <span className="text-xs text-gray-400">{item.count} طلب مسجل</span>
                </div>
              </div>

              <div className="text-left">
                <span className="font-black text-sm text-gray-900 block">
                  {formatPrice(item.revenue)}
                </span>
                <span className="text-[11px] text-emerald-600 font-bold">{item.share} من المبيعات</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
