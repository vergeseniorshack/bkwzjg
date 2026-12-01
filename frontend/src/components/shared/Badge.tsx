// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import React from 'react';

interface BadgeProps {
  status?: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  children?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, variant, children, className = '' }) => {
  let computedVariant = variant;

  if (status) {
    const s = status.toUpperCase();
    if (s === 'PAID' || s === 'COMPLETED' || s === 'COLLECTED' || s === 'ACTIVE') {
      computedVariant = 'success';
    } else if (s === 'PARTIAL' || s === 'IN_PROGRESS') {
      computedVariant = 'warning';
    } else if (s === 'PENDING' || s === 'OVERDUE' || s === 'DANGER' || s === 'LOW') {
      computedVariant = 'danger';
    } else {
      computedVariant = 'info';
    }
  }

  const styles = {
    success:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    warning:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    danger:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800',
    info:
      'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800',
    neutral:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[computedVariant || 'neutral']} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {children || status}
    </span>
  );
};
