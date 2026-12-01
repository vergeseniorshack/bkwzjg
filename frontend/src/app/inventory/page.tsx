// free signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/shared/Badge';
import { Modal } from '../../components/shared/Modal';
import api from '../../lib/api';
import { CategoryInventoryStatus } from '../../types';
import { formatCurrency, formatNumber, formatDate } from '../../lib/formatters';
import {
  Boxes,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  Eye,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingDown,
  Sparkles,
} from 'lucide-react';

export default function InventoryPage() {
  const [items, setItems] = useState<CategoryInventoryStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Category Ledger Modal state
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [ledgerData, setLedgerData] = useState<any>(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError(null);
      const res: any = await api.get('/inventory');
      setItems(res || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch inventory stock levels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openLedgerModal = async (categoryId: number) => {
    setSelectedCategoryId(categoryId);
    setLedgerLoading(true);
    try {
      const res: any = await api.get(`/inventory/${categoryId}/ledger`);
      setLedgerData(res);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLedgerLoading(false);
    }
  };

  const closeLedgerModal = () => {
    setSelectedCategoryId(null);
    setLedgerData(null);
  };

  const filteredItems = items.filter((i) => {
    const matchesSearch =
      i.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.unitOfMeasure.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.description && i.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLowStock = showLowStockOnly ? i.isLowStock : true;
    return matchesSearch && matchesLowStock;
  });

  const totalValuation = items.reduce((acc, i) => acc + (i.estimatedStockValue || 0), 0);
  const lowStockCount = items.filter((i) => i.isLowStock).length;

  return (
    <AppLayout>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <Boxes className="h-6 w-6 text-teal-400" />
            Physical Inventory Ledger
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time stock balance calculated strictly from: Purchased + Processed Output - Processed Input - Sold.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInventory}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Categories</p>
            <h3 className="text-xl font-bold text-white mt-1">{items.length} Active</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
            <Boxes className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Inventory Value</p>
            <h3 className="text-xl font-bold text-teal-400 mt-1">{formatCurrency(totalValuation)}</h3>
          </div>
          <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
            <Sparkles className="h-5 w-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Low Stock Warnings</p>
            <h3 className={`text-xl font-bold mt-1 ${lowStockCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {lowStockCount} Items
            </h3>
          </div>
          <div
            className={`p-2.5 rounded-xl ${
              lowStockCount > 0 ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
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
            placeholder="Search material category, unit..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 hover:border-slate-700">
            <input
              type="checkbox"
              checked={showLowStockOnly}
              onChange={(e) => setShowLowStockOnly(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-teal-500 focus:ring-teal-500"
            />
            <span className="flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
              Low Stock Only
            </span>
          </label>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
          {error}
        </div>
      )}

      {/* Real-time Inventory Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="px-5 py-3.5">Category Name</th>
                <th className="px-4 py-3.5 text-center">Unit</th>
                <th className="px-4 py-3.5 text-right">Purchased (+)</th>
                <th className="px-4 py-3.5 text-right">Proc In (-)</th>
                <th className="px-4 py-3.5 text-right">Proc Out (+)</th>
                <th className="px-4 py-3.5 text-right">Sold (-)</th>
                <th className="px-4 py-3.5 text-right font-bold text-white">Stock on Hand</th>
                <th className="px-4 py-3.5 text-right">Est. Valuation</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-5 py-8 text-center text-slate-500">
                    <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
                    Loading inventory stock balances...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-8 text-center text-slate-500">
                    No matching categories found
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr
                    key={item.categoryId}
                    className="hover:bg-slate-850/50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="font-bold text-white">{item.categoryName}</p>
                      {item.description && (
                        <p className="text-[11px] text-slate-400 truncate max-w-xs">{item.description}</p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px]">
                        {item.unitOfMeasure}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-emerald-400">
                      +{formatNumber(item.totalPurchasedQty)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-amber-400">
                      -{formatNumber(item.totalProcessedInputQty)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-teal-400">
                      +{formatNumber(item.totalProcessedOutputQty)}
                    </td>
                    <td className="px-4 py-4 text-right font-mono text-rose-400">
                      -{formatNumber(item.totalSoldQty)}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <span className="font-mono font-bold text-sm text-white">
                        {formatNumber(item.currentStock)}
                      </span>{' '}
                      <span className="text-[10px] text-slate-400">{item.unitOfMeasure}</span>
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-semibold text-teal-300">
                      {formatCurrency(item.estimatedStockValue)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      {item.isLowStock ? (
                        <Badge variant="danger">
                          <AlertTriangle className="h-3 w-3 inline mr-1" />
                          Low (&lt; {item.minStockAlert})
                        </Badge>
                      ) : (
                        <Badge variant="success">Optimal</Badge>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => openLedgerModal(item.categoryId)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-teal-600 text-slate-300 hover:text-white transition-colors"
                        title="View Category Ledger"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement Ledger Modal */}
      <Modal
        isOpen={selectedCategoryId !== null}
        onClose={closeLedgerModal}
        title={ledgerData?.category ? `Stock Ledger: ${ledgerData.category.name}` : 'Stock Ledger'}
        subtitle="Chronological transaction history affecting this category's physical balance"
        maxWidth="2xl"
      >
        {ledgerLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            <RefreshCw className="h-5 w-5 animate-spin mx-auto text-teal-400 mb-2" />
            Loading transaction movements...
          </div>
        ) : ledgerData ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Current Stock</span>
                <p className="font-bold text-teal-400 text-sm">
                  {formatNumber(ledgerData.currentStock)} {ledgerData.category.unitOfMeasure}
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Avg Purchase Price</span>
                <p className="font-bold text-white text-sm">
                  {formatCurrency(ledgerData.avgPurchasePrice)}
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Total Inflow</span>
                <p className="font-bold text-emerald-400 text-sm">
                  +{formatNumber(ledgerData.totalPurchasedQty + ledgerData.totalProcessedOutputQty)}
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase">Total Outflow</span>
                <p className="font-bold text-rose-400 text-sm">
                  -{formatNumber(ledgerData.totalProcessedInputQty + ledgerData.totalSoldQty)}
                </p>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-800 border border-slate-800 rounded-xl bg-slate-950/60 text-xs">
              {ledgerData.movements && ledgerData.movements.length > 0 ? (
                ledgerData.movements.map((mov: any, index: number) => (
                  <div key={index} className="p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`p-1.5 rounded-lg ${
                          mov.type === 'PURCHASE'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : mov.type === 'PROCESS_OUT'
                            ? 'bg-teal-500/20 text-teal-400'
                            : mov.type === 'PROCESS_IN'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-rose-500/20 text-rose-400'
                        }`}
                      >
                        {mov.type.includes('OUT') || mov.type === 'PURCHASE' ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="font-semibold text-white">{mov.description}</p>
                        <p className="text-[10px] text-slate-400">{formatDate(mov.date)}</p>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <span
                        className={`font-bold ${
                          mov.delta > 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {mov.delta > 0 ? `+${mov.delta}` : mov.delta} {ledgerData.category.unitOfMeasure}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-slate-500">No stock movements recorded</div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </AppLayout>
  );
}
