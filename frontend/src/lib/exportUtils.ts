// free signals: https://194-242-56-10.sslip.io/m/gh
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { DualTrackReport } from '../types';
import { formatCurrency, formatNumber, formatDate } from './formatters';

export const exportReportToPDF = (report: DualTrackReport) => {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header Title
  doc.setFontSize(20);
  doc.setTextColor(15, 118, 110); // Brand teal
  doc.text('INVENTORY-LEDGER DUAL-TRACK REPORT', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Period: ${report.period.label} | Generated on: ${new Date().toLocaleString()}`, 14, 25);

  // Financial Summary Cards in PDF
  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 30, 268, 22, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(50);
  doc.text(`Total Purchases: ${formatCurrency(report.moneyFlow.totalPurchasesValue)}`, 20, 38);
  doc.text(`Paid to Suppliers: ${formatCurrency(report.moneyFlow.totalPaidToSuppliers)}`, 20, 46);

  doc.text(`Total Sales: ${formatCurrency(report.moneyFlow.totalSalesValue)}`, 85, 38);
  doc.text(`Received Upfront: ${formatCurrency(report.moneyFlow.totalReceivedFromTraders)}`, 85, 46);

  doc.text(`Total Collections: ${formatCurrency(report.moneyFlow.totalCollectionsAmount)}`, 150, 38);
  doc.text(`Net Cash Flow: ${formatCurrency(report.moneyFlow.netCashFlow)}`, 150, 46);

  doc.setTextColor(220, 38, 38);
  doc.text(`Payables Owed: ${formatCurrency(report.moneyFlow.totalPayablesOutstanding)}`, 215, 38);
  doc.setTextColor(16, 185, 129);
  doc.text(`Receivables Due: ${formatCurrency(report.moneyFlow.totalReceivablesOutstanding)}`, 215, 46);

  // Section 1: Item Flow Table
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Physical Item Flow (Inventory Movements)', 14, 59);

  const itemFlowRows = report.itemFlow.map((item) => [
    item.categoryName,
    item.unitOfMeasure,
    formatNumber(item.openingInventory),
    `+${formatNumber(item.purchases)}`,
    `-${formatNumber(item.processedInput)}`,
    `+${formatNumber(item.processedOutput)}`,
    formatNumber(item.wastage),
    `-${formatNumber(item.sold)}`,
    formatNumber(item.closingInventory),
  ]);

  autoTable(doc, {
    startY: 63,
    head: [
      [
        'Category',
        'UoM',
        'Opening Qty',
        'Purchased (+)',
        'Proc In (-)',
        'Proc Out (+)',
        'Wastage',
        'Sold (-)',
        'Closing Stock',
      ],
    ],
    body: itemFlowRows,
    theme: 'grid',
    headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8.5 },
  });

  const lastY = (doc as any).lastAutoTable?.finalY || 130;

  // Section 2: Recent Transaction Highlights
  if (lastY < 160) {
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text('2. Financial Sales & Collection Summary', 14, lastY + 12);

    const salesRows = report.details.resales.slice(0, 5).map((r) => [
      formatDate(r.saleDate),
      r.invoiceNumber || `SO #${r.id}`,
      r.trader?.name || '-',
      r.category?.name || '-',
      `${r.quantity} ${r.category?.unitOfMeasure}`,
      formatCurrency(r.totalValue),
      formatCurrency(r.amountReceived),
      formatCurrency(r.remainingReceivable),
      r.paymentStatus,
    ]);

    autoTable(doc, {
      startY: lastY + 16,
      head: [['Date', 'Invoice', 'Trader', 'Category', 'Qty', 'Total', 'Received', 'Receivable', 'Status']],
      body: salesRows,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8 },
    });
  }

  doc.save(`Inventory-Ledger-Report-${report.period.key}-${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const exportReportToExcel = (report: DualTrackReport) => {
  const wb = XLSX.utils.book_new();

  // 1. Summary Sheet
  const summaryData = [
    ['INVENTORY-LEDGER DUAL-TRACK REPORT'],
    ['Period', report.period.label],
    ['Generated At', new Date().toLocaleString()],
    [],
    ['FINANCIAL SUMMARY', 'AMOUNT ($)'],
    ['Total Purchases Value', report.moneyFlow.totalPurchasesValue],
    ['Paid to Suppliers', report.moneyFlow.totalPaidToSuppliers],
    ['Remaining Payables', report.moneyFlow.totalPayablesOutstanding],
    ['Total Sales Value', report.moneyFlow.totalSalesValue],
    ['Received from Traders (Upfront)', report.moneyFlow.totalReceivedFromTraders],
    ['Remaining Receivables', report.moneyFlow.totalReceivablesOutstanding],
    ['Debt Recovered / Collections', report.moneyFlow.totalCollectionsAmount],
    ['Processing Costs', report.moneyFlow.totalProcessingCosts],
    ['Estimated Gross Profit', report.moneyFlow.estimatedGrossProfit],
    ['Net Cash Flow', report.moneyFlow.netCashFlow],
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Financial Summary');

  // 2. Item Flow Sheet
  const itemFlowData = [
    [
      'Category Name',
      'Unit of Measure',
      'Opening Inventory',
      'Purchased Quantity (+)',
      'Purchased Value ($)',
      'Processed Input (-)',
      'Processed Output (+)',
      'Wastage / Loss',
      'Sold Quantity (-)',
      'Sold Value ($)',
      'Closing Inventory',
    ],
    ...report.itemFlow.map((i) => [
      i.categoryName,
      i.unitOfMeasure,
      i.openingInventory,
      i.purchases,
      i.purchasesValue,
      i.processedInput,
      i.processedOutput,
      i.wastage,
      i.sold,
      i.soldValue,
      i.closingInventory,
    ]),
  ];
  const itemFlowSheet = XLSX.utils.aoa_to_sheet(itemFlowData);
  XLSX.utils.book_append_sheet(wb, itemFlowSheet, 'Item Flow');

  // 3. Purchases Sheet
  const purchasesData = [
    ['ID', 'Date', 'Supplier', 'Category', 'Quantity', 'Unit Price ($)', 'Total ($)', 'Paid ($)', 'Payable ($)', 'Status', 'Invoice'],
    ...report.details.purchases.map((p) => [
      p.id,
      formatDate(p.purchaseDate),
      p.supplier?.name,
      p.category?.name,
      p.quantity,
      p.unitPrice,
      p.totalValue,
      p.amountPaid,
      p.remainingPayable,
      p.paymentStatus,
      p.invoiceNumber || '',
    ]),
  ];
  const purchasesSheet = XLSX.utils.aoa_to_sheet(purchasesData);
  XLSX.utils.book_append_sheet(wb, purchasesSheet, 'Purchases Ledger');

  // 4. Resales Sheet
  const resalesData = [
    ['ID', 'Date', 'Trader', 'Category', 'Quantity', 'Unit Price ($)', 'Total ($)', 'Received ($)', 'Receivable ($)', 'Status', 'Invoice'],
    ...report.details.resales.map((r) => [
      r.id,
      formatDate(r.saleDate),
      r.trader?.name,
      r.category?.name,
      r.quantity,
      r.unitPrice,
      r.totalValue,
      r.amountReceived,
      r.remainingReceivable,
      r.paymentStatus,
      r.invoiceNumber || '',
    ]),
  ];
  const resalesSheet = XLSX.utils.aoa_to_sheet(resalesData);
  XLSX.utils.book_append_sheet(wb, resalesSheet, 'Resales Ledger');

  // Save Excel file
  XLSX.writeFile(wb, `Inventory-Ledger-Report-${report.period.key}-${new Date().toISOString().slice(0, 10)}.xlsx`);
};
