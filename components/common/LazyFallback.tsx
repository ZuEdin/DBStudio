import React from 'react';
import { Loader2 } from 'lucide-react';

interface LazyFallbackProps {
  variant?: 'view' | 'modal';
  label?: string;
}

export const LazyFallback: React.FC<LazyFallbackProps> = ({
  variant = 'view',
  label = 'Modul wird geladen...'
}) => {
  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50">
        <div className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-medium text-slate-800 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
          <span>{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 h-full w-full items-center justify-center bg-slate-100 p-6 dark:bg-slate-950">
      <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-5 py-3.5 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
        <Loader2 className="h-4 w-4 animate-spin text-indigo-600 dark:text-indigo-400" />
        <span>{label}</span>
      </div>
    </div>
  );
};
