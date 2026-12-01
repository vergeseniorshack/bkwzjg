// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Boxes,
  ShoppingCart,
  Workflow,
  BadgeDollarSign,
  HandCoins,
  FileBarChart2,
  Tags,
  Truck,
  Users2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const mainNavigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, badge: 'Monthly' },
  { name: 'Real-time Inventory', href: '/inventory', icon: Boxes },
  { name: 'Purchases (Buy)', href: '/purchases', icon: ShoppingCart },
  { name: 'Batch Processing', href: '/processing', icon: Workflow },
  { name: 'Resales (Sell)', href: '/resales', icon: BadgeDollarSign },
  { name: 'Debt Collections', href: '/collections', icon: HandCoins },
  { name: 'Dual-Track Reports', href: '/reports', icon: FileBarChart2 },
];

const masterNavigation = [
  { name: 'Categories & UoM', href: '/masters/categories', icon: Tags },
  { name: 'Suppliers Directory', href: '/masters/suppliers', icon: Truck },
  { name: 'Traders (Buyers)', href: '/masters/traders', icon: Users2 },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-200 flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 via-emerald-400 to-amber-400 p-[2px] shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
            <div className="h-full w-full bg-slate-900 rounded-[10px] flex items-center justify-center">
              <Boxes className="h-5 w-5 text-teal-400" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
              Inventory<span className="text-teal-400">Ledger</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase">Dual-Track System</p>
          </div>
        </Link>
      </div>

      {/* Main Nav Section */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Trade Lifecycle
          </div>
          <nav className="space-y-1">
            {mainNavigation.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge ? (
                    <span className="text-[10px] bg-teal-900/60 text-teal-300 border border-teal-500/30 px-1.5 py-0.5 rounded font-semibold">
                      {item.badge}
                    </span>
                  ) : (
                    <ChevronRight className={`h-3 w-3 opacity-0 ${isActive ? 'opacity-100 text-teal-400' : ''}`} />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Master Data
          </div>
          <nav className="space-y-1">
            {masterNavigation.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Ahmed's Trade Model Infobox */}
        <div className="mx-1 p-3.5 rounded-xl bg-gradient-to-b from-slate-800/70 to-slate-800/30 border border-slate-700/60 text-xs">
          <div className="flex items-center gap-2 text-teal-400 font-semibold mb-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Dual-Track Cycle</span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            Buy Raw Material → Process Batch & Track Loss → Resale to Trader → Collect Outstanding Balance.
          </p>
        </div>
      </div>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 flex items-center gap-3 bg-slate-950/40">
        <div className="h-9 w-9 rounded-full bg-teal-600 flex items-center justify-center font-bold text-sm text-white shadow-inner">
          A
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-white truncate">Ahmed (Wholesale)</p>
          <p className="text-[10px] text-teal-400 truncate">Trader Admin</p>
        </div>
      </div>
    </aside>
  );
};
