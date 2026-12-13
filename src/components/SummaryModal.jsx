import React, { useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import { BASE_FACTOR_DIVISOR, roundTo } from '../utils/calculations';

export default function SummaryModal({ job, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!job) return null;

  const { inputs = {}, results = {} } = job;
  const sheetMm = results.sheetSizeMm || {};
  const sheetIn = results.sheetSizeIn || {};
  const area = results.area || {};
  const weight = results.weight || {};
  const costing = results.costing || {};
  const ups = inputs.rateUps ?? inputs.ups ?? 2;
  const boxFinalPrice = roundTo(costing.boxFinalPrice ?? costing.unitRate ?? 0, 5);
  const createdDate = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN');

  const handleCopySummary = async () => {
    const text = [
      `Company: ${job.companyName}`,
      `Client: ${job.clientName || '-'} | Mobile: ${job.mobileNo || '-'} | Location: ${job.location || '-'}`,
      `Job: ${job.jobName || job.jobTitle}`,
      `Dimensions (L×P×U / Past): ${inputs.length} × ${inputs.width} × ${inputs.height} mm (Pasting ${inputs.pasting ?? 25} mm)`,
      `Sheet Size (MM): ${sheetMm.decel ?? 0} × ${sheetMm.cutting ?? 0} mm`,
      `Sheet Size (In): ${sheetIn.deckle ?? 0}" × ${sheetIn.cuttingLength ?? 0}" (${ups} Ups)`,
      `Total GSM: ${weight.effectiveGsm ?? 0} (L:${inputs.linerGsm ?? 140} + TP:${inputs.tpGsm ?? 100} + P:${inputs.pGsm ?? 120})`,
      `1 Box Final Price: ₹ ${boxFinalPrice} / Box`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard might be restricted
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="print-modal-root fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="print-slip max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl dark:border dark:border-neutral-800 dark:bg-black">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4 dark:border-neutral-800">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              BoxCraft Quotation Slip · {createdDate}
            </span>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              {job.companyName}
            </h2>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Job:{' '}
              <strong className="text-slate-900 dark:text-white">
                {job.jobName || job.jobTitle}
              </strong>
              {job.clientName ? ` · Client: ${job.clientName}` : ''}
              {job.mobileNo ? ` · ${job.mobileNo}` : ''}
              {job.location ? ` · ${job.location}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="no-print rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-sm">
          {/* Section 1 Breakdown */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-800">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Section 1: Box Sheet Size (માપ અને શીટ સાઈઝ)
            </h3>
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-slate-500 dark:text-slate-400">L × P × U (Pasting):</dt>
              <dd className="text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                {inputs.length} × {inputs.width} × {inputs.height} mm ({inputs.pasting ?? 25} mm)
              </dd>

              <dt className="text-slate-500 dark:text-slate-400">Base Cutting (L+P)×2:</dt>
              <dd className="text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                {sheetMm.baseCutting ?? 0} mm
              </dd>

              <dt className="text-slate-500 dark:text-slate-400">Sheet Size (MM):</dt>
              <dd className="text-right font-semibold text-slate-900 tabular-nums dark:text-white">
                {sheetMm.decel ?? 0} × {sheetMm.cutting ?? 0} mm
              </dd>

              <dt className="text-slate-500 dark:text-slate-400">Sheet Size (Inches):</dt>
              <dd className="text-right font-bold text-amber-800 tabular-nums dark:text-amber-300">
                {sheetIn.deckle ?? 0}&quot; × {sheetIn.cuttingLength ?? 0}&quot; ({ups} Ups)
              </dd>
            </dl>
          </div>

          {/* Section 2 Breakdown */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/70 dark:bg-amber-950/30">
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Section 2: Box Rate &amp; GSM Breakdown
            </h3>
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">Area (Decel × Cutting):</dt>
                <dd className="font-medium text-slate-900 tabular-nums dark:text-white">
                  {inputs.decelRateIn ?? sheetIn.deckle} ×{' '}
                  {inputs.cuttingRateIn ?? sheetIn.cuttingLength} = {area.sqIn ?? 0} sq.in
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">Paper GSM (Liner + TP + P):</dt>
                <dd className="font-medium text-slate-900 tabular-nums dark:text-white">
                  {inputs.linerGsm ?? 140} + {inputs.tpGsm ?? 100} + {inputs.pGsm ?? 120} ={' '}
                  {weight.effectiveGsm ?? 0} GSM
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">
                  Base Factor (÷ {BASE_FACTOR_DIVISOR.toLocaleString('en-IN')}):
                </dt>
                <dd className="font-medium text-slate-900 tabular-nums dark:text-white">
                  {weight.baseFactor ?? 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">Rate Sum (Rate + Conv + Profit):</dt>
                <dd className="font-medium text-slate-900 tabular-nums dark:text-white">
                  {inputs.rate ?? 43} + {inputs.conversion ?? 4} + {inputs.profit ?? 4} ={' '}
                  {costing.totalRateSum ?? 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-300">Total Sheet Rate:</dt>
                <dd className="font-semibold text-slate-900 tabular-nums dark:text-white">
                  ₹ {costing.totalSheetRate ?? 0}
                </dd>
              </div>
              <div className="flex justify-between border-t border-amber-200 pt-2 text-base font-bold dark:border-amber-800/70">
                <dt className="text-slate-900 dark:text-white">1 Box Final Price (÷ {ups} Ups):</dt>
                <dd className="text-emerald-700 tabular-nums dark:text-emerald-300">
                  ₹ {boxFinalPrice} / Box
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="no-print flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-4 dark:border-neutral-800 sm:flex-row sm:flex-wrap sm:justify-end sm:gap-2.5 sm:px-6">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-neutral-800 dark:text-slate-200 dark:hover:bg-neutral-900"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Quote'}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-neutral-900 dark:hover:bg-neutral-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
