// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/shared/Badge';
import api from '../../lib/api';
import { DualTrackReport, Category } from '../../types';
import { formatCurrency, formatNumber, formatDate } from '../../lib/formatters';
import { exportReportToPDF, exportReportToExcel } from '../../lib/exportUtils';
import {
  FileBarChart2,
  Download,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Calendar,
  DollarSign,
  Boxes,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Workflow,
  HandCoins,
} from 'lucide-react';

export default function ReportsPage() {
  const [report, setReport] = useState<DualTrackReport | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [periodKey, setPeriodKey] = useState('ALL');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError(null);
      const params: any = {};
      if (periodKey !== 'CUSTOM') {
        params.period = periodKey;
      } else {
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      }
      if (selectedCategoryId) params.categoryId = parseInt(selectedCategoryId);

      const [rRes, cRes]: any = await Promise.all([
        api.get('/reports', { params }),
        api.get('/categories'),
      ]);

      setReport(rRes);
      setCategories(cRes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate dual-track report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [periodKey, selectedCategoryId]);

  const handleExportPDF = () => {
    if (!report) return;
    try {
      exportReportToPDF(report);
    } catch (err) {
      console.error(err);
      alert('Error generating PDF report');
    }
  };

  const handleExportExcel = () => {
    if (!report) return;
    try {
      exportReportToExcel(report);
    } catch (err) {
      console.error(err);
      alert('Error generating Excel report');
    }
  };

  return (
    <AppLayout>
      {/* Page Header & Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <FileBarChart2 className="h-6 w-6 text-teal-400" />
            Dual-Track Trading & Accounting Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Simultaneous physical commodity balance sheet + financial money flow audit with instant export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={fetchReport}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Recalculate</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={!report}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-950 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>Export PDF</span>
          </button>

          <button
            onClick={handleExportExcel}
            disabled={!report}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Period Filter Strip */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-xs text-slate-400 font-semibold mr-1 flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-teal-400" />
            Period:
          </span>
          {[
            { key: 'ALL', label: 'All Time' },
            { key: 'THIS_MONTH', label: 'This Month' },
            { key: 'LAST_MONTH', label: 'Last Month' },
            { key: 'THIS_QUARTER', label: 'This Quarter' },
            { key: 'CUSTOM', label: 'Custom Date' },
          ].map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriodKey(p.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                periodKey === p.key
                  ? 'bg-teal-500 text-slate-950 shadow-sm font-bold'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {periodKey === 'CUSTOM' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2.5 py-1 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white"
              />
              <span className="text-slate-500 text-xs">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2.5 py-1 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white"
              />
              <button
                onClick={fetchReport}
                className="px-2.5 py-1 text-xs rounded-lg bg-teal-600 text-white font-semibold"
              >
                Apply
              </button>
            </div>
          )}

          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* TRACK 1: Financial Money Flow Ledger */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold text-xs border border-teal-500/30">
              1
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Financial Money Flow Ledger</h2>
              <p className="text-xs text-slate-400">Total turnover, realized cash, debts, and calculated margins</p>
            </div>
          </div>
          {report?.period && (
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-slate-800 text-teal-300 border border-slate-700">
              {report.period.label}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Purchases Value</p>
            <h3 className="text-xl font-bold text-white mt-1">
              {formatCurrency(report?.moneyFlow.totalPurchasesValue ?? 0)}
            </h3>
            <div className="mt-2 text-[11px] flex justify-between text-slate-400 pt-2 border-t border-slate-800">
              <span>Paid: {formatCurrency(report?.moneyFlow.totalPaidToSuppliers ?? 0)}</span>
              <span className="text-rose-400 font-semibold">
                Due: {formatCurrency(report?.moneyFlow.totalPayablesOutstanding ?? 0)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Resales Value</p>
            <h3 className="text-xl font-bold text-white mt-1">
              {formatCurrency(report?.moneyFlow.totalSalesValue ?? 0)}
            </h3>
            <div className="mt-2 text-[11px] flex justify-between text-slate-400 pt-2 border-t border-slate-800">
              <span>Upfront: {formatCurrency(report?.moneyFlow.totalReceivedFromTraders ?? 0)}</span>
              <span className="text-teal-400 font-semibold">
                Due: {formatCurrency(report?.moneyFlow.totalReceivablesOutstanding ?? 0)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Gross Trading Margin</p>
            <h3 className="text-xl font-bold text-indigo-400 mt-1">
              {formatCurrency(report?.moneyFlow.estimatedGrossProfit ?? 0)}
            </h3>
            <div className="mt-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
              Processing fees: {formatCurrency(report?.moneyFlow.totalProcessingCosts ?? 0)}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Net Realized Cash Flow</p>
            <h3
              className={`text-xl font-bold mt-1 ${
                (report?.moneyFlow.netCashFlow || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(report?.moneyFlow.netCashFlow ?? 0)}
            </h3>
            <div className="mt-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800">
              Collections: +{formatCurrency(report?.moneyFlow.totalCollectionsAmount ?? 0)}
            </div>
          </div>
        </div>
      </div>

      {/* TRACK 2: Physical Commodity Flow Matrix */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs border border-amber-500/30">
              2
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Physical Commodity Flow Matrix</h2>
              <p className="text-xs text-slate-400">Inventory reconciliation by raw intake, batch conversion, and wholesale sell-through</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-5 py-3.5">Category Name</th>
                  <th className="px-4 py-3.5 text-center">Unit</th>
                  <th className="px-4 py-3.5 text-right">Opening Qty</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-emerald-400">Purchased (+)</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-amber-400">Proc In (-)</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-teal-400">Proc Out (+)</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-rose-400">Wastage / Loss</th>
                  <th className="px-4 py-3.5 text-right font-semibold text-indigo-400">Sold (-)</th>
                  <th className="px-4 py-3.5 text-right font-bold text-white">Closing Inventory</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-8 text-center text-slate-500">
                      <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                      Reconciling dual-track stock balances...
                    </td>
                  </tr>
                ) : !report?.itemFlow || report.itemFlow.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-8 text-center text-slate-500">
                      No inventory movements recorded in this period
                    </td>
                  </tr>
                ) : (
                  report.itemFlow.map((row) => (
                    <tr key={row.categoryId} className="hover:bg-slate-850/50 transition-colors">
                      <td className="px-5 py-4 font-bold text-white">{row.categoryName}</td>
                      <td className="px-4 py-4 text-center">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px]">
                          {row.unitOfMeasure}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-slate-400">
                        {formatNumber(row.openingInventory)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-emerald-400">
                        +{formatNumber(row.purchases)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-amber-400">
                        -{formatNumber(row.processedInput)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-teal-400">
                        +{formatNumber(row.processedOutput)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-rose-400">
                        {formatNumber(row.wastage)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono text-indigo-400">
                        -{formatNumber(row.sold)}
                      </td>
                      <td className="px-4 py-4 text-right font-mono font-bold text-white text-sm">
                        {formatNumber(row.closingInventory)} {row.unitOfMeasure}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
