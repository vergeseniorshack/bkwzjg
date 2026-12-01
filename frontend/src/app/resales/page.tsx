// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/shared/Badge';
import { Modal } from '../../components/shared/Modal';
import api from '../../lib/api';
import { Resale, Trader, Category } from '../../types';
import { formatCurrency, formatNumber, formatDate } from '../../lib/formatters';
import {
  BadgeDollarSign,
  Plus,
  Search,
  Filter,
  RefreshCw,
  HandCoins,
  Trash2,
  AlertTriangle,
  Receipt,
  Boxes,
} from 'lucide-react';

export default function ResalesPage() {
  const router = useRouter();
  const [resales, setResales] = useState<Resale[]>([]);
  const [traders, setTraders] = useState<Trader[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [traderFilter, setTraderFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [availableStock, setAvailableStock] = useState<number | null>(null);
  const [checkingStock, setCheckingStock] = useState(false);

  const [formData, setFormData] = useState({
    traderId: '',
    categoryId: '',
    quantity: '',
    unitPrice: '',
    amountReceived: '',
    saleDate: new Date().toISOString().slice(0, 10),
    invoiceNumber: '',
    notes: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [rRes, tRes, cRes]: any = await Promise.all([
        api.get('/resales'),
        api.get('/traders'),
        api.get('/categories'),
      ]);
      setResales(rRes || []);
      setTraders(tRes || []);
      setCategories(cRes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load resales');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // When category changes in modal, check stock
  const handleCategoryChange = async (categoryIdStr: string) => {
    setFormData((prev) => ({ ...prev, categoryId: categoryIdStr }));
    if (!categoryIdStr) {
      setAvailableStock(null);
      return;
    }
    try {
      setCheckingStock(true);
      const res: any = await api.get(`/resales/stock-check/${categoryIdStr}`);
      setAvailableStock(res.availableStock);
    } catch (err) {
      console.error(err);
    } finally {
      setCheckingStock(false);
    }
  };

  // Computations
  const qty = parseFloat(formData.quantity) || 0;
  const price = parseFloat(formData.unitPrice) || 0;
  const totalVal = qty * price;
  const received = parseFloat(formData.amountReceived) || 0;
  const receivable = Math.max(0, totalVal - received);

  const selectedTrader = traders.find((t) => t.id === parseInt(formData.traderId));
  const isOverCredit =
    selectedTrader &&
    selectedTrader.creditLimit &&
    selectedTrader.creditLimit > 0 &&
    (selectedTrader.totalOutstanding || 0) + receivable > selectedTrader.creditLimit;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.traderId || !formData.categoryId || qty <= 0 || price <= 0) {
      setFormError('Please select a trader, category, and enter quantity and price > 0.');
      return;
    }

    if (availableStock !== null && qty > availableStock) {
      setFormError(
        `Insufficient stock: requested ${qty} exceeds available ${availableStock} in inventory.`,
      );
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/resales', {
        traderId: parseInt(formData.traderId),
        categoryId: parseInt(formData.categoryId),
        quantity: qty,
        unitPrice: price,
        amountReceived: received,
        saleDate: formData.saleDate ? new Date(formData.saleDate).toISOString() : new Date().toISOString(),
        invoiceNumber: formData.invoiceNumber || undefined,
        notes: formData.notes || undefined,
      });

      setIsModalOpen(false);
      setFormData({
        traderId: '',
        categoryId: '',
        quantity: '',
        unitPrice: '',
        amountReceived: '',
        saleDate: new Date().toISOString().slice(0, 10),
        invoiceNumber: '',
        notes: '',
      });
      setAvailableStock(null);
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create resale');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this sales transaction?')) return;
    try {
      await api.delete(`/resales/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete resale');
    }
  };

  const filteredResales = resales.filter((r) => {
    const matchesSearch =
      (r.trader?.name && r.trader.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.category?.name && r.category.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (r.invoiceNumber && r.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter ? r.paymentStatus === statusFilter : true;
    const matchesTrader = traderFilter ? r.traderId.toString() === traderFilter : true;
    return matchesSearch && matchesStatus && matchesTrader;
  });

  const totalSalesSum = resales.reduce((acc, r) => acc + r.totalValue, 0);
  const totalReceivablesSum = resales.reduce((acc, r) => acc + r.remainingReceivable, 0);

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <BadgeDollarSign className="h-6 w-6 text-teal-400" />
            Resales Ledger (Wholesale Outflow)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dispatch refined inventory to buyers/traders with real-time stock validation and credit control.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-md shadow-teal-950 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>New Resale</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Resales Value</p>
          <h3 className="text-xl font-bold text-white mt-1">{formatCurrency(totalSalesSum)}</h3>
          <span className="text-[11px] text-slate-400">{resales.length} wholesale orders</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Received Upfront</p>
          <h3 className="text-xl font-bold text-emerald-400 mt-1">
            {formatCurrency(totalSalesSum - totalReceivablesSum)}
          </h3>
          <span className="text-[11px] text-emerald-500/80">Collected upon dispatch</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Trader Debt Receivables</p>
          <h3 className="text-xl font-bold text-teal-400 mt-1">{formatCurrency(totalReceivablesSum)}</h3>
          <span className="text-[11px] text-teal-500/80">Pending recovery</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search trader, category, invoice..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <select
            value={traderFilter}
            onChange={(e) => setTraderFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Traders / Buyers</option>
            {traders.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PARTIAL">Partial</option>
            <option value="PENDING">Pending</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Resales Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Date & Invoice</th>
                <th className="px-4 py-3.5">Trader / Buyer</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Quantity</th>
                <th className="px-4 py-3.5 text-right">Unit Price</th>
                <th className="px-4 py-3.5 text-right font-bold text-white">Total Value</th>
                <th className="px-4 py-3.5 text-right">Received</th>
                <th className="px-4 py-3.5 text-right">Receivable</th>
                <th className="px-4 py-3.5 text-center">Payment</th>
                <th className="px-4 py-3.5 text-center">Collect Debt</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={11} className="px-5 py-8 text-center text-slate-500">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                    Loading sales transactions...
                  </td>
                </tr>
              ) : filteredResales.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-5 py-8 text-center text-slate-500">
                    No resale transactions found
                  </td>
                </tr>
              ) : (
                filteredResales.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-850/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-white">{formatDate(r.saleDate)}</p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {r.invoiceNumber || `SO #${r.id}`}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-200">{r.trader?.name || '-'}</p>
                      <p className="text-[10px] text-slate-500">{r.trader?.phone || ''}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-teal-300 font-medium text-[11px]">
                        {r.category?.name || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-semibold text-slate-200">
                      {formatNumber(r.quantity)} {r.category?.unitOfMeasure}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-slate-300">
                      {formatCurrency(r.unitPrice)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-bold text-white">
                      {formatCurrency(r.totalValue)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-emerald-400">
                      {formatCurrency(r.amountReceived)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-teal-400 font-bold">
                      {formatCurrency(r.remainingReceivable)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge status={r.paymentStatus} />
                    </td>
                    <td className="px-4 py-4 text-center">
                      {r.remainingReceivable > 0 ? (
                        <Link
                          href={`/collections?traderId=${r.traderId}&resaleId=${r.id}`}
                          className="inline-flex items-center gap-1 text-[11px] text-indigo-300 hover:text-white font-semibold bg-indigo-950/60 hover:bg-indigo-600 border border-indigo-700 px-2.5 py-1 rounded-full transition-all"
                        >
                          <HandCoins className="h-3 w-3" />
                          Collect
                        </Link>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-semibold">Fully Settled</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                        title="Delete Resale"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Resale Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record New Resale (Wholesale Outflow)"
        subtitle="Sell refined commodity stock to a buyer and record upfront payments"
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Trader / Buyer <span className="text-rose-400">*</span>
              </label>
              <select
                required
                value={formData.traderId}
                onChange={(e) => setFormData({ ...formData, traderId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select Trader</option>
                {traders.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Credit: {formatCurrency(t.creditLimit || 0)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category to Sell <span className="text-rose-400">*</span>
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.unitOfMeasure})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Stock Availability Indicator */}
          {formData.categoryId && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Available Stock in Inventory:</span>
              <span className="font-bold font-mono text-teal-400 text-sm">
                {checkingStock ? (
                  'Checking...'
                ) : availableStock !== null ? (
                  `${formatNumber(availableStock)} units`
                ) : (
                  '-'
                )}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Quantity <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0.001"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="e.g. 10"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Unit Price ($) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                placeholder="e.g. 1500"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Amount Received Upfront ($)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={formData.amountReceived}
                onChange={(e) => setFormData({ ...formData, amountReceived: e.target.value })}
                placeholder="e.g. 5000"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Auto Calculation Preview Banner */}
          <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase">Total Sales Value</span>
              <p className="font-bold text-white text-sm">{formatCurrency(totalVal)}</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase">Received Upfront</span>
              <p className="font-bold text-emerald-400 text-sm">{formatCurrency(received)}</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase">Trader Receivable Debt</span>
              <p className="font-bold text-teal-400 text-sm">{formatCurrency(receivable)}</p>
            </div>
          </div>

          {isOverCredit && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Warning: This sale will exceed trader's credit limit of{' '}
                {formatCurrency(selectedTrader?.creditLimit || 0)}.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Sale Date</label>
              <input
                type="date"
                value={formData.saleDate}
                onChange={(e) => setFormData({ ...formData, saleDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Sales Invoice / SO #
              </label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                placeholder="e.g. RESALE-2026-003"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Terms / Notes</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. 30-day payment term, warehouse delivery batch..."
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-950 transition-all flex items-center gap-1.5"
            >
              {submitting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Save Wholesale Resale</span>
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
