import React, { useMemo, useState } from 'react';
import { ArrowLeft, Building2, Plus, Search, X } from 'lucide-react';
import CompanyCard from '../components/CompanyCard';
import Loader from '../components/Loader';
import { useJobs } from '../context/JobsContext';
import { sanitizeMobile, sanitizeTextOnly } from '../utils/validation';

export default function CompaniesPage({ onNavigate, onOpenQuickAdd }) {
  const { companies, activeJobs, addCompany, loading } = useJobs();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    clientName: '',
    mobileNo: '',
    location: '',
  });

  // Combine companies derived from activeJobs and standalone companies
  const mergedCompanies = useMemo(() => {
    const map = new Map();

    activeJobs.forEach((job) => {
      const key = (job.companyName || 'Walk-in / Quick Job').trim();
      const normKey = key.toLowerCase();
      if (!map.has(normKey)) {
        map.set(normKey, {
          id: job.companyId || key,
          companyName: key,
          clientName: job.clientName || '',
          mobileNo: job.mobileNo || '',
          location: job.location || '',
          jobCount: 0,
        });
      }
      const entry = map.get(normKey);
      entry.jobCount += 1;
      if (!entry.clientName && job.clientName) entry.clientName = job.clientName;
      if (!entry.mobileNo && job.mobileNo) entry.mobileNo = job.mobileNo;
      if (!entry.location && job.location) entry.location = job.location;
    });

    companies.forEach((c) => {
      const key = (c.name || '').trim();
      const normKey = key.toLowerCase();
      if (!key) return;
      if (!map.has(normKey)) {
        map.set(normKey, {
          id: c.id,
          companyName: key,
          clientName: c.clientName || c.contactPerson || '',
          mobileNo: c.mobileNo || c.phone || '',
          location: c.location || c.address || '',
          jobCount: 0,
        });
      }
    });

    return Array.from(map.values());
  }, [activeJobs, companies]);

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mergedCompanies;
    return mergedCompanies.filter(
      (c) =>
        c.companyName.toLowerCase().includes(q) ||
        c.clientName.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.mobileNo.toLowerCase().includes(q)
    );
  }, [mergedCompanies, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await addCompany(form);
    setForm({ name: '', clientName: '', mobileNo: '', location: '' });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => onNavigate?.('dashboard')}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Companies ({mergedCompanies.length})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Complete list of client companies and their active box job counts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-700"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Close Form' : 'Add Company'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm dark:border-amber-800/60 dark:bg-black"
        >
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            New Client Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Bharat Foods Pvt. Ltd."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Client Name
              </label>
              <input
                type="text"
                value={form.clientName}
                onChange={(e) =>
                  setForm({ ...form, clientName: sanitizeTextOnly(e.target.value) })
                }
                placeholder="e.g. Amit Patel"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Mobile No
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={form.mobileNo}
                onChange={(e) =>
                  setForm({ ...form, mobileNo: sanitizeMobile(e.target.value) })
                }
                placeholder="9820144510"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: sanitizeTextOnly(e.target.value) })
                }
                placeholder="Industrial Estate, City"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-neutral-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Save Company
            </button>
          </div>
        </form>
      )}

      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, client, location, mobile..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-black dark:text-white dark:placeholder-slate-400"
        />
      </div>

      {loading ? (
        <Loader message="Loading companies..." />
      ) : filteredCompanies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-neutral-800 dark:bg-black">
          <Building2 className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No companies yet
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add your first client company or start a new calculation.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies.map((company) => (
            <CompanyCard
              key={company.companyName}
              company={company}
              jobCount={company.jobCount}
              onSelect={(c) => onNavigate?.('company-detail', c.companyName)}
              onNewJobForCompany={(c) => onOpenQuickAdd?.(c)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
