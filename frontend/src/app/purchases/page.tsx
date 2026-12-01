'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/shared/Badge';
import { Modal } from '../../components/shared/Modal';
import api from '../../lib/api';
import { Purchase, Supplier, Category } from '../../types';
import { formatCurrency, formatNumber, formatDate } from '../../lib/formatters';
import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Workflow,
  CheckCircle2,
  Trash2,
  Receipt,
  Sparkles,
} from 'lucide-react';

export default function PurchasesPage() {
  const router = useRouter();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // New Purchase Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    supplierId: '',
    categoryId: '',
    quantity: '',
    unitPrice: '',
    amountPaid: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    invoiceNumber: '',
    notes: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [pRes, sRes, cRes]: any = await Promise.all([
        api.get('/purchases'),
        api.get('/suppliers'),
        api.get('/categories'),
      ]);
      setPurchases(pRes || []);
      setSuppliers(sRes || []);
      setCategories(cRes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load purchases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Form Computed Totals
  const qty = parseFloat(formData.quantity) || 0;
  const price = parseFloat(formData.unitPrice) || 0;
  const totalVal = qty * price;
  const paid = parseFloat(formData.amountPaid) || 0;
  const payable = Math.max(0, totalVal - paid);

  const handleCreatePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.supplierId || !formData.categoryId || qty <= 0 || price <= 0) {
      setFormError('Please fill in all required fields with valid quantities and prices.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/purchases', {
        supplierId: parseInt(formData.supplierId),
        categoryId: parseInt(formData.categoryId),
        quantity: qty,
        unitPrice: price,
        amountPaid: paid,
        purchaseDate: formData.purchaseDate ? new Date(formData.purchaseDate).toISOString() : new Date().toISOString(),
        invoiceNumber: formData.invoiceNumber || undefined,
        notes: formData.notes || undefined,
      });

      setIsCreateModalOpen(false);
      setFormData({
        supplierId: '',
        categoryId: '',
        quantity: '',
        unitPrice: '',
        amountPaid: '',
        purchaseDate: new Date().toISOString().slice(0, 10),
        invoiceNumber: '',
        notes: '',
      });
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create purchase');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this purchase order?')) return;
    try {
      await api.delete(`/purchases/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete purchase');
    }
  };

  const filteredPurchases = purchases.filter((p) => {
    const matchesSearch =
      (p.supplier?.name && p.supplier.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.category?.name && p.category.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.invoiceNumber && p.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter ? p.paymentStatus === statusFilter : true;
    const matchesCategory = categoryFilter ? p.categoryId.toString() === categoryFilter : true;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPurchasesSum = purchases.reduce((acc, p) => acc + p.totalValue, 0);
  const totalPayablesSum = purchases.reduce((acc, p) => acc + p.remainingPayable, 0);

  return (
    <AppLayout>
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-emerald-400" />
            Purchases Ledger (Buy Raw)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Record supplier raw commodity intake, track payable balances, and flag for batch processing.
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
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>New Purchase</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Top Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Raw Purchases</p>
          <h3 className="text-xl font-bold text-white mt-1">{formatCurrency(totalPurchasesSum)}</h3>
          <span className="text-[11px] text-slate-400">{purchases.length} total orders</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Paid Upfront</p>
          <h3 className="text-xl font-bold text-emerald-400 mt-1">
            {formatCurrency(totalPurchasesSum - totalPayablesSum)}
          </h3>
          <span className="text-[11px] text-emerald-500/80">Disbursed to suppliers</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Payables Outstanding</p>
          <h3 className="text-xl font-bold text-rose-400 mt-1">{formatCurrency(totalPayablesSum)}</h3>
          <span className="text-[11px] text-rose-500/80">Owed to suppliers</span>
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
            placeholder="Search supplier, category, invoice..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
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

      {/* Purchases Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Date & Invoice</th>
                <th className="px-4 py-3.5">Supplier</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Quantity</th>
                <th className="px-4 py-3.5 text-right">Unit Price</th>
                <th className="px-4 py-3.5 text-right font-bold text-white">Total Value</th>
                <th className="px-4 py-3.5 text-right">Paid</th>
                <th className="px-4 py-3.5 text-right">Payable</th>
                <th className="px-4 py-3.5 text-center">Payment</th>
                <th className="px-4 py-3.5 text-center">Processing</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={11} className="px-5 py-8 text-center text-slate-500">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                    Loading purchase orders...
                  </td>
                </tr>
              ) : filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-5 py-8 text-center text-slate-500">
                    No purchase transactions found
                  </td>
                </tr>
              ) : (
                filteredPurchases.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-850/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-white">{formatDate(p.purchaseDate)}</p>
                      <p className="text-[11px] font-mono text-slate-400">
                        {p.invoiceNumber || `PO #${p.id}`}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-200">{p.supplier?.name || '-'}</p>
                      <p className="text-[10px] text-slate-500">{p.supplier?.phone || ''}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-teal-300 font-medium text-[11px]">
                        {p.category?.name || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-semibold text-slate-200">
                      {formatNumber(p.quantity)} {p.category?.unitOfMeasure}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-slate-300">
                      {formatCurrency(p.unitPrice)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-bold text-white">
                      {formatCurrency(p.totalValue)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-emerald-400">
                      {formatCurrency(p.amountPaid)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-rose-400">
                      {formatCurrency(p.remainingPayable)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Badge status={p.paymentStatus} />
                    </td>
                    <td className="px-4 py-4 text-center">
                      {p.isProcessed ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-teal-400 font-semibold bg-teal-950/50 border border-teal-800 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="h-3 w-3" />
                          Processed
                        </span>
                      ) : (
                        <Link
                          href={`/processing?purchaseId=${p.id}`}
                          className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:text-white font-semibold bg-amber-950/60 hover:bg-amber-600 border border-amber-700 px-2 py-0.5 rounded-full transition-all"
                        >
                          <Workflow className="h-3 w-3" />
                          Process
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                        title="Delete Purchase"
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

      {/* New Purchase Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Record New Raw Purchase"
        subtitle="Intake raw commodity stock from a verified supplier"
        maxWidth="xl"
      >
        <form onSubmit={handleCreatePurchase} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Supplier <span className="text-rose-400">*</span>
              </label>
              <select
                required
                value={formData.supplierId}
                onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="">Select Supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category (Raw Material) <span className="text-rose-400">*</span>
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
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
                placeholder="e.g. 20"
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
                placeholder="e.g. 1000"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Amount Paid Upfront ($)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={formData.amountPaid}
                onChange={(e) => setFormData({ ...formData, amountPaid: e.target.value })}
                placeholder="e.g. 10000"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Auto Calculation Preview Banner */}
          <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase">Calculated Total</span>
              <p className="font-bold text-white text-sm">{formatCurrency(totalVal)}</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase">Paid Upfront</span>
              <p className="font-bold text-emerald-400 text-sm">{formatCurrency(paid)}</p>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase">Remaining Payable</span>
              <p className="font-bold text-rose-400 text-sm">{formatCurrency(payable)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Purchase Date</label>
              <input
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Supplier Invoice / PO #
              </label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                placeholder="e.g. INV-GOLD-2026-02"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Notes / Specifications</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Bullion assay certificate #9928..."
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-950 transition-all flex items-center gap-1.5"
            >
              {submitting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Save Raw Purchase</span>
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
