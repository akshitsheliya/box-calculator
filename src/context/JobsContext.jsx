import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { checkSupabaseConnection, supabase } from '../lib/supabase';
import { calculateBoxMetrics } from '../utils/calculations';

const JobsContext = createContext(null);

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

function getSeedData() {
  const company1Id = generateId('comp');
  const company2Id = generateId('comp');

  const companies = [
    {
      id: company1Id,
      name: 'Apex Agro & Foods Pvt. Ltd.',
      contactPerson: 'Rajeshbhai Patel',
      phone: '9820144510',
      email: 'procurement@apexagro.in',
      gstin: '24AABCA1234F1Z5',
      address: 'GIDC Phase II, Ahmedabad',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: company2Id,
      name: 'NovaTech Packaging',
      contactPerson: 'Priya Shah',
      phone: '9845077821',
      email: 'orders@novatech.co.in',
      gstin: '24AABCN9876K1Z2',
      address: 'Metoda GIDC, Rajkot',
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
      boxCode: 'APX-3P-074381',
      inputs: job1Inputs,
      results: calculateBoxMetrics(job1Inputs),
      status: 'Quoted',
      notes: '3-Ply standard kraft carton.',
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
        supabase
          .from('box_jobs')
          .select('*')
          .order('created_at', { ascending: false }),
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
        contactPerson: c.contact_person || '',
        phone: c.phone || '',
        email: c.email || '',
        gstin: c.gstin || '',
        address: c.address || '',
        createdAt: c.created_at,
      }));

      const mappedJobs = (jobsRes.data || []).map((j) => ({
        id: j.id,
        companyId: j.company_id || null,
        clientName: j.client_name || '',
        companyName: j.company_name || 'Walk-in / Quick Job',
        mobileNo: j.mobile_no || '',
        location: j.location || '',
        jobTitle: j.job_name || j.job_title || 'Untitled Box Job',
        jobName: j.job_name || j.job_title || 'Untitled Box Job',
        boxCode: j.box_code || '',
        inputs: j.inputs || {},
        results: j.results || calculateBoxMetrics(j.inputs || {}),
        status: j.status || 'Quoted',
        notes: j.notes || '',
        createdAt: j.created_at,
        updatedAt: j.updated_at || j.created_at,
        deletedAt: j.deleted_at || null,
        isDeleted: Boolean(j.is_deleted ?? j.deleted_at),
      }));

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

  // --- Company CRUD ---
  const addCompany = useCallback(
    async (companyInput) => {
      const newCompany = {
        id: generateId('comp'),
        name: companyInput.name?.trim() || 'Untitled Company',
        contactPerson: companyInput.contactPerson?.trim() || '',
        phone: companyInput.phone?.trim() || '',
        email: companyInput.email?.trim() || '',
        gstin: companyInput.gstin?.trim() || '',
        address: companyInput.address?.trim() || '',
        createdAt: new Date().toISOString(),
      };

      setCompanies((prev) => [newCompany, ...prev]);

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase.from('companies').insert({
          id: newCompany.id,
          name: newCompany.name,
          contact_person: newCompany.contactPerson,
          phone: newCompany.phone,
          email: newCompany.email,
          gstin: newCompany.gstin,
          address: newCompany.address,
          created_at: newCompany.createdAt,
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
      setCompanies((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('companies')
          .update({
            name: updates.name,
            contact_person: updates.contactPerson,
            phone: updates.phone,
            email: updates.email,
            gstin: updates.gstin,
            address: updates.address,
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

  // --- Job CRUD (box_jobs) ---
  const addJob = useCallback(
    async (jobInput) => {
      const results = jobInput.results || calculateBoxMetrics(jobInput.inputs || {});
      const matchedCompany = companies.find((c) => c.id === jobInput.companyId);
      const now = new Date().toISOString();
      const title =
        jobInput.jobName?.trim() || jobInput.jobTitle?.trim() || 'Untitled Box Job';

      const newJob = {
        id: generateId('job'),
        companyId: jobInput.companyId || null,
        clientName: jobInput.clientName?.trim() || '',
        companyName:
          jobInput.companyName?.trim() || matchedCompany?.name || 'Walk-in / Quick Job',
        mobileNo: jobInput.mobileNo?.trim() || '',
        location: jobInput.location?.trim() || '',
        jobTitle: title,
        jobName: title,
        boxCode: jobInput.boxCode?.trim() || '',
        inputs: jobInput.inputs || {},
        results,
        status: jobInput.status || 'Quoted',
        notes: jobInput.notes?.trim() || '',
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        isDeleted: false,
      };

      setJobs((prev) => [newJob, ...prev]);

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase.from('box_jobs').insert({
          id: newJob.id,
          company_id: newJob.companyId,
          client_name: newJob.clientName,
          company_name: newJob.companyName,
          mobile_no: newJob.mobileNo,
          location: newJob.location,
          job_name: newJob.jobName,
          box_code: newJob.boxCode,
          inputs: newJob.inputs,
          results: newJob.results,
          status: newJob.status,
          notes: newJob.notes,
          created_at: newJob.createdAt,
          updated_at: newJob.updatedAt,
          is_deleted: false,
        });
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

      setJobs((prev) =>
        prev.map((j) => {
          if (j.id !== id) return j;
          const nextInputs = updates.inputs ? { ...j.inputs, ...updates.inputs } : j.inputs;
          const nextResults = updates.results || calculateBoxMetrics(nextInputs);
          return {
            ...j,
            ...updates,
            jobTitle: title || j.jobTitle,
            jobName: title || j.jobName,
            inputs: nextInputs,
            results: nextResults,
            updatedAt: now,
          };
        })
      );

      if (storageMode === 'supabase' && supabase) {
        const payload = {
          updated_at: now,
        };
        if (updates.clientName !== undefined) payload.client_name = updates.clientName;
        if (updates.companyName !== undefined) payload.company_name = updates.companyName;
        if (updates.mobileNo !== undefined) payload.mobile_no = updates.mobileNo;
        if (updates.location !== undefined) payload.location = updates.location;
        if (title) payload.job_name = title;
        if (updates.inputs !== undefined) payload.inputs = updates.inputs;
        if (updates.results !== undefined) payload.results = updates.results;
        if (updates.status !== undefined) payload.status = updates.status;
        if (updates.notes !== undefined) payload.notes = updates.notes;

        const { error } = await supabase.from('box_jobs').update(payload).eq('id', id);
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
      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, isDeleted: true, deletedAt } : j))
      );

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('box_jobs')
          .update({ is_deleted: true })
          .eq('id', id);
        if (error) {
          notify(`Moved to Recycle Bin locally; sync warning: ${error.message}`, 'warning');
        }
      }
      notify('Job moved to Recycle Bin.', 'info');
    },
    [notify, storageMode]
  );

  const restoreJob = useCallback(
    async (id) => {
      setJobs((prev) =>
        prev.map((j) => (j.id === id ? { ...j, isDeleted: false, deletedAt: null } : j))
      );

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('box_jobs')
          .update({ is_deleted: false })
          .eq('id', id);
        if (error) {
          notify(`Restored locally; sync warning: ${error.message}`, 'warning');
        }
      }
      notify('Job restored from Recycle Bin.', 'success');
    },
    [notify, storageMode]
  );

  const permanentDeleteJob = useCallback(
    async (id) => {
      setJobs((prev) => prev.filter((j) => j.id !== id));

      if (storageMode === 'supabase' && supabase) {
        const { error } = await supabase.from('box_jobs').delete().eq('id', id);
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
      const { error } = await supabase.from('box_jobs').delete().in('id', deletedIds);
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
