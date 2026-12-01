// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AppLayout } from '../../../components/layout/AppLayout';
import api from '../../../lib/api';
import { Category, Purchase } from '../../../types';
import { formatNumber } from '../../../lib/formatters';
import { Workflow, ArrowLeft, Check, AlertCircle, ArrowRight } from 'lucide-react';

export default function NewProcessingBatchPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [unprocessedPurchases, setUnprocessedPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [processingDate, setProcessingDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedPurchaseId, setSelectedPurchaseId] = useState('');
  const [inputCategoryId, setInputCategoryId] = useState('');
  const [inputQuantity, setInputQuantity] = useState('');
  const [outputCategoryId, setOutputCategoryId] = useState('');
  const [outputQuantity, setOutputQuantity] = useState('');
  const [processingCost, setProcessingCost] = useState('0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, unproc]: any = await Promise.all([
          api.get('/categories'),
          api.get('/purchases/unprocessed'),
        ]);
        setCategories(cats || []);
        setUnprocessedPurchases(unproc || []);

        if (cats?.length >= 2) {
          setInputCategoryId(String(cats[0].id));
          setOutputCategoryId(String(cats[1].id));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handlePurchaseSelect = (purchaseId: string) => {
    setSelectedPurchaseId(purchaseId);
    if (!purchaseId) return;

    const p = unprocessedPurchases.find((item) => String(item.id) === purchaseId);
    if (p) {
      setInputCategoryId(String(p.categoryId));
      setInputQuantity(String(p.quantity));
    }
  };

  const numInput = parseFloat(inputQuantity) || 0;
  const numOutput = parseFloat(outputQuantity) || 0;
  const numCost = parseFloat(processingCost) || 0;

  const wastageQuantity = Math.max(0, Math.round((numInput - numOutput) * 1000) / 1000);
  const wastagePercentage = numInput > 0
    ? Math.round(((wastageQuantity / numInput) * 100) * 10) / 10
    : 0;
  const yieldEfficiency = Math.max(0, 100 - wastagePercentage);

  const inputCategory = categories.find((c) => String(c.id) === String(inputCategoryId));
  const outputCategory = categories.find((c) => String(c.id) === String(outputCategoryId));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCategoryId || !outputCategoryId || numInput <= 0) {
      setError('Please provide valid input category, output category, and input quantity');
      return;
    }

    if (numInput < numOutput) {
      setError(`Input Quantity (${numInput}) must be >= Output Quantity (${numOutput}). You cannot gain material.`);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.post('/processing', {
        processingDate: new Date(processingDate).toISOString(),
        purchaseId: selectedPurchaseId ? Number(selectedPurchaseId) : undefined,
        inputCategoryId: Number(inputCategoryId),
        inputQuantity: numInput,
        outputCategoryId: Number(outputCategoryId),
        outputQuantity: numOutput,
        processingCost: numCost,
        notes: notes.trim() || undefined,
      });

      router.push('/processing');
    } catch (err: any) {
      setError(err.message || 'Failed to record conversion batch');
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
            href="/processing"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Record Batch Processing & Conversion</h1>
            <p className="text-xs text-slate-400">Convert raw inventory into finished inventory and record exact wastage loss</p>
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
            {/* Processing Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Processing Date *</label>
              <input
                type="date"
                required
                value={processingDate}
                onChange={(e) => setProcessingDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {/* Optional Source Purchase Batch */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Source Purchase Batch (Optional)
              </label>
              <select
                value={selectedPurchaseId}
                onChange={(e) => handlePurchaseSelect(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                <option value="">Direct Inventory (No specific batch)</option>
                {unprocessedPurchases.map((p) => (
                  <option key={p.id} value={p.id}>
                    PO #{p.id} - {p.supplier?.name} ({p.quantity} {p.category?.unitOfMeasure} {p.category?.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Input Raw Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Input Raw Category (Stock Deducted) *
              </label>
              <select
                required
                value={inputCategoryId}
                onChange={(e) => setInputCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.unitOfMeasure})
                  </option>
                ))}
              </select>
            </div>

            {/* Input Quantity */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Input Quantity ({inputCategory?.unitOfMeasure || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                placeholder="e.g. 20"
                value={inputQuantity}
                onChange={(e) => setInputQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
              />
            </div>

            {/* Output Finished Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Output Finished Category (Stock Added) *
              </label>
              <select
                required
                value={outputCategoryId}
                onChange={(e) => setOutputCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.unitOfMeasure})
                  </option>
                ))}
              </select>
            </div>

            {/* Output Quantity */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Output Finished Quantity ({outputCategory?.unitOfMeasure || 'units'}) *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                required
                placeholder="e.g. 18"
                value={outputQuantity}
                onChange={(e) => setOutputQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
              />
            </div>

            {/* Processing / Labor Cost */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Processing Overhead / Labor Cost ($)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                value={processingCost}
                onChange={(e) => setProcessingCost(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-amber-400 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono font-bold"
              />
            </div>

            {/* Remarks */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Process Remarks & Loss Explanation</label>
              <textarea
                rows={2}
                placeholder="e.g. 10% dross slag removed in furnace smelting; 1 mortality during 15-day feeding cycle"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Wastage Loss Box */}
          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Conversion Flow:</span>
              <span className="font-semibold text-white flex items-center gap-1.5">
                <span>{formatNumber(numInput)} {inputCategory?.unitOfMeasure} ({inputCategory?.name})</span>
                <ArrowRight className="h-3 w-3 text-amber-400" />
                <span>{formatNumber(numOutput)} {outputCategory?.unitOfMeasure} ({outputCategory?.name})</span>
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
              <span className="text-rose-300 font-semibold">Calculated Wastage / Loss:</span>
              <span className="font-bold text-rose-400 font-mono text-sm">
                {formatNumber(wastageQuantity)} {inputCategory?.unitOfMeasure} ({wastagePercentage}% loss)
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-teal-300 font-semibold">Conversion Yield Efficiency:</span>
              <span className="font-bold text-teal-400 font-mono text-sm">
                {yieldEfficiency.toFixed(1)}% yield
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/processing"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-lg shadow-amber-900/30 transition-all hover:shadow disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{loading ? 'Recording Batch...' : 'Record Conversion Batch'}</span>
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
