import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3, TrendingUp, DollarSign, Award, ShoppingBag,
  Download, Printer, RefreshCw, Calendar, FileText
} from 'lucide-react';
import StatsCard from '../../components/dashboard/StatsCard';
import { ordersService } from '../../services/orders.service';
import { exportSalesReportExcel } from '../../utils/exportReport';
import { useNotification } from '../../contexts/NotificationContext';

const PERIOD_OPTIONS = [
  { key: 'all', label: 'جميع الفترات' },
  { key: 'today', label: 'اليوم' },
  { key: 'week', label: 'آخر 7 أيام' },
  { key: 'month', label: 'هذا الشهر' },
];

export default function ReportsPage() {
  const { notify } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [period, setPeriod] = useState('all');

  const loadReportData = async () => {
    try {
      setLoading(true);
      const data = await ordersService.getOrders({ limit: 1000 });
      setOrders(data || []);
    } catch (err) {
      console.error('Failed to load report data:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, []);

  // Filter active (non-cancelled) orders by selected date range
  const validOrders = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(startOfToday);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    return orders.filter((o) => {
      if (o.status === 'cancelled') return false;
      if (period === 'all') return true;
      const orderDate = new Date(o.created_at);
      if (period === 'today') return orderDate >= startOfToday;
      if (period === 'week') return orderDate >= sevenDaysAgo;
      if (period === 'month') return orderDate >= startOfMonth;
      return true;
    });
  }, [orders, period]);

  const totalSales = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const totalOrdersCount = validOrders.length;
  const completedOrdersCount = validOrders.filter(
    (o) => o.status === 'completed' || o.status === 'ready'
  ).length;
  const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalSales / totalOrdersCount) : 0;

  // Aggregate top-selling products strictly from real order_items
  const topProducts = useMemo(() => {
    const productStatsMap = {};
    validOrders.forEach((ord) => {
      (ord.order_items || []).forEach((item) => {
        const name = item.product_name || 'وجبة غير مسماة';
        if (!productStatsMap[name]) {
          productStatsMap[name] = {
            name,
            count: 0,
            revenue: 0,
          };
        }
        productStatsMap[name].count += item.quantity || 1;
        productStatsMap[name].revenue += Number(item.item_total) || 0;
      });
    });

    return Object.values(productStatsMap)
      .sort((a, b) => b.revenue - a.revenue)
      .map((item) => ({
        ...item,
        share: totalSales > 0 ? `${Math.round((item.revenue / totalSales) * 100)}%` : '0%',
      }));
  }, [validOrders, totalSales]);

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const periodLabel = PERIOD_OPTIONS.find((p) => p.key === period)?.label || 'جميع الفترات';
      await exportSalesReportExcel({
        periodLabel,
        totalSales,
        totalOrdersCount,
        completedOrdersCount,
        avgOrderValue,
        topProducts,
        orders: validOrders,
      });
      notify.success('تم تصدير تقرير Excel بنجاح');
    } catch (err) {
      console.error('Export error:', err);
      notify.error('حدث خطأ أثناء تصدير ملف Excel: ' + (err.message || ''));
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in-up font-cairo print:bg-white print:text-black">
      {/* 1. Header with Title & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/5 print:border-gray-300">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white print:text-black">
            التقارير والإحصائيات
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 print:text-gray-600 mt-1">
            مؤشرات أداء المبيعات المحسوبة لحظياً من قاعدة البيانات للطلبات الفعلية في مطعم Eat it™.
          </p>
        </div>

        {/* Action Buttons: Refresh, Print, Export Excel */}
        <div className="flex items-center space-x-2 space-x-reverse self-start sm:self-auto print:hidden">
          <button
            onClick={loadReportData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-white/10 bg-[#1a1d24] text-gray-400 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
            title="تحديث بيانات التقرير"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-primary-500' : ''}`} />
          </button>

          <button
            onClick={handlePrint}
            className="p-2.5 rounded-xl border border-white/10 bg-[#1a1d24] text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            title="طباعة التقرير"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={handleExportExcel}
            disabled={exporting || loading}
            className="bg-primary-500 hover:bg-primary-600 text-white font-black text-xs py-2.5 px-4 rounded-xl flex items-center space-x-2 space-x-reverse shadow-lg shadow-primary-500/20 active:scale-95 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{exporting ? 'جاري التصدير...' : 'تصدير التقرير (Excel)'}</span>
          </button>
        </div>
      </div>

      {/* Period Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#14161b] border border-white/5 rounded-2xl p-3 print:hidden">
        <div className="flex items-center space-x-2 space-x-reverse text-xs font-bold text-gray-300">
          <Calendar className="w-4 h-4 text-primary-500" />
          <span>الفترة الزمنية:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setPeriod(opt.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                period === opt.key
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'bg-[#1a1d24] text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center text-gray-400 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold">جاري حساب الإحصائيات والمبيعات من قاعدة البيانات...</span>
        </div>
      ) : (
        <>
          {/* 2. Responsive 4 Stats Cards calculated from real database orders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="إجمالي المبيعات المحققة"
              value={`${Math.round(totalSales).toLocaleString()} ريال`}
              icon={DollarSign}
              color="emerald"
            />
            <StatsCard
              title="إجمالي عدد الطلبات"
              value={totalOrdersCount.toString()}
              icon={ShoppingBag}
              color="orange"
            />
            <StatsCard
              title="الطلبات المكتملة بنجاح"
              value={completedOrdersCount.toString()}
              icon={Award}
              color="blue"
            />
            <StatsCard
              title="متوسط قيمة الطلب"
              value={`${avgOrderValue} ريال`}
              icon={TrendingUp}
              color="purple"
            />
          </div>

          {/* 3. Top Selling Products List */}
          <div className="bg-[#14161b] print:bg-white rounded-3xl border border-white/5 print:border-gray-200 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 print:border-gray-200 pb-3">
              <h3 className="text-base font-black text-white print:text-black flex items-center space-x-2 space-x-reverse">
                <Award className="w-5 h-5 text-primary-500" />
                <span>الأصناف الأكثر طلباً ومبيعاً في المطعم</span>
              </h3>
              <span className="text-xs font-bold text-gray-400 print:text-gray-500">
                حسب المبيعات الفعلية
              </span>
            </div>

            {topProducts.length === 0 ? (
              <div className="py-12 text-center text-gray-400 print:text-gray-500 space-y-2">
                <FileText className="w-10 h-10 mx-auto text-gray-600 stroke-1" />
                <p className="text-sm font-bold text-gray-300 print:text-gray-700">لا توجد مبيعات مسجلة في هذه الفترة</p>
                <p className="text-xs text-gray-500">ستظهر الوجبات الأكثر طلباً هنا فور استقبال وتأكيد الطلبات عبر المنيو.</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5 print:divide-gray-200">
                {topProducts.map((item, index) => (
                  <div key={index} className="py-3.5 flex items-center justify-between">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <span className="w-7 h-7 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-400 font-black text-xs flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div>
                        <span className="font-black text-white print:text-black text-sm block">
                          {item.name}
                        </span>
                        <span className="text-xs text-gray-400 print:text-gray-600 font-medium">
                          {item.count} طلب مسجل
                        </span>
                      </div>
                    </div>

                    <div className="text-left">
                      <span className="font-black text-sm text-primary-400 print:text-primary-600 block">
                        {Math.round(item.revenue).toLocaleString()} ريال
                      </span>
                      <span className="text-[11px] text-emerald-400 print:text-emerald-700 font-bold">
                        {item.share} من إجمالي المبيعات
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Orders Log Table */}
          <div className="bg-[#14161b] print:bg-white rounded-3xl border border-white/5 print:border-gray-200 shadow-xl overflow-hidden">
            <div className="p-5 border-b border-white/5 print:border-gray-200 flex items-center justify-between">
              <h3 className="text-base font-black text-white print:text-black flex items-center space-x-2 space-x-reverse">
                <BarChart3 className="w-5 h-5 text-primary-500" />
                <span>سجل الطلبات المتضمنة في التقرير</span>
              </h3>
              <span className="text-xs text-gray-400 print:text-gray-600 font-bold">
                {validOrders.length} طلب
              </span>
            </div>

            {validOrders.length === 0 ? (
              <div className="py-12 text-center text-gray-500 text-xs font-bold">
                لا توجد طلبات مسجلة حالياً في هذه الفترة
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-[#181a20] print:bg-gray-100 border-b border-white/5 print:border-gray-200 text-gray-400 print:text-gray-600 uppercase font-black">
                    <tr>
                      <th className="py-3 px-4">رقم الطلب</th>
                      <th className="py-3 px-4">الطاولة</th>
                      <th className="py-3 px-4">الأصناف المطلوبة</th>
                      <th className="py-3 px-4">التاريخ والوقت</th>
                      <th className="py-3 px-4">الحالة</th>
                      <th className="py-3 px-4">السداد</th>
                      <th className="py-3 px-4 text-left">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 print:divide-gray-200 font-medium text-white print:text-black">
                    {validOrders.map((o) => {
                      const itemsSummary = (o.order_items || [])
                        .map((i) => `${i.quantity}× ${i.product_name}`)
                        .join('، ');

                      return (
                        <tr key={o.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 px-4 font-black text-white print:text-black whitespace-nowrap">
                            #{o.order_number}
                          </td>
                          <td className="py-3 px-4 text-gray-300 print:text-gray-700 whitespace-nowrap">
                            طاولة {o.table_number}
                          </td>
                          <td className="py-3 px-4 text-gray-300 print:text-gray-700 max-w-xs truncate" title={itemsSummary}>
                            {itemsSummary || '—'}
                          </td>
                          <td className="py-3 px-4 text-gray-400 print:text-gray-600 font-mono whitespace-nowrap">
                            {new Date(o.created_at).toLocaleDateString('en-GB')} - {new Date(o.created_at).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              o.status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' :
                              (o.status === 'confirmed' || o.status === 'preparing' || o.status === 'ready') ? 'bg-blue-500/15 text-blue-400' :
                              'bg-orange-500/15 text-orange-400'
                            }`}>
                              {o.status === 'completed' ? 'تم تسليم الطلب' :
                               (o.status === 'confirmed' || o.status === 'preparing' || o.status === 'ready') ? 'تم قبول الطلب' : 'طلب جديد'}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              o.payment_status === 'paid' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                            }`}>
                              {o.payment_status === 'paid' ? 'مدفوع' : 'غير مدفوع'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-left font-black text-primary-400 print:text-primary-600 whitespace-nowrap">
                            {Math.round(o.total)} ريال
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
