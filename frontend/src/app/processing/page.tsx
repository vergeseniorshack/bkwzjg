'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '../../components/layout/AppLayout';
import { Modal } from '../../components/shared/Modal';
import api from '../../lib/api';
import { ProcessingBatch, Category, Purchase } from '../../types';
import { formatCurrency, formatNumber, formatDate } from '../../lib/formatters';
import {
  Workflow,
  Plus,
  Search,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Flame,
  AlertCircle,
} from 'lucide-react';

function ProcessingContent() {
  const searchParams = useSearchParams();
  const prefillPurchaseId = searchParams.get('purchaseId');

  const [batches, setBatches] = useState<ProcessingBatch[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    purchaseId: prefillPurchaseId || '',
    inputCategoryId: '',
    inputQuantity: '',
    outputCategoryId: '',
    outputQuantity: '',
    processingCost: '0',
    processingDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [bRes, cRes, pRes]: any = await Promise.all([
        api.get('/processing'),
        api.get('/categories'),
        api.get('/purchases/unprocessed'),
      ]);
      setBatches(bRes || []);
      setCategories(cRes || []);
      setPurchases(pRes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load processing batches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // When prefillPurchaseId is provided in URL, auto-open modal & set fields
  useEffect(() => {
    if (prefillPurchaseId && purchases.length > 0) {
      const match = purchases.find((p) => p.id === parseInt(prefillPurchaseId));
      if (match) {
        setFormData((prev) => ({
          ...prev,
          purchaseId: prefillPurchaseId,
          inputCategoryId: match.categoryId.toString(),
          inputQuantity: match.quantity.toString(),
        }));
        setIsModalOpen(true);
      }
    }
  }, [prefillPurchaseId, purchases]);

  // Handle selecting a purchase in modal
  const handlePurchaseSelect = (purchaseIdStr: string) => {
    if (!purchaseIdStr) {
      setFormData({ ...formData, purchaseId: '' });
      return;
    }
    const match = purchases.find((p) => p.id === parseInt(purchaseIdStr));
    if (match) {
      setFormData({
        ...formData,
        purchaseId: purchaseIdStr,
        inputCategoryId: match.categoryId.toString(),
        inputQuantity: match.quantity.toString(),
      });
    } else {
      setFormData({ ...formData, purchaseId: purchaseIdStr });
    }
  };

  // Calculations
  const inQty = parseFloat(formData.inputQuantity) || 0;
  const outQty = parseFloat(formData.outputQuantity) || 0;
  const cost = parseFloat(formData.processingCost) || 0;
  const wastageQty = inQty > outQty ? Math.round((inQty - outQty) * 1000) / 1000 : 0;
  const wastagePct = inQty > 0 ? Math.round(((inQty - outQty) / inQty) * 10000) / 100 : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.inputCategoryId || !formData.outputCategoryId || inQty <= 0 || outQty <= 0) {
      setFormError('Please select valid categories and enter input and output quantities > 0.');
      return;
    }

    if (formData.inputCategoryId === formData.outputCategoryId) {
      setFormError('Input and output categories should be distinct transformation stages.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/processing', {
        purchaseId: formData.purchaseId ? parseInt(formData.purchaseId) : undefined,
        inputCategoryId: parseInt(formData.inputCategoryId),
        inputQuantity: inQty,
        outputCategoryId: parseInt(formData.outputCategoryId),
        outputQuantity: outQty,
        processingCost: cost,
        processingDate: formData.processingDate
          ? new Date(formData.processingDate).toISOString()
          : new Date().toISOString(),
        notes: formData.notes || undefined,
      });

      setIsModalOpen(false);
      setFormData({
        purchaseId: '',
        inputCategoryId: '',
        inputQuantity: '',
        outputCategoryId: '',
        outputQuantity: '',
        processingCost: '0',
        processingDate: new Date().toISOString().slice(0, 10),
        notes: '',
      });
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create processing batch');
    } finally {
      setSubmitting(false);
    }
  };

  const totalInputSum = batches.reduce((acc, b) => acc + b.inputQuantity, 0);
  const totalOutputSum = batches.reduce((acc, b) => acc + b.outputQuantity, 0);
  const totalWastageSum = batches.reduce((acc, b) => acc + b.wastageQuantity, 0);
  const totalProcCostSum = batches.reduce((acc, b) => acc + (b.processingCost || 0), 0);

  return (
    <AppLayout>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <Workflow className="h-6 w-6 text-amber-400" />
            Batch Processing & Conversion Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Transform raw intake materials into saleable refined inventory while tracking wastage loss % and processing fees.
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
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-md shadow-amber-950 transition-all hover:scale-[1.02]"
          >
            <Plus className="h-4 w-4" />
            <span>New Processing Batch</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Batches Converted</p>
          <h3 className="text-xl font-bold text-white mt-1">{batches.length} Batches</h3>
          <span className="text-[11px] text-slate-400">Total processed</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Refined Output</p>
          <h3 className="text-xl font-bold text-teal-400 mt-1">{formatNumber(totalOutputSum)} Units</h3>
          <span className="text-[11px] text-teal-500/80">Added to ready stock</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Cumulative Wastage / Loss</p>
          <h3 className="text-xl font-bold text-rose-400 mt-1">{formatNumber(totalWastageSum)} Units</h3>
          <span className="text-[11px] text-rose-500/80">Dross / mortality / slag</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">Total Processing Costs</p>
          <h3 className="text-xl font-bold text-amber-400 mt-1">{formatCurrency(totalProcCostSum)}</h3>
          <span className="text-[11px] text-amber-500/80">Labor, assay & feed</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Batches Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Date & Batch #</th>
                <th className="px-4 py-3.5">Raw Input (Category & Qty)</th>
                <th className="px-4 py-3.5 text-center"></th>
                <th className="px-4 py-3.5">Refined Output (Category & Qty)</th>
                <th className="px-4 py-3.5 text-right">Wastage / Loss</th>
                <th className="px-4 py-3.5 text-right">Loss %</th>
                <th className="px-4 py-3.5 text-right">Processing Cost</th>
                <th className="px-4 py-3.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                    Loading processing batches...
                  </td>
                </tr>
              ) : batches.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-slate-500">
                    No conversion batches recorded yet
                  </td>
                </tr>
              ) : (
                batches.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-8550/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-white">{formatDate(b.processingDate)}</p>
                      <p className="text-[11px] font-mono text-slate-400">BATCH-#{b.id}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-200">{b.inputCategory?.name || '-'}</p>
                      <p className="font-mono text-amber-400 font-bold text-[11px]">
                        -{formatNumber(b.inputQuantity)} {b.inputCategory?.unitOfMeasure}
                      </p>
                    </td>
                    <td className="px-2 py-4 text-center">
                      <ArrowRight className="h-4 w-4 text-slate-500 mx-auto" />
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-200">{b.outputCategory?.name || '-'}</p>
                      <p className="font-mono text-teal-400 font-bold text-[11px]">
                        +{formatNumber(b.outputQuantity)} {b.outputCategory?.unitOfMeasure}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-rose-400 font-bold">
                      {formatNumber(b.wastageQuantity)} {b.inputCategory?.unitOfMeasure}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span
                        className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                          b.wastagePercentage > 10
                            ? 'bg-rose-950/60 text-rose-400 border border-rose-800'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {formatNumber(b.wastagePercentage, 1)}%
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-semibold text-amber-300">
                      {formatCurrency(b.processingCost || 0)}
                    </td>
                    <td className="px-4 py-4 text-slate-400 max-w-xs truncate text-[11px]">
                      {b.notes || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Processing Batch Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Batch Conversion"
        subtitle="Transform raw materials into refined stock and calculate wastage percentage"
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
              {formError}
            </div>
          )}

          {/* Optional Raw Purchase link */}
          {purchases.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Link from Unprocessed Purchase (Optional)
              </label>
              <select
                value={formData.purchaseId}
                onChange={(e) => handlePurchaseSelect(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="">Manual / Existing Category Stock</option>
                {purchases.map((p) => (
                  <option key={p.id} value={p.id}>
                    PO #{p.id} - {p.supplier?.name} ({p.quantity} {p.category?.unitOfMeasure} {p.category?.name})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Input & Output Category Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                Raw Input Material
              </span>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Input Category <span className="text-rose-400">*</span>
                </label>
                <select
                  required
                  value={formData.inputCategoryId}
                  onChange={(e) => setFormData({ ...formData, inputCategoryId: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">Select Raw Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.unitOfMeasure})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Input Quantity <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.001"
                  required
                  value={formData.inputQuantity}
                  onChange={(e) => setFormData({ ...formData, inputQuantity: e.target.value })}
                  placeholder="e.g. 20"
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <span className="text-[11px] font-bold text-teal-400 uppercase tracking-wider">
                Refined Output Material
              </span>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Output Category <span className="text-rose-400">*</span>
                </label>
                <select
                  required
                  value={formData.outputCategoryId}
                  onChange={(e) => setFormData({ ...formData, outputCategoryId: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select Refined Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.unitOfMeasure})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Output Quantity <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.001"
                  required
                  value={formData.outputQuantity}
                  onChange={(e) => setFormData({ ...formData, outputQuantity: e.target.value })}
                  placeholder="e.g. 18"
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Wastage Real-Time Calculation Card */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold">Auto-Calculated Loss</span>
                <p className="text-sm font-bold text-white">
                  Wastage: <span className="text-rose-400">{formatNumber(wastageQty)}</span> Units ({formatNumber(wastagePct, 1)}%)
                </p>
              </div>
            </div>
            {wastagePct > 15 && (
              <span className="text-[10px] text-amber-400 flex items-center gap-1 font-semibold">
                <AlertCircle className="h-3 w-3" /> High Loss
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Processing Cost / Fees ($)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={formData.processingCost}
                onChange={(e) => setFormData({ ...formData, processingCost: e.target.value })}
                placeholder="e.g. 500"
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Conversion Date</label>
              <input
                type="date"
                value={formData.processingDate}
                onChange={(e) => setFormData({ ...formData, processingDate: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Notes / Assay details</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Smelting furnace batch #4 - dross loss and labor fee..."
              className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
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
              className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md shadow-amber-950 transition-all flex items-center gap-1.5"
            >
              {submitting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Save Conversion Batch</span>
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

export default function ProcessingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading batch processing...</div>}>
      <ProcessingContent />
    </Suspense>
  );
}
