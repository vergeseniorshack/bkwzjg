'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '../../contexts/ThemeContext';
import {
  Sun,
  Moon,
  PlusCircle,
  ShoppingCart,
  Workflow,
  BadgeDollarSign,
  HandCoins,
  Search,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30 transition-colors">
      {/* Search / Context Indicator */}
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search categories, traders, invoices..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 text-[11px] font-medium text-teal-700 dark:text-teal-300">
          <span className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
          <span>Live Dual-Track Sync</span>
        </div>
      </div>

      {/* Quick Action Shortcuts & Theme Switcher */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/purchases/new"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all hover:shadow"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">+ Buy Raw</span>
        </Link>

        <Link
          href="/processing/new"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-sm transition-all hover:shadow"
        >
          <Workflow className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">+ Process Batch</span>
        </Link>

        <Link
          href="/resales/new"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold shadow-sm transition-all hover:shadow"
        >
          <BadgeDollarSign className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">+ Resale</span>
        </Link>

        <Link
          href="/collections/new"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition-all hover:shadow"
        >
          <HandCoins className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">+ Collect Debt</span>
        </Link>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
        </button>
      </div>
    </header>
  );
};
