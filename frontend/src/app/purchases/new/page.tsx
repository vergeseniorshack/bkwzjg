// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '../../../components/layout/AppLayout';
import api from '../../../lib/api';
import { Supplier, Category } from '../../../types';
import { formatCurrency } from '../../../lib/formatters';
import { ShoppingCart, ArrowLeft, Check, AlertCircle } from 'lucide-react';

export default function NewPurchasePage() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [supplierId, setSupplierId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [amountPaid, setAmountPaid] = useState('0');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const [sRes, cRes]: any = await Promise.all([api.get('/suppliers'), api.get('/categories')]);
        setSuppliers(sRes || []);
        setCategories(cRes || []);
        if (sRes?.length > 0) setSupplierId(String(sRes[0].id));
        if (cRes?.length > 0) setCategoryId(String(cRes[0].id));
      } catch (err) {
        console.error(err);
      }
    };
    fetchMasters();
  }, []);

  const numQty = parseFloat(quantity) || 0;
  const numPrice = parseFloat(unitPrice) || 0;
  const totalValue = Math.round(numQty * numPrice * 100) / 100;
  const numPaid = parseFloat(amountPaid) || 0;
  const remainingPayable = Math.max(0, Math.round((totalValue - numPaid) * 100) / 100);

  let paymentStatus = 'PENDING';
  if (numPaid >= totalValue && totalValue > 0) {
    paymentStatus = 'PAID';
  } else if (numPaid > 0) {
    paymentStatus = 'PARTIAL';
  }

  const selectedCategory = categories.find((c) => String(c.id) === String(categoryId));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId || !categoryId || numQty <= 0 || numPrice <= 0) {
      setError('Please fill in all required fields (Supplier, Category, Quantity, Unit Price)');
      return;
    }
    if (numPaid > totalValue) {
      setError(`Amount Paid ($${numPaid}) cannot exceed Total Value ($${totalValue})`);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.post('/purchases', {
        purchaseDate: new Date(purchaseDate).toISOString(),
        supplierId: Number(supplierId),
        categoryId: Number(categoryId),
        quantity: numQty,
        unitPrice: numPrice,
        amountPaid: numPaid,
        invoiceNumber: invoiceNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      router.push('/purchases');
    } catch (err: any) {
      setError(err.message || 'Failed to record purchase transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link
            href="/purchases"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Record Purchase Intake</h1>
            <p className="text-xs text-slate-400">Add physical inventory & record supplier accounts payable</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Purchase Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Purchase Date *</label>
              <input
                type="date"
                required
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Invoice Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Supplier Invoice / Ref #</label>
              <input
                type="text"
                placeholder="e.g. INV-GOLD-2026-01"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Supplier */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Supplier *</label>
              <select
                required
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.contactPerson ? `(${s.contactPerson})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Material Category *</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.unitOfMeasure})
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Quantity Purchased ({selectedCategory?.unitOfMeasure || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                placeholder="e.g. 20"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
              />
            </div>

            {/* Unit Price */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Unit Purchase Price ($/{selectedCategory?.unitOfMeasure || 'unit'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                required
                placeholder="e.g. 1000"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
              />
            </div>

            {/* Amount Paid Upfront */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Cash / Amount Paid Upfront ($)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono font-bold"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Enter 0 for full credit/pending, or partial amount paid immediately.
              </p>
            </div>

            {/* Notes */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Remarks / Batch Notes</label>
              <textarea
                rows={2}
                placeholder="e.g. Delivered by truck #90, warehouse bay A-4"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Calculation Box */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Purchase Value (Qty × Price):</span>
              <span className="font-extrabold text-white text-base font-mono">{formatCurrency(totalValue)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Amount Paid Immediately:</span>
              <span className="font-semibold text-emerald-400 font-mono">{formatCurrency(numPaid)}</span>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <span className="text-slate-300 font-semibold">Remaining Accounts Payable:</span>
              <span className="font-bold text-rose-400 text-base font-mono">{formatCurrency(remainingPayable)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Computed Payment Status:</span>
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                  paymentStatus === 'PAID'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : paymentStatus === 'PARTIAL'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800'
                }`}
              >
                {paymentStatus}
              </span>
            </div>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/purchases"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-900/30 transition-all hover:shadow disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{loading ? 'Saving...' : 'Record Purchase Batch'}</span>
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
