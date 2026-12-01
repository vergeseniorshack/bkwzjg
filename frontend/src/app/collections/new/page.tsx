// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '../../../components/layout/AppLayout';
import api from '../../../lib/api';
import { Trader, Resale } from '../../../types';
import { formatCurrency, formatDate } from '../../../lib/formatters';
import { HandCoins, ArrowLeft, Check, AlertCircle } from 'lucide-react';

export default function NewCollectionPage() {
  const router = useRouter();
  const [traders, setTraders] = useState<Trader[]>([]);
  const [pendingResales, setPendingResales] = useState<Resale[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [collectionDate, setCollectionDate] = useState(new Date().toISOString().slice(0, 10));
  const [traderId, setTraderId] = useState('');
  const [resaleId, setResaleId] = useState('');
  const [amountCollected, setAmountCollected] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchTraders = async () => {
      try {
        const res: any = await api.get('/traders');
        setTraders(res || []);
        if (res?.length > 0) {
          setTraderId(String(res[0].id));
          fetchPendingResales(res[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchTraders();
  }, []);

  const fetchPendingResales = async (tId: number | string) => {
    try {
      const res: any = await api.get(`/resales/by-trader/${tId}/pending`);
      setPendingResales(res || []);
      if (res?.length > 0) {
        setResaleId(String(res[0].id));
        setAmountCollected(String(res[0].remainingReceivable));
      } else {
        setResaleId('');
        setAmountCollected('0');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTraderChange = (newTraderId: string) => {
    setTraderId(newTraderId);
    fetchPendingResales(newTraderId);
  };

  const handleResaleChange = (newResaleId: string) => {
    setResaleId(newResaleId);
    const found = pendingResales.find((r) => String(r.id) === newResaleId);
    if (found) {
      setAmountCollected(String(found.remainingReceivable));
    }
  };

  const selectedResale = pendingResales.find((r) => String(r.id) === String(resaleId));
  const numCollected = parseFloat(amountCollected) || 0;
  const currentReceivable = selectedResale?.remainingReceivable || 0;
  const newRemainingDebt = Math.max(0, Math.round((currentReceivable - numCollected) * 100) / 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!traderId || !resaleId || numCollected <= 0) {
      setError('Please select a trader, open resale invoice, and enter a valid collection amount (> 0)');
      return;
    }

    if (numCollected > currentReceivable) {
      setError(`Amount collected ($${numCollected}) exceeds remaining balance ($${currentReceivable}) on invoice.`);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.post('/collections', {
        collectionDate: new Date(collectionDate).toISOString(),
        traderId: Number(traderId),
        resaleId: Number(resaleId),
        amountCollected: numCollected,
        paymentMethod,
        referenceNumber: referenceNumber.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      router.push('/collections');
    } catch (err: any) {
      setError(err.message || 'Failed to record debt collection');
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
            href="/collections"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Record Debt Recovery / Collection</h1>
            <p className="text-xs text-slate-400">Apply cash inflow to open trader invoices and update receivable ledgers</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Collection Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Collection Date *</label>
              <input
                type="date"
                required
                value={collectionDate}
                onChange={(e) => setCollectionDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Payment Method *</label>
              <select
                required
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer / Wire</option>
                <option value="Check">Check</option>
              </select>
            </div>

            {/* Trader */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Trader (Paying Buyer) *</label>
              <select
                required
                value={traderId}
                onChange={(e) => handleTraderChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {traders.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Total Debt: {formatCurrency(t.totalOutstanding)})
                  </option>
                ))}
              </select>
            </div>

            {/* Open Resale Invoice Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Open Resale Invoice to Settle *
              </label>
              {pendingResales.length === 0 ? (
                <p className="text-xs text-amber-400 py-2.5">No outstanding receivables for this trader.</p>
              ) : (
                <select
                  required
                  value={resaleId}
                  onChange={(e) => handleResaleChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {pendingResales.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.invoiceNumber || `SO #${r.id}`} - {formatDate(r.saleDate)} (Due: {formatCurrency(r.remainingReceivable)})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Amount Collected */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Amount Collected ($) *</label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                placeholder="e.g. 5000"
                value={amountCollected}
                onChange={(e) => setAmountCollected(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-emerald-400 font-bold text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
              />
            </div>

            {/* Transaction Ref # */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Receipt / Transaction Ref #</label>
              <input
                type="text"
                placeholder="e.g. WIRE-NOOR-88219 or CASH-REC-01"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
              />
            </div>

            {/* Notes */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Remarks</label>
              <textarea
                rows={2}
                placeholder="e.g. Partial wire settlement received in commercial account"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Balance Computation Box */}
          {selectedResale && (
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Target Invoice Initial Value:</span>
                <span className="font-semibold text-white font-mono">{formatCurrency(selectedResale.totalValue)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Current Outstanding Receivable:</span>
                <span className="font-bold text-amber-400 font-mono">{formatCurrency(currentReceivable)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-medium">Payment Collected Now:</span>
                <span className="font-extrabold text-emerald-400 font-mono">-{formatCurrency(numCollected)}</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
                <span className="text-slate-200 font-bold">New Remaining Balance On Invoice:</span>
                <span
                  className={`font-mono text-base font-extrabold ${
                    newRemainingDebt === 0 ? 'text-emerald-400' : 'text-teal-400'
                  }`}
                >
                  {formatCurrency(newRemainingDebt)} {newRemainingDebt === 0 ? '(SETTLED IN FULL)' : ''}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/collections"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || pendingResales.length === 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-900/30 transition-all hover:shadow disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{loading ? 'Processing...' : 'Record Collection'}</span>
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
