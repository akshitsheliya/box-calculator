import React from 'react';
import { Calendar, Eye, Pencil, Plus, Ruler, Trash2 } from 'lucide-react';
import { roundTo } from '../utils/calculations';

export default function JobCard({ job, onViewSummary, onEdit, onDelete, onQuickAdd }) {
  const { inputs = {}, results = {} } = job;
  const decelIn = results.sheetSizeIn?.deckle ?? 0;
  const cuttingIn = results.sheetSizeIn?.cuttingLength ?? 0;
  const ups = inputs.rateUps ?? inputs.ups ?? 2;
  const boxPrice = results.costing?.boxFinalPrice ?? results.costing?.unitRate ?? 0;
  const createdDate = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-amber-300 hover:shadow dark:border-neutral-800 dark:bg-black dark:hover:border-amber-500">
      <div>
        {/* Job Name & Green Per-Box Price Badge */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {job.jobName || job.jobTitle}
            </h3>
            {job.clientName && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{job.clientName}</p>
            )}
          </div>

          <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 tabular-nums dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            ₹ {roundTo(boxPrice, 2)} / Box
          </span>
        </div>

        {/* Sheet Size Summary & Created Date */}
        <div className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-neutral-950 dark:text-slate-300">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Ruler className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              Sheet Size:
            </span>
            <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
              {decelIn}&quot; × {cuttingIn}&quot; — {ups} Ups
            </span>
          </div>

          {createdDate && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Created:
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{createdDate}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: View Summary, Edit, Delete, Quick Add (+) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onViewSummary(job)}
            title="View Formula Summary"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-900"
          >
            <Eye className="h-3.5 w-3.5" />
            Summary
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(job)}
              title="Edit Calculation"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-900"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          {onQuickAdd && (
            <button
              type="button"
              onClick={() => onQuickAdd(job)}
              title="Quick Add New Job for this Company"
              className="inline-flex items-center justify-center rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(job.id)}
            title="Move to Recycle Bin"
            className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
