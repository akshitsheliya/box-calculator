import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CloudUpload,
  Layers,
  RefreshCw,
  RotateCcw,
  Ruler,
  Save,
  UserCheck,
} from 'lucide-react';
import { useJobs } from '../context/JobsContext';
import {
  BASE_FACTOR_DIVISOR,
  calculateBoxMetrics,
  calculateBoxRate,
  calculateSheetSize,
  roundTo,
} from '../utils/calculations';
import {
  sanitizeMobile,
  sanitizePositiveNumber,
  sanitizeTextOnly,
  validateClientFields,
} from '../utils/validation';

const DEFAULT_CLIENT = {
  clientName: '',
  companyName: '',
  mobileNo: '',
  location: '',
  jobName: '',
};

const DEFAULT_SHEET = {
  lengthMm: '',
  widthMm: '',
  heightMm: '',
  pastingMm: 25,
  ups: 2,
};

const DEFAULT_RATE = {
  linerGsm: '',
  tpGsm: '',
  pGsm: '',
  rate: 43,
  conversion: 4,
  profit: 4,
  rateUps: 2,
};

export default function CalculatorPage({
  editingJob = null,
  prefillClient = null,
  onClearEdit,
  onNavigate,
}) {
  const { addJob, updateJob, notify } = useJobs();
  const isEditMode = Boolean(editingJob?.id);

  const [client, setClient] = useState(DEFAULT_CLIENT);
  const [errors, setErrors] = useState({});
  const [sheetInputs, setSheetInputs] = useState(DEFAULT_SHEET);
  const [rateInputs, setRateInputs] = useState(DEFAULT_RATE);

  // Auto-synced Decel & Cutting (Inches) with optional manual override (no effect race!)
  const [isRateDimsOverridden, setIsRateDimsOverridden] = useState(false);
  const [customDecelRateIn, setCustomDecelRateIn] = useState('');
  const [customCuttingRateIn, setCustomCuttingRateIn] = useState('');
  const [saving, setSaving] = useState(false);

  // Section 1 Calculation
  const sheetCalc = useMemo(() => calculateSheetSize(sheetInputs), [sheetInputs]);

  const hasSection1Dims =
    Number(sheetInputs.lengthMm) > 0 ||
    Number(sheetInputs.widthMm) > 0 ||
    Number(sheetInputs.heightMm) > 0;

  const decelRateIn = isRateDimsOverridden
    ? customDecelRateIn
    : hasSection1Dims
      ? roundTo(sheetCalc.decelInches, 2)
      : '';

  const cuttingRateIn = isRateDimsOverridden
    ? customCuttingRateIn
    : hasSection1Dims
      ? roundTo(sheetCalc.cuttingInches, 2)
      : '';

  // Populate when entering Edit Mode or Prefill from Modal
  useEffect(() => {
    if (!editingJob && !prefillClient) {
      setClient(DEFAULT_CLIENT);
      setSheetInputs(DEFAULT_SHEET);
      setRateInputs(DEFAULT_RATE);
      setIsRateDimsOverridden(false);
      setCustomDecelRateIn('');
      setCustomCuttingRateIn('');
      return;
    }

    if (!editingJob && prefillClient) {
      setClient({
        clientName: prefillClient.clientName || '',
        companyName: prefillClient.companyName || '',
        mobileNo: prefillClient.mobileNo || '',
        location: prefillClient.location || '',
        jobName: prefillClient.jobName || '',
      });
      setSheetInputs(DEFAULT_SHEET);
      setRateInputs(DEFAULT_RATE);
      setIsRateDimsOverridden(false);
      setCustomDecelRateIn('');
      setCustomCuttingRateIn('');
      return;
    }

    const inp = editingJob.inputs || {};
    const nextSheet = {
      lengthMm: inp.length ?? 74,
      widthMm: inp.width ?? 74,
      heightMm: inp.height ?? 381,
      pastingMm: inp.pasting ?? 25,
      ups: inp.ups ?? 2,
    };

    setClient({
      clientName: editingJob.clientName || '',
      companyName: editingJob.companyName || '',
      mobileNo: editingJob.mobileNo || '',
      location: editingJob.location || '',
      jobName: editingJob.jobName || editingJob.jobTitle || '',
    });

    setSheetInputs(nextSheet);

    setRateInputs({
      linerGsm: inp.linerGsm ?? 140,
      tpGsm: inp.tpGsm ?? 100,
      pGsm: inp.pGsm ?? 120,
      rate: inp.rate ?? 43,
      conversion: inp.conversion ?? 4,
      profit: inp.profit ?? 4,
      rateUps: inp.rateUps ?? inp.ups ?? 2,
    });

    const computedSheet = calculateSheetSize(nextSheet);
    const autoDecel = roundTo(computedSheet.decelInches, 2);
    const autoCutting = roundTo(computedSheet.cuttingInches, 2);

    const savedDecel =
      inp.decelRateIn !== undefined && inp.decelRateIn !== '' && Number(inp.decelRateIn) > 0
        ? Number(inp.decelRateIn)
        : null;
    const savedCutting =
      inp.cuttingRateIn !== undefined &&
      inp.cuttingRateIn !== '' &&
      Number(inp.cuttingRateIn) > 0
        ? Number(inp.cuttingRateIn)
        : null;

    if (
      savedDecel !== null &&
      savedCutting !== null &&
      (roundTo(savedDecel, 2) !== autoDecel || roundTo(savedCutting, 2) !== autoCutting)
    ) {
      setCustomDecelRateIn(savedDecel);
      setCustomCuttingRateIn(savedCutting);
      setIsRateDimsOverridden(true);
    } else {
      setCustomDecelRateIn('');
      setCustomCuttingRateIn('');
      setIsRateDimsOverridden(false);
    }
  }, [editingJob, prefillClient]);

  // Section 2 Calculation
  const rateCalc = useMemo(
    () =>
      calculateBoxRate({
        decelRateIn,
        cuttingRateIn,
        linerGsm: rateInputs.linerGsm,
        tpGsm: rateInputs.tpGsm,
        pGsm: rateInputs.pGsm,
        rate: rateInputs.rate,
        conversion: rateInputs.conversion,
        profit: rateInputs.profit,
        ups: rateInputs.rateUps,
      }),
    [decelRateIn, cuttingRateIn, rateInputs]
  );

  const handleClientChange = (field, rawValue) => {
    let value = rawValue;
    if (field === 'mobileNo') value = sanitizeMobile(rawValue);
    if (field === 'clientName' || field === 'location') value = sanitizeTextOnly(rawValue);

    setClient((prev) => ({ ...prev, [field]: value }));
    if (errors[field] && value.trim()) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSheetUpsChange = (ups) => {
    setSheetInputs((prev) => ({ ...prev, ups }));
    setRateInputs((prev) => ({ ...prev, rateUps: ups }));
  };

  const handleSyncFromSheet = () => {
    setIsRateDimsOverridden(false);
    setCustomDecelRateIn('');
    setCustomCuttingRateIn('');
  };

  const handleResetAll = () => {
    setClient(DEFAULT_CLIENT);
    setErrors({});
    setSheetInputs(DEFAULT_SHEET);
    setRateInputs(DEFAULT_RATE);
    setIsRateDimsOverridden(false);
    if (onClearEdit) onClearEdit();
  };

  const validateClient = () => {
    const nextErrors = validateClientFields(client);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveOrUpdate = async () => {
    if (!validateClient()) {
      notify('Please fix the highlighted client & job fields.', 'warning', 4000);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      !(Number(sheetInputs.lengthMm) > 0) ||
      !(Number(sheetInputs.widthMm) > 0) ||
      !(Number(sheetInputs.heightMm) > 0)
    ) {
      notify('Please enter valid L, P, and U dimensions greater than 0.', 'warning', 4000);
      return;
    }

    if (
      !(Number(rateInputs.linerGsm) > 0) ||
      !(Number(rateInputs.tpGsm) > 0) ||
      !(Number(rateInputs.pGsm) > 0)
    ) {
      notify('Please enter valid Liner, TP, and P GSM values greater than 0.', 'warning', 4000);
      return;
    }

    setSaving(true);
    try {
      const combinedInputs = {
        length: sheetInputs.lengthMm,
        width: sheetInputs.widthMm,
        height: sheetInputs.heightMm,
        pasting: sheetInputs.pastingMm,
        ups: sheetInputs.ups,
        decelRateIn: Number(decelRateIn) || 0,
        cuttingRateIn: Number(cuttingRateIn) || 0,
        linerGsm: rateInputs.linerGsm,
        tpGsm: rateInputs.tpGsm,
        pGsm: rateInputs.pGsm,
        rate: rateInputs.rate,
        conversion: rateInputs.conversion,
        profit: rateInputs.profit,
        rateUps: rateInputs.rateUps,
        quantity: editingJob?.inputs?.quantity ?? 1000,
        unit: 'mm',
        ply: 3,
      };

      const results = calculateBoxMetrics(combinedInputs);

      if (isEditMode) {
        await updateJob(editingJob.id, {
          clientName: client.clientName.trim(),
          companyName: client.companyName.trim(),
          mobileNo: client.mobileNo.trim(),
          location: client.location.trim(),
          jobName: client.jobName.trim(),
          jobTitle: client.jobName.trim(),
          inputs: combinedInputs,
          results,
        });
        if (onClearEdit) onClearEdit();
      } else {
        await addJob({
          clientName: client.clientName.trim(),
          companyName: client.companyName.trim(),
          mobileNo: client.mobileNo.trim(),
          location: client.location.trim(),
          jobName: client.jobName.trim(),
          jobTitle: client.jobName.trim(),
          status: 'Quoted',
          inputs: combinedInputs,
          results,
        });
      }

      onNavigate('dashboard');
    } finally {
      setSaving(false);
    }
  };

  const clientFields = [
    { key: 'clientName', label: 'Client Name (Parsana Nam)', placeholder: 'e.g. Rajeshbhai Patel' },
    { key: 'companyName', label: 'Company Name', placeholder: 'e.g. Apex Packaging' },
    { key: 'mobileNo', label: 'Mobile No', placeholder: 'e.g. 9820144510' },
    { key: 'location', label: 'Location', placeholder: 'e.g. Ahmedabad' },
    { key: 'jobName', label: 'Job Name', placeholder: 'e.g. 3-Ply Bottle Carton' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Title */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isEditMode ? 'Edit Box Calculation' : 'Corrugated Sheet & Box Rate Calculator'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Exact MM/Inch sheet sizing and GSM-based corrugated box rate engine.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 dark:border-neutral-800 dark:bg-black dark:text-slate-200 dark:hover:bg-neutral-900"
        >
          <RotateCcw className="h-4 w-4" />
          {isEditMode ? 'Cancel Edit & Reset' : 'Reset Defaults'}
        </button>
      </div>

      {/* 1. Top Sticky Client Info Bar (sticky on md+ so mobile scrolls freely) */}
      <section className="rounded-xl border border-slate-200 bg-white/95 p-4 shadow-md backdrop-blur dark:border-neutral-800 dark:bg-black/95 md:sticky md:top-16 md:z-20">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            <UserCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            Client &amp; Job Details
          </h2>
          {isEditMode && (
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              Edit Mode
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {clientFields.map(({ key, label, placeholder }) => {
            const hasError = Boolean(errors[key]);
            return (
              <div key={key}>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {label} <span className="text-rose-500">*</span>
                </label>
                <input
                  type={key === 'mobileNo' ? 'tel' : 'text'}
                  inputMode={key === 'mobileNo' ? 'numeric' : 'text'}
                  value={client[key]}
                  onChange={(e) => handleClientChange(key, e.target.value)}
                  placeholder={placeholder}
                  className={`w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none focus:ring-1 ${hasError
                      ? 'border-rose-500 bg-rose-50/50 text-rose-900 focus:border-rose-500 focus:ring-rose-500 dark:bg-rose-950/30 dark:text-rose-200'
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
      </section>

      {/* 2. Section 1: Box Sheet Size (માપ અને શીટ સાઈઝ) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-black sm:p-5">
        <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-3 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Ruler className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Section 1: Box Sheet Size (માપ અને શીટ સાઈઝ)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter box dimensions in Millimeters (MM) and select Sheet Ups.
            </p>
          </div>

          {/* Sheet Ups Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Sheet Ups:
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-neutral-800 dark:bg-neutral-950">
              {[2, 4, 6].map((upsVal) => (
                <button
                  key={upsVal}
                  type="button"
                  onClick={() => handleSheetUpsChange(upsVal)}
                  className={`rounded-md px-3 py-1 text-xs font-bold transition sm:px-3.5 ${sheetInputs.ups === upsVal
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-neutral-900 dark:hover:text-white'
                    }`}
                >
                  {upsVal} Ups
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* MM Inputs */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                L (Lambai / લંબાઈ - MM)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 74"
                value={sheetInputs.lengthMm}
                onChange={(e) =>
                  setSheetInputs((p) => ({
                    ...p,
                    lengthMm: sanitizePositiveNumber(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                P (Poholai / પહોળાઈ - MM)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 74"
                value={sheetInputs.widthMm}
                onChange={(e) =>
                  setSheetInputs((p) => ({
                    ...p,
                    widthMm: sanitizePositiveNumber(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                U (Uchai / ઊંચાઈ - MM)
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="e.g. 381"
                value={sheetInputs.heightMm}
                onChange={(e) =>
                  setSheetInputs((p) => ({
                    ...p,
                    heightMm: sanitizePositiveNumber(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pasting (પેસ્ટિંગ - MM)
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={sheetInputs.pastingMm}
                onChange={(e) =>
                  setSheetInputs((p) => ({
                    ...p,
                    pastingMm: sanitizePositiveNumber(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>

            {/* Formula Breakdown: Decel first, then Cutting (Ups) */}
            <div className="col-span-2 grid grid-cols-1 gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-neutral-950 dark:text-slate-300 sm:col-span-4 sm:grid-cols-2">
              <div>
                <span className="text-slate-400">Decel</span>{' '}
                <strong className="text-slate-800 tabular-nums dark:text-white">
                  {sheetCalc.decelMm} mm
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Cutting ({sheetCalc.ups} Ups):</span>{' '}
                <strong className="text-slate-800 tabular-nums dark:text-white">
                  {sheetCalc.totalCuttingMm} mm
                </strong>
              </div>
            </div>
          </div>

          {/* Display Sheet Size Box (Decel FIRST, Cutting SECOND) */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800/60 dark:bg-amber-950/30 lg:col-span-5">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Final Sheet Size (Decel × Cutting)
            </span>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-amber-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Sheet Size (MM)
                </span>
                <p className="mt-1 text-base font-bold text-slate-900 tabular-nums dark:text-white">
                  {sheetCalc.decelMm} × {sheetCalc.totalCuttingMm} mm
                </p>
              </div>

              <div className="rounded-lg border border-amber-100 bg-white p-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-950">
                <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Sheet Size (Inches)
                </span>
                <p className="mt-1 text-base font-bold text-amber-800 tabular-nums dark:text-amber-300">
                  {roundTo(sheetCalc.decelInches, 2)}&quot; × {roundTo(sheetCalc.cuttingInches, 2)}
                  &quot;
                </p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="tabular-nums">
                Decel: <strong>{sheetCalc.decelInches} in</strong>
              </span>
              <span className="tabular-nums">
                Cutting: <strong>{sheetCalc.cuttingInches} in</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Section 2: Box Rate Calculation (બોક્સ રેટ ગણતરી) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-black sm:p-5">
        <div className="mb-4 flex flex-col gap-3 border-b border-slate-100 pb-3 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Calculator className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Section 2: Box Rate Calculation (બોક્સ રેટ ગણતરી)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Auto-fetched Inches from Section 1 (editable), GSM layers, and Rate Factor table.
            </p>
          </div>

          {/* Per-Box Ups Division Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Divide By Ups:
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-neutral-800 dark:bg-neutral-950">
              {[2, 4, 6].map((upsVal) => (
                <button
                  key={upsVal}
                  type="button"
                  onClick={() => setRateInputs((p) => ({ ...p, rateUps: upsVal }))}
                  className={`rounded-md px-3 py-1 text-xs font-bold transition sm:px-3.5 ${rateInputs.rateUps === upsVal
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-amber-600'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-neutral-900 dark:hover:text-white'
                    }`}
                >
                  {upsVal} Ups
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Sheet Inches, GSM, Rate Factor Table */}
          <div className="space-y-5 lg:col-span-7">
            {/* Decel & Cutting Rate Inputs */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Sheet Inches &amp; Area
                </span>
                {isRateDimsOverridden && (
                  <button
                    type="button"
                    onClick={handleSyncFromSheet}
                    className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-300"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Sync from Section 1
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Decel Rate Input (in)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 21"
                    value={decelRateIn}
                    onChange={(e) => {
                      if (!isRateDimsOverridden) {
                        setCustomCuttingRateIn(cuttingRateIn);
                      }
                      setIsRateDimsOverridden(true);
                      setCustomDecelRateIn(sanitizePositiveNumber(e.target.value));
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-700 dark:bg-black dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Cutting Rate Input (in)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 24"
                    value={cuttingRateIn}
                    onChange={(e) => {
                      if (!isRateDimsOverridden) {
                        setCustomDecelRateIn(decelRateIn);
                      }
                      setIsRateDimsOverridden(true);
                      setCustomCuttingRateIn(sanitizePositiveNumber(e.target.value));
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-700 dark:bg-black dark:text-white"
                  />
                </div>
                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-neutral-800 dark:bg-black">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Area (Sq. Inch)
                  </span>
                  <span className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {rateCalc.areaSqIn} sq.in
                  </span>
                </div>
              </div>
            </div>

            {/* Paper GSM Inputs */}
            <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-800">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <Layers className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  Paper GSM Inputs
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800 tabular-nums dark:bg-neutral-950 dark:text-slate-200">
                  Total GSM: {rateCalc.totalGsm}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Liner
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 140"
                    value={rateInputs.linerGsm}
                    onChange={(e) =>
                      setRateInputs((p) => ({
                        ...p,
                        linerGsm: sanitizePositiveNumber(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    TP (Top Paper)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 100"
                    value={rateInputs.tpGsm}
                    onChange={(e) =>
                      setRateInputs((p) => ({
                        ...p,
                        tpGsm: sanitizePositiveNumber(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    P (Paper / Flute)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 120"
                    value={rateInputs.pGsm}
                    onChange={(e) =>
                      setRateInputs((p) => ({
                        ...p,
                        pGsm: sanitizePositiveNumber(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Rate Factor Table */}
            <div className="rounded-xl border border-slate-200 p-4 dark:border-neutral-800">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Rate Factor Table
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 tabular-nums dark:bg-amber-500/20 dark:text-amber-300">
                  Total Rate Sum: {rateCalc.totalRateSum}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Rate (₹)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={rateInputs.rate}
                    onChange={(e) =>
                      setRateInputs((p) => ({
                        ...p,
                        rate: sanitizePositiveNumber(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Conversion (₹)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={rateInputs.conversion}
                    onChange={(e) =>
                      setRateInputs((p) => ({
                        ...p,
                        conversion: sanitizePositiveNumber(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Profit (₹)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={rateInputs.profit}
                    onChange={(e) =>
                      setRateInputs((p) => ({
                        ...p,
                        profit: sanitizePositiveNumber(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tabular-nums dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Calculation Summary & Save Action */}
          <div className="flex flex-col justify-between rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/80 to-white p-6 shadow-sm dark:border-amber-800/60 dark:from-amber-950/30 dark:to-black lg:col-span-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                Rate Calculation Summary
              </h3>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">Area × Total GSM:</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums dark:text-white">
                    {rateCalc.multiplyValue.toLocaleString('en-IN')}
                  </dd>
                </div>

                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">
                    Base Factor (÷ {BASE_FACTOR_DIVISOR.toLocaleString('en-IN')}):
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums dark:text-white">
                    {rateCalc.baseFactor}
                  </dd>
                </div>

                <div className="flex justify-between">
                  <dt className="text-slate-600 dark:text-slate-300">Total Rate Sum:</dt>
                  <dd className="font-semibold text-slate-900 tabular-nums dark:text-white">
                    {rateCalc.totalRateSum}
                  </dd>
                </div>

                <div className="flex justify-between border-t border-amber-200/70 pt-2.5 dark:border-amber-800/50">
                  <dt className="font-medium text-slate-700 dark:text-slate-200">
                    Total Sheet Rate:
                  </dt>
                  <dd className="font-bold text-slate-900 tabular-nums dark:text-white">
                    ₹ {rateCalc.totalSheetRate}
                  </dd>
                </div>

                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <dt>Divided by Selected Ups:</dt>
                  <dd className="font-semibold text-slate-700 dark:text-slate-200">
                    ÷ {rateCalc.ups} Ups
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-xl bg-slate-900 p-4 text-white dark:border dark:border-neutral-800 dark:bg-black">
                <span className="block text-xs font-medium text-amber-300">
                  1 Box Final Price
                </span>
                <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                  ₹ {rateCalc.boxFinalPrice}{' '}
                  <span className="text-sm font-normal text-slate-300">/ Box</span>
                </p>
              </div>
            </div>

            {/* 4. Action Button */}
            <div className="mt-6 border-t border-slate-200 pt-4 dark:border-neutral-800">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveOrUpdate}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-amber-700 disabled:opacity-60"
              >
                {isEditMode ? (
                  <>
                    <Save className="h-4 w-4" />
                    {saving ? 'Updating...' : 'Update Calculation'}
                  </>
                ) : (
                  <>
                    <CloudUpload className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Calculation to Cloud'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
