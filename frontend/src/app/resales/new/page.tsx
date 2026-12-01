// free signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '../../../components/layout/AppLayout';
import api from '../../../lib/api';
import { Trader, Category } from '../../../types';
import { formatCurrency, formatNumber } from '../../../lib/formatters';
import { BadgeDollarSign, ArrowLeft, Check, AlertCircle, AlertTriangle } from 'lucide-react';

export default function NewResalePage() {
  const router = useRouter();
  const [traders, setTraders] = useState<Trader[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form fields
  const [saleDate, setSaleDate] = useState(new Date().toISOString().slice(0, 10));
  const [traderId, setTraderId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [amountReceived, setAmountReceived] = useState('0');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Live stock check
  const [availableStock, setAvailableStock] = useState<number | null>(null);
  const [stockLoading, setStockLoading] = useState(false);

  useEffect(() => {
    const fetchMasters = async () => {
      try {
        const [tRes, cRes]: any = await Promise.all([api.get('/traders'), api.get('/categories')]);
        setTraders(tRes || []);
        setCategories(cRes || []);
        if (tRes?.length > 0) setTraderId(String(tRes[0].id));
        if (cRes?.length > 0) {
          setCategoryId(String(cRes[0].id));
          checkCategoryStock(cRes[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchMasters();
  }, []);

  const checkCategoryStock = async (catId: number | string) => {
    try {
      setStockLoading(true);
      const res: any = await api.get(`/resales/stock-check/${catId}`);
      setAvailableStock(res.availableStock ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setStockLoading(false);
    }
  };

  const handleCategoryChange = (newCatId: string) => {
    setCategoryId(newCatId);
    checkCategoryStock(newCatId);
  };

  const numQty = parseFloat(quantity) || 0;
  const numPrice = parseFloat(unitPrice) || 0;
  const totalValue = Math.round(numQty * numPrice * 100) / 100;
  const numReceived = parseFloat(amountReceived) || 0;
  const remainingReceivable = Math.max(0, Math.round((totalValue - numReceived) * 100) / 100);

  let paymentStatus = 'PENDING';
  if (numReceived >= totalValue && totalValue > 0) {
    paymentStatus = 'PAID';
  } else if (numReceived > 0) {
    paymentStatus = 'PARTIAL';
  }

  const selectedTrader = traders.find((t) => String(t.id) === String(traderId));
  const selectedCategory = categories.find((c) => String(c.id) === String(categoryId));
  const isInsufficientStock = availableStock !== null && numQty > availableStock;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!traderId || !categoryId || numQty <= 0 || numPrice <= 0) {
      setError('Please fill in all required fields (Trader, Category, Quantity, Unit Price)');
      return;
    }
    if (isInsufficientStock) {
      setError(`Cannot sell ${numQty} ${selectedCategory?.unitOfMeasure}. Only ${availableStock} is available in inventory.`);
      return;
    }
    if (numReceived > totalValue) {
      setError(`Amount Received ($${numReceived}) cannot exceed Total Value ($${totalValue})`);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.post('/resales', {
        saleDate: new Date(saleDate).toISOString(),
        traderId: Number(traderId),
        categoryId: Number(categoryId),
        quantity: numQty,
        unitPrice: numPrice,
        amountReceived: numReceived,
        invoiceNumber: invoiceNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      router.push('/resales');
    } catch (err: any) {
      setError(err.message || 'Failed to record resale transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3">
          <Link
            href="/resales"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Record Resale to Trader</h1>
            <p className="text-xs text-slate-400">Deduct inventory & record trade receivables and customer balances</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Stock warning notification if over capacity */}
        {isInsufficientStock && (
          <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 text-xs flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold">Insufficient Stock Prevention</p>
              <p className="text-[11px] text-rose-300">
                You are attempting to sell {numQty} {selectedCategory?.unitOfMeasure}, but current available inventory is only {availableStock} {selectedCategory?.unitOfMeasure}.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Sale Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Sale Date *</label>
              <input
                type="date"
                required
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            {/* Invoice / Reference Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Invoice / Sale Reference #</label>
              <input
                type="text"
                placeholder="e.g. RESALE-2026-001"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>

            {/* Trader */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Trader (Buyer) *</label>
              <select
                required
                value={traderId}
                onChange={(e) => setTraderId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              >
                {traders.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Outstanding Debt: {formatCurrency(t.totalOutstanding)})
                  </option>
                ))}
              </select>
            </div>

            {/* Material Category */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">Material Category *</label>
                {availableStock !== null && (
                  <span className={`text-[11px] font-mono font-bold ${availableStock <= 0 ? 'text-rose-400' : 'text-teal-400'}`}>
                    Stock: {formatNumber(availableStock)} {selectedCategory?.unitOfMeasure}
                  </span>
                )}
              </div>
              <select
                required
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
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
                Quantity Sold ({selectedCategory?.unitOfMeasure || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                placeholder="e.g. 10"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className={`w-full px-3.5 py-2.5 bg-slate-800 border rounded-xl text-white text-xs focus:ring-2 focus:outline-none font-mono ${
                  isInsufficientStock ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-700 focus:ring-teal-500'
                }`}
              />
            </div>

            {/* Unit Selling Price */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Unit Selling Price ($/{selectedCategory?.unitOfMeasure || 'unit'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                required
                placeholder="e.g. 1500"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none font-mono"
              />
            </div>

            {/* Cash Received Upfront */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Cash Received Upfront ($)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none font-mono font-bold"
              />
            </div>

            {/* Remarks */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Remarks / Payment Terms</label>
              <textarea
                rows={2}
                placeholder="e.g. 30-day payment terms agreed, delivery to Souk marketplace"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Calculation Box */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Sales Value (Qty × Selling Price):</span>
              <span className="font-extrabold text-white text-base font-mono">{formatCurrency(totalValue)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Amount Received Immediately:</span>
              <span className="font-semibold text-emerald-400 font-mono">{formatCurrency(numReceived)}</span>
            </div>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <span className="text-slate-300 font-semibold">Remaining Accounts Receivable:</span>
              <span className="font-bold text-teal-400 text-base font-mono">{formatCurrency(remainingReceivable)}</span>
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
              href="/resales"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || isInsufficientStock}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-lg shadow-teal-900/30 transition-all hover:shadow disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{loading ? 'Recording...' : 'Record Resale'}</span>
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
