import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { checkSupabaseConnection, supabase } from '../lib/supabase';
import { calculateBoxMetrics } from '../utils/calculations';

const JobsContext =
  globalThis.__BOXCRAFT_JOBS_CONTEXT__ ||
  (globalThis.__BOXCRAFT_JOBS_CONTEXT__ = createContext(null));

const STORAGE_KEYS = {
  COMPANIES: 'boxcraft_companies_v2',
  JOBS: 'boxcraft_box_jobs_v2',
  INITIALIZED: 'boxcraft_initialized_v2',
};

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function mapDbJobToApp(j) {
  const inputs = {
    length: Number(j.l_mm ?? 74),
    width: Number(j.p_mm ?? 74),
    height: Number(j.u_mm ?? 381),
    pasting: Number(j.pasting_mm ?? 25),
    ups: Number(j.ups ?? 2),
    rateUps: Number(j.ups ?? 2),
    decelRateIn:
      j.decel_rate_inch != null && Number(j.decel_rate_inch) > 0
        ? Number(j.decel_rate_inch)
        : j.decel_inch != null && Number(j.decel_inch) > 0
          ? Number(j.decel_inch)
          : '',
    cuttingRateIn:
      j.cutting_rate_inch != null && Number(j.cutting_rate_inch) > 0
        ? Number(j.cutting_rate_inch)
        : j.cutting_inch != null && Number(j.cutting_inch) > 0
          ? Number(j.cutting_inch)
          : '',
    linerGsm: Number(j.liner ?? 140),
    tpGsm: Number(j.top_paper ?? 100),
    pGsm: Number(j.paper ?? 120),
    rate: Number(j.rate ?? 43),
    conversion: Number(j.conversion ?? 4),
    profit: Number(j.profit ?? 4),
    unit: 'mm',
    ply: 3,
    quantity: 1000,
  };

  const computed = calculateBoxMetrics(inputs);
  const results = {
    ...computed,
    sheetSizeMm: {
      ...computed.sheetSizeMm,
      decel: j.decel_mm != null ? Number(j.decel_mm) : computed.sheetSizeMm.decel,
      cutting: j.cutting_mm != null ? Number(j.cutting_mm) : computed.sheetSizeMm.cutting,
    },
    sheetSizeIn: {
      ...computed.sheetSizeIn,
      deckle: j.decel_inch != null ? Number(j.decel_inch) : computed.sheetSizeIn.deckle,
      cuttingLength:
        j.cutting_inch != null ? Number(j.cutting_inch) : computed.sheetSizeIn.cuttingLength,
    },
    area: {
      ...computed.area,
      sqIn: j.area_sq_inch != null ? Number(j.area_sq_inch) : computed.area.sqIn,
    },
    weight: {
      ...computed.weight,
      effectiveGsm: j.total_gsm != null ? Number(j.total_gsm) : computed.weight.effectiveGsm,
      baseFactor:
        j.intermediate_factor != null
          ? Number(j.intermediate_factor)
          : computed.weight.baseFactor,
    },
    costing: {
      ...computed.costing,
      totalRateSum:
        j.total_rate_sum != null ? Number(j.total_rate_sum) : computed.costing.totalRateSum,
      totalSheetRate:
        j.total_sheet_rate != null
          ? Number(j.total_sheet_rate)
          : computed.costing.totalSheetRate,
      boxFinalPrice:
        j.per_box_rate != null ? Number(j.per_box_rate) : computed.costing.boxFinalPrice,
      unitRate: j.per_box_rate != null ? Number(j.per_box_rate) : computed.costing.unitRate,
    },
  };

  return {
    id: j.id,
    companyId: j.company_id || null,
    clientName: j.client_name || '',
    companyName: j.company_name || 'Walk-in / Quick Job',
    mobileNo: j.mobile_no || '',
    location: j.location || '',
    jobTitle: j.job_name || 'Untitled Box Job',
    jobName: j.job_name || 'Untitled Box Job',
    inputs,
    results,
    status: 'Quoted',
    createdAt: j.created_at,
    updatedAt: j.updated_at || j.created_at,
    deletedAt: j.deleted_at || null,
    isDeleted: Boolean(j.is_deleted),
  };
}

function buildDbJobPayload(job) {
  const inputs = job.inputs || {};
  const results = job.results || calculateBoxMetrics(inputs);

  return {
    id: job.id,
    company_id: job.companyId || null,
    company_name: job.companyName || 'Walk-in / Quick Job',
    client_name: job.clientName || '',
    mobile_no: job.mobileNo || '',
    location: job.location || '',
    job_name: job.jobName || job.jobTitle || 'Untitled Box Job',
    l_mm: Number(inputs.length ?? 74),
    p_mm: Number(inputs.width ?? 74),
    u_mm: Number(inputs.height ?? 381),
    pasting_mm: Number(inputs.pasting ?? 25),
    ups: Number(inputs.rateUps ?? inputs.ups ?? 2),
    decel_mm: Number(results.sheetSizeMm?.decel ?? 0),
    cutting_mm: Number(results.sheetSizeMm?.cutting ?? 0),
    decel_inch: Number(results.sheetSizeIn?.decelExact ?? results.sheetSizeIn?.deckle ?? 0),
    cutting_inch: Number(
      results.sheetSizeIn?.cuttingExact ?? results.sheetSizeIn?.cuttingLength ?? 0
    ),
    decel_rate_inch: Number(inputs.decelRateIn ?? results.sheetSizeIn?.deckle ?? 21),
    cutting_rate_inch: Number(inputs.cuttingRateIn ?? results.sheetSizeIn?.cuttingLength ?? 24),
    area_sq_inch: Number(results.area?.sqIn ?? 0),
    liner: Number(inputs.linerGsm ?? 140),
    top_paper: Number(inputs.tpGsm ?? 100),
    paper: Number(inputs.pGsm ?? 120),
    total_gsm: Number(results.weight?.effectiveGsm ?? 360),
    intermediate_factor: Number(results.weight?.baseFactor ?? 0),
    rate: Number(inputs.rate ?? 43),
    conversion: Number(inputs.conversion ?? 4),
    profit: Number(inputs.profit ?? 4),
    total_rate_sum: Number(results.costing?.totalRateSum ?? 51),
    total_sheet_rate: Number(results.costing?.totalSheetRate ?? 0),
    per_box_rate: Number(results.costing?.boxFinalPrice ?? results.costing?.unitRate ?? 0),
    is_deleted: Boolean(job.isDeleted),
    deleted_at: job.deletedAt || null,
    created_at: job.createdAt,
    updated_at: job.updatedAt,
  };
}

function getSeedData() {
  const company1Id = generateId('comp');
  const company2Id = generateId('comp');

  const companies = [
    {
      id: company1Id,
      name: 'Apex Agro & Foods Pvt. Ltd.',
      clientName: 'Rajeshbhai Patel',
      contactPerson: 'Rajeshbhai Patel',
      mobileNo: '9820144510',
      phone: '9820144510',
      location: 'Ahmedabad',
      address: 'Ahmedabad',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: company2Id,
      name: 'NovaTech Packaging',
      clientName: 'Priya Shah',
      contactPerson: 'Priya Shah',
      mobileNo: '9845077821',
      phone: '9845077821',
      location: 'Rajkot',
      address: 'Rajkot',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ];

  const job1Inputs = {
    length: 74,
    width: 74,
    height: 381,
    pasting: 25,
    ups: 2,
    decelRateIn: 21,
    cuttingRateIn: 24,
    linerGsm: 140,
    tpGsm: 100,
    pGsm: 120,
    rate: 43,
    conversion: 4,
    profit: 4,
    rateUps: 2,
    quantity: 1000,
    unit: 'mm',
    ply: 3,
  };

  const jobs = [
    {
      id: generateId('job'),
      companyId: company1Id,
      clientName: 'Rajeshbhai Patel',
      companyName: companies[0].name,
      mobileNo: '9820144510',
      location: 'Ahmedabad',
      jobTitle: 'Standard Bottle Master Carton',
      jobName: 'Standard Bottle Master Carton',
      inputs: job1Inputs,
      results: calculateBoxMetrics(job1Inputs),
      status: 'Quoted',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      deletedAt: null,
      isDeleted: false,
    },
  ];

  return { companies, jobs };
}

function readLocalStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('LocalStorage write failed:', err);
  }
}

export function JobsProvider({ children }) {
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [storageMode, setStorageMode] = useState('checking'); // 'checking' | 'supabase' | 'local'
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback((message, type = 'info', durationMs = 5000) => {
    const id = generateId('notif');
    setNotifications((prev) => [...prev.slice(-3), { id, type, message }]);
    if (durationMs > 0) {
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, durationMs);
    }
    return id;
  }, []);

  const loadLocalData = useCallback(() => {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      const seed = getSeedData();
      writeLocalStorage(STORAGE_KEYS.COMPANIES, seed.companies);
      writeLocalStorage(STORAGE_KEYS.JOBS, seed.jobs);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      setCompanies(seed.companies);
      setJobs(seed.jobs);
      return;
    }
    setCompanies(readLocalStorage(STORAGE_KEYS.COMPANIES, []));
    setJobs(readLocalStorage(STORAGE_KEYS.JOBS, []));
  }, []);

  const initializeStore = useCallback(async () => {
    setLoading(true);
    const status = await checkSupabaseConnection();

    if (!status.ok || !supabase) {
      setStorageMode('local');
      loadLocalData();
      notify(status.message, 'warning', 8000);
      setLoading(false);
      return;
    }

    try {
      const [compRes, jobsRes] = await Promise.all([
        supabase.from('companies').select('*').order('created_at', { ascending: false }),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
      ]);

      if (compRes.error || jobsRes.error) {
        const errMsg = compRes.error?.message || jobsRes.error?.message || 'Query failed';
        setStorageMode('local');
        loadLocalData();
        notify(
          `Supabase tables not ready (${errMsg}). Using LocalStorage fallback.`,
          'warning',
          8000
        );
        setLoading(false);
        return;
      }

      const mappedCompanies = (compRes.data || []).map((c) => ({
        id: c.id,
        name: c.name,
        clientName: c.client_name || '',
        contactPerson: c.client_name || '',
        mobileNo: c.mobile_no || '',
        phone: c.mobile_no || '',
        location: c.location || '',
        address: c.location || '',
        createdAt: c.created_at,
      }));

      const mappedJobs = (jobsRes.data || []).map(mapDbJobToApp);

      setCompanies(mappedCompanies);
      setJobs(mappedJobs);
      writeLocalStorage(STORAGE_KEYS.COMPANIES, mappedCompanies);
      writeLocalStorage(STORAGE_KEYS.JOBS, mappedJobs);
      setStorageMode('supabase');
      notify('Connected to Supabase Cloud Database.', 'success', 3500);
    } catch (err) {
      setStorageMode('local');
      loadLocalData();
      notify(
        `Supabase sync failed (${err?.message || 'Unknown error'}). Switched to LocalStorage.`,
        'warning',
        8000
      );
    } finally {
      setLoading(false);
    }
  }, [loadLocalData, notify]);

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  useEffect(() => {
    if (!loading) {
      writeLocalStorage(STORAGE_KEYS.COMPANIES, companies);
    }
  }, [companies, loading]);

  useEffect(() => {
    if (!loading) {
      writeLocalStorage(STORAGE_KEYS.JOBS, jobs);
    }
  }, [jobs, loading]);

  // --- Company CRUD (public.companies) ---
  const addCompany = useCallback(
    async (companyInput) => {
      const now = new Date().toISOString();
      const clientName = companyInput.clientName?.trim() || companyInput.contactPerson?.trim() || '';
      const mobileNo = companyInput.mobileNo?.trim() || companyInput.phone?.trim() || '';
      const location = companyInput.location?.trim() || companyInput.address?.trim() || '';

      const newCompany = {
        id: generateId('comp'),
        name: companyInput.name?.trim() || 'Untitled Company',
        clientName,
        contactPerson: clientName,
        mobileNo,
        phone: mobileNo,
        location,
        address: location,
        createdAt: now,
      };

      setCompanies((prev) => [newCompany, ...prev]);

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase.from('companies').insert({
          id: newCompany.id,
          name: newCompany.name,
          client_name: newCompany.clientName,
          mobile_no: newCompany.mobileNo,
          location: newCompany.location,
          created_at: now,
          updated_at: now,
        });
        if (error) {
          notify(`Saved locally; Supabase sync warning: ${error.message}`, 'warning');
        }
      }

      notify(`Added company "${newCompany.name}"`, 'success');
      return newCompany;
    },
    [notify, storageMode]
  );

  const updateCompany = useCallback(
    async (id, updates) => {
      const now = new Date().toISOString();
      setCompanies((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('companies')
          .update({
            name: updates.name,
            client_name: updates.clientName ?? updates.contactPerson ?? '',
            mobile_no: updates.mobileNo ?? updates.phone ?? '',
            location: updates.location ?? updates.address ?? '',
            updated_at: now,
          })
          .eq('id', id);
        if (error) {
          notify(`Updated locally; Supabase sync warning: ${error.message}`, 'warning');
        }
      }
      notify('Company details updated.', 'success');
    },
    [notify, storageMode]
  );

  const deleteCompany = useCallback(
    async (id) => {
      setCompanies((prev) => prev.filter((c) => c.id !== id));
      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase.from('companies').delete().eq('id', id);
        if (error) {
          notify(`Removed locally; Supabase sync warning: ${error.message}`, 'warning');
        }
      }
      notify('Company removed.', 'info');
    },
    [notify, storageMode]
  );

  // --- Job CRUD (public.jobs) ---
  const addJob = useCallback(
    async (jobInput) => {
      const results = jobInput.results || calculateBoxMetrics(jobInput.inputs || {});
      const matchedCompany = companies.find(
        (c) =>
          c.id === jobInput.companyId ||
          c.name.toLowerCase() === (jobInput.companyName || '').trim().toLowerCase()
      );
      const now = new Date().toISOString();
      const title =
        jobInput.jobName?.trim() || jobInput.jobTitle?.trim() || 'Untitled Box Job';

      const newJob = {
        id: generateId('job'),
        companyId: jobInput.companyId || matchedCompany?.id || null,
        clientName: jobInput.clientName?.trim() || '',
        companyName:
          jobInput.companyName?.trim() || matchedCompany?.name || 'Walk-in / Quick Job',
        mobileNo: jobInput.mobileNo?.trim() || '',
        location: jobInput.location?.trim() || '',
        jobTitle: title,
        jobName: title,
        inputs: jobInput.inputs || {},
        results,
        status: jobInput.status || 'Quoted',
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        isDeleted: false,
      };

      setJobs((prev) => [newJob, ...prev]);

      if (storageMode === 'supabase' && supabase) {
        const payload = buildDbJobPayload(newJob);
        const { error } = await supabase.from('jobs').insert(payload);
        if (error) {
          notify(`Saved locally; Supabase sync warning: ${error.message}`, 'warning');
        } else {
          notify(`Calculation saved to Cloud ("${newJob.jobName}")!`, 'success');
          return newJob;
        }
      }

      notify(`Calculation saved ("${newJob.jobName}")!`, 'success');
      return newJob;
    },
    [companies, notify, storageMode]
  );

  const updateJob = useCallback(
    async (id, updates) => {
      const now = new Date().toISOString();
      const title = updates.jobName?.trim() || updates.jobTitle?.trim();
      let updatedRecord = null;

      setJobs((prev) =>
        prev.map((j) => {
          if (j.id !== id) return j;
          const nextInputs = updates.inputs ? { ...j.inputs, ...updates.inputs } : j.inputs;
          const nextResults = updates.results || calculateBoxMetrics(nextInputs);
          updatedRecord = {
            ...j,
            ...updates,
            jobTitle: title || j.jobTitle,
            jobName: title || j.jobName,
            inputs: nextInputs,
            results: nextResults,
            updatedAt: now,
          };
          return updatedRecord;
        })
      );

      if (storageMode === 'supabase' && supabase && updatedRecord) {
        const payload = buildDbJobPayload(updatedRecord);
        let { error } = await supabase.from('jobs').update(payload).eq('id', id);
        if (error && /failed to fetch|network/i.test(error.message)) {
          const retry = await supabase.from('jobs').upsert(payload, { onConflict: 'id' });
          error = retry.error;
        }
        if (error) {
          notify(`Updated locally; Supabase sync warning: ${error.message}`, 'warning');
        } else {
          notify('Calculation updated in Cloud!', 'success');
          return;
        }
      }
      notify('Calculation updated!', 'success');
    },
    [notify, storageMode]
  );

  const softDeleteJob = useCallback(
    async (id) => {
      const deletedAt = new Date().toISOString();
      const targetJob = jobs.find((j) => j.id === id);
      const updatedJob = targetJob
        ? { ...targetJob, isDeleted: true, deletedAt, updatedAt: deletedAt }
        : null;

      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, isDeleted: true, deletedAt } : j))
      );

      if (storageMode === 'supabase' && supabase) {
        try {
          let { error } = await supabase
            .from('jobs')
            .update({ is_deleted: true, deleted_at: deletedAt, updated_at: deletedAt })
            .eq('id', id);

          if (error && /failed to fetch|network/i.test(error.message) && updatedJob) {
            const retry = await supabase
              .from('jobs')
              .upsert(buildDbJobPayload(updatedJob), { onConflict: 'id' });
            error = retry.error;
          }

          if (error) {
            notify(`Moved to Recycle Bin locally; sync warning: ${error.message}`, 'warning');
          }
        } catch (err) {
          notify(
            `Moved to Recycle Bin locally; sync warning: ${err?.message || 'Network error'}`,
            'warning'
          );
        }
      }
      notify('Job moved to Recycle Bin.', 'info');
    },
    [jobs, notify, storageMode]
  );

  const restoreJob = useCallback(
    async (id) => {
      const now = new Date().toISOString();
      const targetJob = jobs.find((j) => j.id === id);
      const updatedJob = targetJob
        ? { ...targetJob, isDeleted: false, deletedAt: null, updatedAt: now }
        : null;

      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, isDeleted: false, deletedAt: null } : j))
      );

      if (storageMode === 'supabase' && supabase) {
        try {
          let { error } = await supabase
            .from('jobs')
            .update({ is_deleted: false, deleted_at: null, updated_at: now })
            .eq('id', id);

          if (error && /failed to fetch|network/i.test(error.message) && updatedJob) {
            const retry = await supabase
              .from('jobs')
              .upsert(buildDbJobPayload(updatedJob), { onConflict: 'id' });
            error = retry.error;
          }

          if (error) {
            notify(`Restored locally; sync warning: ${error.message}`, 'warning');
          }
        } catch (err) {
          notify(`Restored locally; sync warning: ${err?.message || 'Network error'}`, 'warning');
        }
      }
      notify('Job restored from Recycle Bin.', 'success');
    },
    [jobs, notify, storageMode]
  );

  const permanentDeleteJob = useCallback(
    async (id) => {
      setJobs((prev) => prev.filter((j) => j.id !== id));

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase.from('jobs').delete().eq('id', id);
        if (error) {
          notify(`Deleted locally; sync warning: ${error.message}`, 'warning');
        }
      }
      notify('Job permanently deleted.', 'info');
    },
    [notify, storageMode]
  );

  const emptyRecycleBin = useCallback(async () => {
    const deletedIds = jobs.filter((j) => j.isDeleted || j.deletedAt).map((j) => j.id);
    if (deletedIds.length === 0) return;

    setJobs((prev) => prev.filter((j) => !j.isDeleted && !j.deletedAt));

    if (storageMode === 'supabase' && supabase) {
      const { error } = await supabase.from('jobs').delete().in('id', deletedIds);
      if (error) {
        notify(`Emptied locally; sync warning: ${error.message}`, 'warning');
      }
    }
    notify('Recycle Bin emptied.', 'info');
  }, [jobs, notify, storageMode]);

  const activeJobs = useMemo(
    () => jobs.filter((j) => !j.isDeleted && !j.deletedAt),
    [jobs]
  );
  const recycleBinJobs = useMemo(
    () => jobs.filter((j) => Boolean(j.isDeleted || j.deletedAt)),
    [jobs]
  );

  const value = {
    companies,
    activeJobs,
    recycleBinJobs,
    storageMode,
    loading,
    notifications,
    notify,
    dismissNotification,
    retryConnection: initializeStore,
    addCompany,
    updateCompany,
    deleteCompany,
    addJob,
    updateJob,
    softDeleteJob,
    restoreJob,
    permanentDeleteJob,
    emptyRecycleBin,
  };

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}

export function useJobs() {
  const ctx = useContext(JobsContext);
  if (!ctx) {
    throw new Error('useJobs must be used within a JobsProvider');
  }
  return ctx;
}
