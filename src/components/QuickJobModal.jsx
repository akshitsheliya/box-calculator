import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, Building2, MapPin, Phone, User, X } from 'lucide-react';

export default function QuickJobModal({ isOpen, companyContext, onClose, onProceed }) {
  const [jobName, setJobName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setJobName('');
      setError('');
    }
  }, [isOpen, companyContext]);

  if (!isOpen || !companyContext) return null;

  const companyName = companyContext.companyName || companyContext.name || '';
  const clientName = companyContext.clientName || companyContext.contactPerson || '';
  const mobileNo = companyContext.mobileNo || companyContext.phone || '';
  const location = companyContext.location || companyContext.address || '';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!jobName.trim()) {
      setError('This field is required');
      return;
    }
    onProceed({
      companyName,
      clientName,
      mobileNo,
      location,
      jobName: jobName.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl dark:border dark:border-neutral-800 dark:bg-black">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-neutral-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Quick Add Job</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Auto-filled client details — enter Job Name to calculate.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {/* Auto-filled Company Info */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Building2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>{companyName}</span>
            </div>
            <div className="flex flex-wrap gap-3 text-slate-600 dark:text-slate-300">
              {clientName && (
                <span className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {clientName}
                </span>
              )}
              {mobileNo && (
                <span className="flex items-center gap-1 tabular-nums">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {mobileNo}
                </span>
              )}
              {location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {location}
                </span>
              )}
            </div>
          </div>

          {/* Job Name (Only empty input) */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Job Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              autoFocus
              value={jobName}
              onChange={(e) => {
                setJobName(e.target.value);
                if (error && e.target.value.trim()) setError('');
              }}
              placeholder="e.g. 5-Ply Export Master Carton"
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                error
                  ? 'border-rose-500 bg-rose-50/50 focus:border-rose-500 focus:ring-rose-500 dark:bg-rose-950/30'
                  : 'border-slate-300 bg-white text-slate-900 focus:border-amber-500 focus:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white'
              }`}
            />
            {error && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-800 dark:text-slate-300 dark:hover:bg-neutral-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Open Calculator
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
