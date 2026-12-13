import React, { useState } from 'react';
import { AlertTriangle, Building2, Calendar, RotateCcw, Trash2, User, X } from 'lucide-react';
import { useJobs } from '../context/JobsContext';
import { roundTo } from '../utils/calculations';

export default function RecycleBinPage() {
  const { recycleBinJobs, restoreJob, permanentDeleteJob, emptyRecycleBin } = useJobs();
  const [confirmTarget, setConfirmTarget] = useState(null); // { type: 'single', job } | { type: 'empty' }

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    if (confirmTarget.type === 'empty') {
      await emptyRecycleBin();
    } else if (confirmTarget.type === 'single' && confirmTarget.job) {
      await permanentDeleteJob(confirmTarget.job.id);
    }
    setConfirmTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Recycle Bin
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Soft-deleted box calculations (`is_deleted = true`). Restore or permanently delete.
          </p>
        </div>

        {recycleBinJobs.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmTarget({ type: 'empty' })}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            <Trash2 className="h-4 w-4" />
            Empty Recycle Bin ({recycleBinJobs.length})
          </button>
        )}
      </div>

      {recycleBinJobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-neutral-800 dark:bg-black">
          <Trash2 className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            Recycle Bin is empty
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Deleted jobs will appear here until you restore or permanently delete them.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-black">
          {/* Desktop Table View */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Company Name</th>
                  <th className="px-5 py-3.5">Job Name</th>
                  <th className="px-5 py-3.5">Client Name</th>
                  <th className="px-5 py-3.5">Deleted Date</th>
                  <th className="px-5 py-3.5">Final Price</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-neutral-800">
                {recycleBinJobs.map((job) => {
                  const boxPrice =
                    job.results?.costing?.boxFinalPrice ?? job.results?.costing?.unitRate ?? 0;
                  const deletedDate = job.deletedAt
                    ? new Date(job.deletedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Recently';

                  return (
                    <tr
                      key={job.id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-neutral-950"
                    >
                      <td className="px-5 py-3.5 font-semibold text-amber-800 dark:text-amber-300">
                        {job.companyName}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                        {job.jobName || job.jobTitle}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                        {job.clientName || '—'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">
                        {deletedDate}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 tabular-nums dark:bg-emerald-950/60 dark:text-emerald-300">
                          ₹ {roundTo(boxPrice, 2)} / Box
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => restoreJob(job.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-900"
                          >
                            <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmTarget({ type: 'single', job })}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Permanent Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="divide-y divide-slate-200 dark:divide-neutral-800 md:hidden">
            {recycleBinJobs.map((job) => {
              const boxPrice =
                job.results?.costing?.boxFinalPrice ?? job.results?.costing?.unitRate ?? 0;
              const deletedDate = job.deletedAt
                ? new Date(job.deletedAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Recently';

              return (
                <div key={job.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                        <Building2 className="h-3.5 w-3.5" />
                        {job.companyName}
                      </p>
                      <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                        {job.jobName || job.jobTitle}
                      </h3>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 tabular-nums dark:bg-emerald-950/60 dark:text-emerald-300">
                      ₹ {roundTo(boxPrice, 2)} / Box
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                    {job.clientName && (
                      <span className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {job.clientName}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Deleted: {deletedDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => restoreJob(job.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-neutral-800 dark:text-slate-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmTarget({ type: 'single', job })}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Permanent Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:border dark:border-neutral-800 dark:bg-black">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
              {confirmTarget.type === 'empty'
                ? 'Empty Recycle Bin?'
                : 'Permanently Delete Job?'}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {confirmTarget.type === 'empty'
                ? `This will permanently delete all ${recycleBinJobs.length} job(s) from the database. This action cannot be undone.`
                : `Are you sure you want to permanently delete "${
                    confirmTarget.job?.jobName || confirmTarget.job?.jobTitle
                  }"? This action cannot be undone.`}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Yes, Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
