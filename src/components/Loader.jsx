import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loader({ message = 'Loading data from cloud...' }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-6 text-sm font-medium text-slate-600 shadow-sm dark:border-neutral-800 dark:bg-black dark:text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin text-amber-600 dark:text-amber-400" />
        <span>{message}</span>
      </div>

      {/* Skeleton Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-neutral-800 dark:bg-black"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-36 rounded bg-slate-200 dark:bg-neutral-800" />
              <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-neutral-800" />
            </div>
            <div className="mt-4 h-12 rounded-lg bg-slate-100 dark:bg-neutral-900" />
            <div className="mt-4 flex gap-2">
              <div className="h-7 w-20 rounded-lg bg-slate-100 dark:bg-neutral-900" />
              <div className="h-7 w-16 rounded-lg bg-slate-100 dark:bg-neutral-900" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
