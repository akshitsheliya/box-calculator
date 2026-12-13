import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, X } from 'lucide-react';
import { sanitizeMobile, sanitizeTextOnly, validateClientFields } from '../utils/validation';

const EMPTY_FORM = {
  clientName: '',
  companyName: '',
  mobileNo: '',
  location: '',
  jobName: '',
};

const FIELDS = [
  { key: 'clientName', label: 'Client Name (Parsana Nam)', placeholder: 'e.g. Rajeshbhai Patel' },
  { key: 'companyName', label: 'Company Name', placeholder: 'e.g. Apex Packaging' },
  { key: 'mobileNo', label: 'Mobile No', placeholder: 'e.g. 9820144510' },
  { key: 'location', label: 'Location', placeholder: 'e.g. Ahmedabad' },
  { key: 'jobName', label: 'Job Name', placeholder: 'e.g. 3-Ply Bottle Carton' },
];

export default function NewJobModal({ isOpen, onClose, onProceed }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (key, rawValue) => {
    let value = rawValue;
    if (key === 'mobileNo') value = sanitizeMobile(rawValue);
    if (key === 'clientName' || key === 'location') value = sanitizeTextOnly(rawValue);

    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key] && value.trim()) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validateClientFields(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onProceed({
      clientName: form.clientName.trim(),
      companyName: form.companyName.trim(),
      mobileNo: form.mobileNo.trim(),
      location: form.location.trim(),
      jobName: form.jobName.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl dark:border dark:border-neutral-800 dark:bg-black">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-neutral-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">New Calculation</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter all 5 mandatory client &amp; job details to start calculating.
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid gap-3.5 sm:grid-cols-2">
            {FIELDS.map(({ key, label, placeholder }, idx) => {
              const hasError = Boolean(errors[key]);
              return (
                <div key={key} className={idx === 4 ? 'sm:col-span-2' : ''}>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {label} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type={key === 'mobileNo' ? 'tel' : 'text'}
                    inputMode={key === 'mobileNo' ? 'numeric' : 'text'}
                    value={form[key]}
                    onChange={(e) => handleChange(key, e.target.value)}
                    placeholder={placeholder}
                    className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
                      hasError
                        ? 'border-rose-500 bg-rose-50/50 focus:border-rose-500 focus:ring-rose-500 dark:bg-rose-950/30'
                        : 'border-slate-300 bg-white text-slate-900 focus:border-amber-500 focus:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white'
                    }`}
                  />
                  {hasError && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      <AlertCircle className="h-3 w-3 shrink-0" />
                      {errors[key]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 dark:border-neutral-800 sm:flex-row sm:justify-end sm:gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-800 dark:text-slate-300 dark:hover:bg-neutral-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-700"
            >
              Start Calculation
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
