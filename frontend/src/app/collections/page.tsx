// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/shared/Badge';
import { Modal } from '../../components/shared/Modal';
import api from '../../lib/api';
import { Collection, Trader, Resale } from '../../types';
import { formatCurrency, formatNumber, formatDate } from '../../lib/formatters';
import {
  HandCoins,
  Plus,
  Search,
  RefreshCw,
  CreditCard,
  Building2,
  Banknote,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

function CollectionsContent() {
  const searchParams = useSearchParams();
  const prefillTraderId = searchParams.get('traderId');
  const prefillResaleId = searchParams.get('resaleId');

  const [collections, setCollections] = useState<Collection[]>([]);
  const [traders, setTraders] = useState<Trader[]>([]);
  const [pendingResales, setPendingResales] = useState<Resale[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingResales, setLoadingResales] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [traderFilter, setTraderFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    traderId: prefillTraderId || '',
    resaleId: prefillResaleId || '',
    amountCollected: '',
    paymentMethod: 'Bank Transfer',
    referenceNumber: '',
    collectionDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [cRes, tRes]: any = await Promise.all([api.get('/collections'), api.get('/traders')]);
      setCollections(cRes || []);
      setTraders(tRes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load collections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch pending resales when trader changes in modal
  const fetchTraderPendingResales = async (traderIdStr: string) => {
    if (!traderIdStr) {
      setPendingResales([]);
      return;
    }
    try {
      setLoadingResales(true);
      const res: any = await api.get(`/resales/by-trader/${traderIdStr}/pending`);
      setPendingResales(res || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingResales(false);
    }
  };

  const handleTraderChange = (traderIdStr: string) => {
    setFormData({ ...formData, traderId: traderIdStr, resaleId: '' });
    fetchTraderPendingResales(traderIdStr);
  };

  // Prefill handling
  useEffect(() => {
    if (prefillTraderId) {
      setFormData((prev) => ({
        ...prev,
        traderId: prefillTraderId,
        resaleId: prefillResaleId || '',
      }));
      fetchTraderPendingResales(prefillTraderId);
      setIsModalOpen(true);
    }
  }, [prefillTraderId, prefillResaleId]);

  const selectedResale = pendingResales.find((r) => r.id === parseInt(formData.resaleId));

  const handleResaleSelect = (resaleIdStr: string) => {
    const match = pendingResales.find((r) => r.id === parseInt(resaleIdStr));
    setFormData({
      ...formData,
      resaleId: resaleIdStr,
      amountCollected: match ? match.remainingReceivable.toString() : '',
    });
  };

  const amount = parseFloat(formData.amountCollected) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.traderId || !formData.resaleId || amount <= 0) {
      setFormError('Please select a trader, pending resale, and enter collection amount > 0.');
      return;
    }

    if (selectedResale && amount > selectedResale.remainingReceivable + 0.01) {
      setFormError(
        `Amount ${formatCurrency(amount)} exceeds invoice outstanding debt of ${formatCurrency(
          selectedResale.remainingReceivable,
        )}.`,
      );
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/collections', {
        traderId: parseInt(formData.traderId),
        resaleId: parseInt(formData.resaleId),
        amountCollected: amount,
        paymentMethod: formData.paymentMethod || undefined,
        referenceNumber: formData.referenceNumber || undefined,
        collectionDate: formData.collectionDate
          ? new Date(formData.collectionDate).toISOString()
          : new Date().toISOString(),
        notes: formData.notes || undefined,
      });

      setIsModalOpen(false);
      setFormData({
        traderId: '',
        resaleId: '',
        amountCollected: '',
        paymentMethod: 'Bank Transfer',
        referenceNumber: '',
        collectionDate: new Date().toISOString().slice(0, 10),
        notes: '',
      });
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to record collection');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCollections = collections.filter((c) => {
    const matchesSearch =
      (c.trader?.name && c.trader.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.referenceNumber && c.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.paymentMethod && c.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTrader = traderFilter ? c.traderId.toString() === traderFilter : true;
    return matchesSearch && matchesTrader;
  });

  const totalCollectedSum = collections.reduce((acc, c) => acc + c.amountCollected, 0);

  return (
    <AppLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <HandCoins className="h-6 w-6 text-indigo-400" />
            Debt Collections & Cash Inflow
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Record outstanding receivable recoveries from wholesale traders and update ledger balances.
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
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-950 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>Record Collection</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Debt Recovered</p>
          <h3 className="text-xl font-bold text-indigo-400 mt-1">{formatCurrency(totalCollectedSum)}</h3>
          <span className="text-[11px] text-slate-400">{collections.length} transactions</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Active Traders</p>
          <h3 className="text-xl font-bold text-white mt-1">{traders.length} Buyers</h3>
          <span className="text-[11px] text-teal-400">In wholesale network</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Cash Flow Impact</p>
          <h3 className="text-xl font-bold text-emerald-400 mt-1">100% Realized</h3>
          <span className="text-[11px] text-emerald-500/80">Liquid bank & cash reserves</span>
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
            placeholder="Search trader, reference #, method..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <select
            value={traderFilter}
            onChange={(e) => setTraderFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Traders</option>
            {traders.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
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

      {/* Collections Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-4 py-3.5">Trader / Buyer</th>
                <th className="px-4 py-3.5">Invoice Linked</th>
                <th className="px-4 py-3.5 text-right font-bold text-white">Amount Collected</th>
                <th className="px-4 py-3.5 text-center">Payment Method</th>
                <th className="px-4 py-3.5">Reference #</th>
                <th className="px-4 py-3.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                    Loading collections history...
                  </td>
                </tr>
              ) : filteredCollections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    No debt collection receipts recorded yet
                  </td>
                </tr>
              ) : (
                filteredCollections.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-850/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-white">{formatDate(c.collectionDate)}</p>
                      <p className="text-[11px] font-mono text-slate-400">REC-#{c.id}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-200">{c.trader?.name || '-'}</p>
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-300">
                      {c.resale?.invoiceNumber || `SO #${c.resaleId}`}
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-bold text-emerald-400 text-sm">
                      +{formatCurrency(c.amountCollected)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-medium inline-flex items-center gap-1.5">
                        {c.paymentMethod === 'Cash' ? (
                          <Banknote className="h-3 w-3 text-emerald-400" />
                        ) : c.paymentMethod === 'Bank Transfer' ? (
                          <Building2 className="h-3 w-3 text-teal-400" />
                        ) : (
                          <CreditCard className="h-3 w-3 text-amber-400" />
                        )}
                        {c.paymentMethod || 'Cash'}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 text-[11px]">
                      {c.referenceNumber || '-'}
                    </td>
                    <td className="px-4 py-4 text-slate-400 max-w-xs truncate text-[11px]">
                      {c.notes || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Collection Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Debt Collection"
        subtitle="Collect outstanding receivable balance from a buyer"
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Select Trader / Buyer <span className="text-rose-400">*</span>
            </label>
            <select
              required
              value={formData.traderId}
              onChange={(e) => handleTraderChange(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Trader</option>
              {traders.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (Debt: {formatCurrency(t.totalOutstanding || 0)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Select Outstanding Sales Invoice <span className="text-rose-400">*</span>
            </label>
            <select
              required
              disabled={!formData.traderId || loadingResales}
              value={formData.resaleId}
              onChange={(e) => handleResaleSelect(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <option value="">
                {loadingResales
                  ? 'Loading pending invoices...'
                  : pendingResales.length === 0
                  ? 'No pending invoices for this trader'
                  : 'Select Invoice'}
              </option>
              {pendingResales.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.invoiceNumber || `SO #${r.id}`} - {r.category?.name} (Due: {formatCurrency(r.remainingReceivable)})
                </option>
              ))}
            </select>
          </div>

          {selectedResale && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Invoice Total</span>
                <p className="font-bold text-white text-sm">
                  {formatCurrency(selectedResale.totalValue)}
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Remaining Debt</span>
                <p className="font-bold text-rose-400 text-sm">
                  {formatCurrency(selectedResale.remainingReceivable)}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Amount Collected ($) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={formData.amountCollected}
                onChange={(e) => setFormData({ ...formData, amountCollected: e.target.value })}
                placeholder="e.g. 5000"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Payment Method</label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
                <option value="Check">Check</option>
                <option value="Digital Wallet">Digital Wallet</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Collection Date</label>
              <input
                type="date"
                value={formData.collectionDate}
                onChange={(e) => setFormData({ ...formData, collectionDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Transaction / Wire Reference #
              </label>
              <input
                type="text"
                value={formData.referenceNumber}
                onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                placeholder="e.g. WIRE-991823"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Notes / Receipt details</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Received via direct wire transfer..."
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-950 transition-all flex items-center gap-1.5"
            >
              {submitting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Save Collection Receipt</span>
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

export default function CollectionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading debt collections...</div>}>
      <CollectionsContent />
    </Suspense>
  );
}
