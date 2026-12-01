// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
'use client';

import React from 'react';
import Link from 'next/link';
import { Boxes, ArrowRight, ShieldCheck, TrendingUp, Workflow, FileText, CheckCircle2 } from 'lucide-react';

export default function PublicPortalPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Navbar */}
      <header className="px-6 py-5 border-b border-slate-800 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 via-emerald-400 to-amber-400 p-[2px]">
            <div className="h-full w-full bg-slate-900 rounded-[10px] flex items-center justify-center">
              <Boxes className="h-5 w-5 text-teal-400" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-lg text-white">Inventory<span className="text-teal-400">Ledger</span></h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Dual-Track Accounting</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-lg shadow-teal-900/30 transition-all"
          >
            Enter Dashboard
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-5xl mx-auto px-6 py-16 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-950/80 border border-teal-800 text-teal-300 text-xs font-medium">
          <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
          <span>Tailored for Middleman Wholesalers & Commodity Traders</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          "Know exactly what you have in inventory <br />
          <span className="bg-gradient-to-r from-teal-400 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
            AND exactly what you are owed."
          </span>
        </h1>

        <p className="text-slate-400 text-base max-w-2xl mx-auto leading-relaxed">
          Bridging the gap between physical stock management and debt accounting. Seamlessly track purchases, processing batches with wastage losses, wholesale resales, and debt recovery collections in one unified platform.
        </p>

        <div className="flex items-center justify-center gap-4 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm shadow-xl shadow-teal-900/40 transition-all hover:scale-105"
          >
            <span>Launch Live System</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/reports"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm border border-slate-800 transition-all"
          >
            <span>View Sample Reports</span>
          </Link>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-12">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 w-fit">
              <Boxes className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-base">Real-time Physical Stock</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Auto-calculated category inventory across all measurement units (kg, pieces, headcount, bars) with safety threshold warnings.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 w-fit">
              <Workflow className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-base">Conversion & Wastage Loss</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tracks one-time raw-to-finished conversions, calculating smelting/mortality losses and processing yield efficiency.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit">
              <TrendingUp className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-white text-base">Dual-Track Debt Ledger</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Live balances for supplier payables and trader receivables with partial debt settlement and payment status updates.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-900 text-center text-xs text-slate-500">
        Inventory-Ledger System • Dual-Track Architecture
      </footer>
    </div>
  );
}
