// free signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppLayout } from '../components/layout/AppLayout';
import { StatsCard } from '../components/shared/StatsCard';
import { Badge } from '../components/shared/Badge';
import api from '../lib/api';
import { DashboardSummary } from '../types';
import { formatCurrency, formatNumber, formatDate } from '../lib/formatters';
import {
  ShoppingCart,
  BadgeDollarSign,
  HandCoins,
  TrendingUp,
  AlertTriangle,
  Boxes,
  ArrowUpRight,
  ArrowDownRight,
  Workflow,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const res: any = await api.get('/dashboard/summary');
      setData(res);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <AppLayout>
      {/* Top Banner & Quick Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            Dual-Track Trade Ledger
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-400 border border-teal-500/30">
              Live Sync
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time physical inventory conversion and financial cash flow engine for Ahmed Wholesale.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchSummary}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/reports"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Dual-Track Report</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/80 text-rose-300 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchSummary} className="underline font-semibold hover:text-white">
            Retry
          </button>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Purchases (Raw)"
          value={formatCurrency(data?.kpis.totalPurchases ?? 0)}
          subtitle={`Paid: ${formatCurrency(data ? data.kpis.totalPurchases - data.kpis.totalPayables : 0)}`}
          icon={ShoppingCart}
          colorVariant="emerald"
        />
        <StatsCard
          title="Total Resales (Sold)"
          value={formatCurrency(data?.kpis.totalSales ?? 0)}
          subtitle={`Collected: ${formatCurrency(data?.kpis.totalCollected ?? 0)}`}
          icon={BadgeDollarSign}
          colorVariant="teal"
          trend="+32% vs target"
          trendPositive={true}
        />
        <StatsCard
          title="Gross Trading Margin"
          value={formatCurrency(data?.kpis.grossMargin ?? 0)}
          subtitle={`Proc Costs: ${formatCurrency(data?.kpis.totalProcessingCost ?? 0)}`}
          icon={TrendingUp}
          colorVariant="indigo"
          trend="Calculated"
          trendPositive={true}
        />
        <StatsCard
          title="Stock Valuation"
          value={formatCurrency(data?.kpis.totalStockValuation ?? 0)}
          subtitle={`${data?.kpis.lowStockCount ?? 0} low stock alert(s)`}
          icon={Boxes}
          colorVariant={data?.kpis.lowStockCount ? 'amber' : 'slate'}
        />
      </div>

      {/* Secondary Financial Ledger Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <ArrowDownRight className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Supplier Payables Owed
              </p>
              <h4 className="text-lg font-bold text-rose-400">
                {formatCurrency(data?.kpis.totalPayables ?? 0)}
              </h4>
            </div>
          </div>
          <Link href="/purchases" className="text-xs text-slate-400 hover:text-white transition-colors">
            View Purchases &rarr;
          </Link>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <ArrowUpRight className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Trader Receivables Due
              </p>
              <h4 className="text-lg font-bold text-teal-400">
                {formatCurrency(data?.kpis.totalReceivables ?? 0)}
              </h4>
            </div>
          </div>
          <Link href="/resales" className="text-xs text-slate-400 hover:text-white transition-colors">
            View Resales &rarr;
          </Link>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <HandCoins className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                Total Debt Recovered
              </p>
              <h4 className="text-lg font-bold text-indigo-400">
                {formatCurrency(data?.kpis.totalCollected ?? 0)}
              </h4>
            </div>
          </div>
          <Link href="/collections" className="text-xs text-slate-400 hover:text-white transition-colors">
            View Collections &rarr;
          </Link>
        </div>
      </div>

      {/* Main Grid: Chart & Real-Time Category Stock Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Performance Trends Chart */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white">Monthly Trade & Cash Flow Trends</h3>
              <p className="text-xs text-slate-400">Purchases vs Sales vs Debt Collections</p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
              Dual-Track
            </span>
          </div>

          <div className="h-72 w-full">
            {data?.monthlyTrends && data.monthlyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.4} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [formatCurrency(Number(val)), '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="purchases" name="Purchases ($)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sales" name="Sales ($)" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collections" name="Collections ($)" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No trend data available
              </div>
            )}
          </div>
        </div>

        {/* Real-time Category Inventory Levels */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white">Live Stock Levels</h3>
              <p className="text-xs text-slate-400">By category & alert limits</p>
            </div>
            <Link
              href="/inventory"
              className="text-xs font-semibold text-teal-400 hover:text-teal-300 transition-colors"
            >
              All &rarr;
            </Link>
          </div>

          <div className="space-y-3.5 flex-1 overflow-y-auto pr-1">
            {data?.inventoryBreakdown?.map((cat) => {
              const pct = Math.min(100, Math.max(5, (cat.currentStock / (cat.minStockAlert * 3)) * 100));
              return (
                <div
                  key={cat.id}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-xs text-slate-200">{cat.name}</span>
                    <span className="text-xs font-bold text-teal-400">
                      {formatNumber(cat.currentStock)} {cat.unitOfMeasure}
                    </span>
                  </div>

                  {/* Stock Level Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        cat.isLowStock ? 'bg-rose-500' : 'bg-teal-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                    <span>Valuation: {formatCurrency(cat.stockValuation)}</span>
                    {cat.isLowStock ? (
                      <span className="text-rose-400 flex items-center gap-1 font-semibold">
                        <AlertTriangle className="h-3 w-3" />
                        Below {cat.minStockAlert} {cat.unitOfMeasure}
                      </span>
                    ) : (
                      <span className="text-emerald-400">Normal Stock</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity Timeline & Trade Flow Quick Action Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trade Lifecycle Shortcuts */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/90 border border-slate-800 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Workflow className="h-4 w-4 text-teal-400" />
              Middleman Trade Lifecycle
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Follow the 4-step dual-track workflow for commodity arbitrage:
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <Link
              href="/purchases"
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-950/20 transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-6 w-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[11px]">
                  1
                </span>
                <div>
                  <span className="font-semibold text-slate-200 group-hover:text-emerald-400">
                    Buy Raw Material
                  </span>
                  <p className="text-[10px] text-slate-500">Record supplier intake & invoice</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400" />
            </Link>

            <Link
              href="/processing"
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-amber-500/50 hover:bg-amber-950/20 transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-6 w-6 rounded-full bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center text-[11px]">
                  2
                </span>
                <div>
                  <span className="font-semibold text-slate-200 group-hover:text-amber-400">
                    Process & Refine
                  </span>
                  <p className="text-[10px] text-slate-500">Track loss %, wastage & batch cost</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-amber-400" />
            </Link>

            <Link
              href="/resales"
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-teal-500/50 hover:bg-teal-950/20 transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-6 w-6 rounded-full bg-teal-500/20 text-teal-400 font-bold flex items-center justify-center text-[11px]">
                  3
                </span>
                <div>
                  <span className="font-semibold text-slate-200 group-hover:text-teal-400">
                    Resale to Traders
                  </span>
                  <p className="text-[10px] text-slate-500">Sell refined inventory with credit terms</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-teal-400" />
            </Link>

            <Link
              href="/collections"
              className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/20 transition-all group"
            >
              <div className="flex items-center gap-2.5">
                <span className="h-6 w-6 rounded-full bg-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-[11px]">
                  4
                </span>
                <div>
                  <span className="font-semibold text-slate-200 group-hover:text-indigo-400">
                    Collect Outstanding Debt
                  </span>
                  <p className="text-[10px] text-slate-500">Recover receivables & close ledger</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-400" />
            </Link>
          </div>
        </div>

        {/* Live Recent Transactions Stream */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-white">Recent Transactions</h3>
              <p className="text-xs text-slate-400">Latest operations recorded in the ledger</p>
            </div>
            <span className="text-[11px] text-slate-500 font-medium">Auto-updated</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {data?.recentActivity && data.recentActivity.length > 0 ? (
              data.recentActivity.map((act) => (
                <div key={act.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        act.type === 'PURCHASE'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : act.type === 'PROCESS'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : act.type === 'RESALE'
                          ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                          : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      }`}
                    >
                      {act.type}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-200">{act.title}</p>
                      <p className="text-[11px] text-slate-400">{act.subtitle}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-slate-100">{formatCurrency(act.amount)}</p>
                    <p className="text-[10px] text-slate-500">{formatDate(act.date)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-slate-500">
                No recent activity recorded yet
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
