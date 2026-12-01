import ExcelJS from 'exceljs';

const BRAND_ORANGE = 'FFF25822';
const DARK_HEADER = 'FF1E222B';
const SUBHEADER_BG = 'FFFFF3EE';
const ZEBRA_BG = 'FFF9FAFB';
const BORDER_COLOR = 'FFE5E7EB';

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: BORDER_COLOR } },
  left: { style: 'thin', color: { argb: BORDER_COLOR } },
  bottom: { style: 'thin', color: { argb: BORDER_COLOR } },
  right: { style: 'thin', color: { argb: BORDER_COLOR } },
};

function styleHeaderRow(row, bgColor = DARK_HEADER) {
  row.height = 28;
  row.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: bgColor },
    };
    cell.font = {
      name: 'Arial',
      size: 11,
      bold: true,
      color: { argb: 'FFFFFFFF' },
    };
    cell.alignment = {
      vertical: 'middle',
      horizontal: 'center',
      wrapText: true,
    };
    cell.border = THIN_BORDER;
  });
}

function styleDataRow(row, isAlternate = false, alignments = []) {
  row.height = 24;
  row.eachCell((cell, colNumber) => {
    if (isAlternate) {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: ZEBRA_BG },
      };
    }
    cell.font = {
      name: 'Arial',
      size: 10,
      color: { argb: 'FF111827' },
    };
    cell.alignment = {
      vertical: 'middle',
      horizontal: alignments[colNumber - 1] || 'center',
      wrapText: true,
    };
    cell.border = THIN_BORDER;
  });
}

function getArabicStatus(status) {
  switch (status) {
    case 'completed':
      return 'تم تسليم الطلب';
    case 'confirmed':
    case 'ready':
    case 'preparing':
      return 'تم قبول الطلب';
    case 'cancelled':
      return 'ملغي';
    default:
      return 'طلب جديد';
  }
}

/**
 * Exports a formatted, RTL Arabic Excel (.xlsx) workbook with Summary, Top Products, and Detailed Orders sheets.
 */
export async function exportSalesReportExcel({
  periodLabel,
  totalSales,
  totalOrdersCount,
  completedOrdersCount,
  avgOrderValue,
  topProducts,
  orders,
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Eat it™ Restaurant System';
  workbook.created = new Date();

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB'); // DD/MM/YYYY avoids Excel ### width issues
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  // ==========================================
  // Sheet 1: ملخص التقرير والأصناف الأكثر طلباً
  // ==========================================
  const summarySheet = workbook.addWorksheet('ملخص المبيعات', {
    views: [{ rightToLeft: true }],
  });

  summarySheet.columns = [
    { key: 'col1', width: 14 },
    { key: 'col2', width: 38 },
    { key: 'col3', width: 18 },
    { key: 'col4', width: 24 },
    { key: 'col5', width: 18 },
  ];

  // Title Banner
  summarySheet.mergeCells('A1:E1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'تقرير المبيعات والعمليات - مطعم Eat it™';
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_ORANGE } };
  titleCell.font = { name: 'Arial', size: 15, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  summarySheet.getRow(1).height = 36;

  // Meta Info Row
  summarySheet.mergeCells('A2:E2');
  const metaCell = summarySheet.getCell('A2');
  metaCell.value = `الفترة: ${periodLabel}   |   تاريخ التصدير: ${dateStr} - ${timeStr}`;
  metaCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBHEADER_BG } };
  metaCell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF374151' } };
  metaCell.alignment = { vertical: 'middle', horizontal: 'center' };
  summarySheet.getRow(2).height = 24;

  summarySheet.addRow([]);

  // Section 1 Title: KPIs
  summarySheet.mergeCells('A4:C4');
  const kpiTitle = summarySheet.getCell('A4');
  kpiTitle.value = 'ملخص الأداء والمؤشرات الرئيسية';
  kpiTitle.font = { name: 'Arial', size: 12, bold: true, color: { argb: BRAND_ORANGE } };
  kpiTitle.alignment = { vertical: 'middle', horizontal: 'right' };
  summarySheet.getRow(4).height = 26;

  const kpiHeader = summarySheet.addRow(['المؤشر', 'القيمة', 'الوحدة / الملاحظة']);
  styleHeaderRow(kpiHeader, DARK_HEADER);

  const kpiRows = [
    ['إجمالي المبيعات المحققة', Math.round(totalSales), 'ريال سعودي'],
    ['إجمالي عدد الطلبات', totalOrdersCount, 'طلب'],
    ['الطلبات المكتملة / الجاهزة', completedOrdersCount, 'طلب'],
    ['متوسط قيمة الطلب', Math.round(avgOrderValue), 'ريال سعودي'],
  ];

  kpiRows.forEach((data, idx) => {
    const r = summarySheet.addRow(data);
    styleDataRow(r, idx % 2 === 1, ['right', 'center', 'center']);
    r.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF111827' } };
    r.getCell(2).font = { name: 'Arial', size: 11, bold: true, color: { argb: BRAND_ORANGE } };
    r.getCell(2).numFmt = '#,##0';
  });

  summarySheet.addRow([]);

  // Section 2 Title: Top Products
  const topTitleRowNum = summarySheet.rowCount + 1;
  summarySheet.mergeCells(`A${topTitleRowNum}:E${topTitleRowNum}`);
  const topTitle = summarySheet.getCell(`A${topTitleRowNum}`);
  topTitle.value = 'الأصناف والوجبات الأكثر طلباً ومبيعاً';
  topTitle.font = { name: 'Arial', size: 12, bold: true, color: { argb: BRAND_ORANGE } };
  topTitle.alignment = { vertical: 'middle', horizontal: 'right' };
  summarySheet.getRow(topTitleRowNum).height = 26;

  const prodHeader = summarySheet.addRow([
    'الترتيب',
    'اسم الوجبة',
    'الكمية المباعة',
    'إجمالي الإيرادات (ريال)',
    'نسبة المبيعات',
  ]);
  styleHeaderRow(prodHeader, DARK_HEADER);

  if (topProducts.length === 0) {
    const emptyRow = summarySheet.addRow(['-', 'لا توجد مبيعات مسجلة في هذه الفترة', 0, 0, '0%']);
    styleDataRow(emptyRow, false, ['center', 'right', 'center', 'center', 'center']);
  } else {
    topProducts.forEach((p, idx) => {
      const r = summarySheet.addRow([
        idx + 1,
        p.name,
        p.count,
        Math.round(p.revenue),
        p.share,
      ]);
      styleDataRow(r, idx % 2 === 1, ['center', 'right', 'center', 'center', 'center']);
      r.getCell(3).numFmt = '#,##0';
      r.getCell(4).numFmt = '#,##0';
      r.getCell(4).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF047857' } };
    });
  }

  // ==========================================
  // Sheet 2: سجل الطلبات التفصيلي
  // ==========================================
  const ordersSheet = workbook.addWorksheet('سجل الطلبات التفصيلي', {
    views: [{ rightToLeft: true }],
  });

  ordersSheet.columns = [
    { key: 'order_number', width: 14 },
    { key: 'table_number', width: 14 },
    { key: 'date', width: 16 },
    { key: 'time', width: 14 },
    { key: 'items', width: 42 },
    { key: 'notes', width: 24 },
    { key: 'status', width: 16 },
    { key: 'payment', width: 16 },
    { key: 'total', width: 18 },
  ];

  // Title Banner on Sheet 2
  ordersSheet.mergeCells('A1:I1');
  const s2Title = ordersSheet.getCell('A1');
  s2Title.value = `سجل الطلبات التفصيلي - مطعم Eat it™ (${periodLabel})`;
  s2Title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_ORANGE } };
  s2Title.font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  s2Title.alignment = { vertical: 'middle', horizontal: 'center' };
  ordersSheet.getRow(1).height = 34;

  const ordersHeader = ordersSheet.addRow([
    'رقم الطلب',
    'رقم الطاولة',
    'التاريخ',
    'الوقت',
    'الأصناف المطلوبة',
    'الملاحظات',
    'حالة الطلب',
    'حالة السداد',
    'الإجمالي (ريال)',
  ]);
  styleHeaderRow(ordersHeader, DARK_HEADER);

  if (orders.length === 0) {
    const emptyOrd = ordersSheet.addRow(['-', '-', '-', '-', 'لا توجد طلبات مسجلة في هذه الفترة', '-', '-', '-', 0]);
    styleDataRow(emptyOrd, false, ['center', 'center', 'center', 'center', 'right', 'right', 'center', 'center', 'center']);
  } else {
    orders.forEach((o, idx) => {
      const oDate = new Date(o.created_at);
      const dStr = oDate.toLocaleDateString('en-GB');
      const tStr = oDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      const itemsText = (o.order_items || [])
        .map((i) => `${i.quantity}× ${i.product_name}`)
        .join(' ، ') || '-';
      const payArabic = o.payment_status === 'paid' ? 'مدفوع' : 'غير مدفوع';
      const statusArabic = getArabicStatus(o.status);

      const r = ordersSheet.addRow([
        `#${o.order_number}`,
        o.table_number || '-',
        dStr,
        tStr,
        itemsText,
        o.notes || '-',
        statusArabic,
        payArabic,
        Math.round(Number(o.total) || 0),
      ]);

      styleDataRow(r, idx % 2 === 1, [
        'center',
        'center',
        'center',
        'center',
        'right',
        'right',
        'center',
        'center',
        'center',
      ]);

      // Dynamic row height if multiple items wrap
      const estimatedLines = Math.max(1, Math.ceil(itemsText.length / 36));
      r.height = Math.max(24, estimatedLines * 18);

      r.getCell(9).numFmt = '#,##0';
      r.getCell(9).font = { name: 'Arial', size: 10, bold: true, color: { argb: BRAND_ORANGE } };

      // Color code payment status
      r.getCell(8).font = {
        name: 'Arial',
        size: 10,
        bold: true,
        color: { argb: o.payment_status === 'paid' ? 'FF047857' : 'FFDC2626' },
      };
    });

    // Total Footer Row
    const totalSum = orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
    const footerRow = ordersSheet.addRow([
      'الإجمالي',
      `${orders.length} طلب`,
      '',
      '',
      '',
      '',
      '',
      '',
      Math.round(totalSum),
    ]);
    footerRow.height = 28;
    footerRow.eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBHEADER_BG } };
      cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FF111827' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = THIN_BORDER;
    });
    footerRow.getCell(9).numFmt = '#,##0';
    footerRow.getCell(9).font = { name: 'Arial', size: 12, bold: true, color: { argb: BRAND_ORANGE } };
  }

  // Generate buffer & trigger download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `EatIt-Report-${now.toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
