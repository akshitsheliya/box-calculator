import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  User,
} from 'lucide-react';
import CompanyCard from '../components/CompanyCard';
import JobCard from '../components/JobCard';
import { useJobs } from '../context/JobsContext';

export default function DashboardPage({
  onOpenNewJob,
  onOpenQuickAdd,
  onViewSummary,
  onEditJob,
}) {
  const { activeJobs, softDeleteJob, loading } = useJobs();
  const [search, setSearch] = useState('');
  const [selectedCompanyName, setSelectedCompanyName] = useState(null);

  // Group active jobs (is_deleted = false) by companyName
  const companyGroups = useMemo(() => {
    const map = new Map();
    activeJobs.forEach((job) => {
      const key = (job.companyName || 'Walk-in / Quick Job').trim();
      if (!map.has(key)) {
        map.set(key, {
          companyName: key,
          clientName: job.clientName || '',
          mobileNo: job.mobileNo || '',
          location: job.location || '',
          jobs: [],
        });
      }
      const group = map.get(key);
      group.jobs.push(job);
      if (!group.clientName && job.clientName) group.clientName = job.clientName;
      if (!group.mobileNo && job.mobileNo) group.mobileNo = job.mobileNo;
      if (!group.location && job.location) group.location = job.location;
    });
    return Array.from(map.values());
  }, [activeJobs]);

  const filteredCompanies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companyGroups;
    return companyGroups.filter(
      (g) =>
        g.companyName.toLowerCase().includes(q) ||
        g.clientName.toLowerCase().includes(q) ||
        g.location.toLowerCase().includes(q) ||
        g.mobileNo.toLowerCase().includes(q)
    );
  }, [companyGroups, search]);

  const activeCompanyGroup = useMemo(() => {
    if (!selectedCompanyName) return null;
    return companyGroups.find((g) => g.companyName === selectedCompanyName) || null;
  }, [companyGroups, selectedCompanyName]);

  // --- Company Detail / Sub-Cards View ---
  if (selectedCompanyName && activeCompanyGroup) {
    const q = search.trim().toLowerCase();
    const companyJobs = q
      ? activeCompanyGroup.jobs.filter((j) =>
          (j.jobName || j.jobTitle || '').toLowerCase().includes(q)
        )
      : activeCompanyGroup.jobs;

    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedCompanyName(null);
                setSearch('');
              }}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All Companies
            </button>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {activeCompanyGroup.companyName}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              {activeCompanyGroup.clientName && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium dark:border-neutral-800 dark:bg-neutral-950">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {activeCompanyGroup.clientName}
                </span>
              )}
              {activeCompanyGroup.location && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium dark:border-neutral-800 dark:bg-neutral-950">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {activeCompanyGroup.location}
                </span>
              )}
              {activeCompanyGroup.mobileNo && (
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium tabular-nums dark:border-neutral-800 dark:bg-neutral-950">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {activeCompanyGroup.mobileNo}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenQuickAdd(activeCompanyGroup)}
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-700"
          >
            <Plus className="h-4 w-4" />
            New Job for this Company
          </button>
        </div>

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs in this company..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-black dark:text-white dark:placeholder-slate-400"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companyJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onViewSummary={onViewSummary}
              onEdit={onEditJob}
              onDelete={softDeleteJob}
              onQuickAdd={(j) =>
                onOpenQuickAdd({
                  companyName: j.companyName,
                  clientName: j.clientName,
                  mobileNo: j.mobileNo,
                  location: j.location,
                })
              }
            />
          ))}
        </div>
      </div>
    );
  }

  // --- Hierarchical Dashboard: Company Cards Grid ---
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard &amp; Companies
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Click a company card to view its box jobs, or start a new calculation.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewJob}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-700"
        >
          <Plus className="h-4 w-4" />
          New Calculation
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-black">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Companies
            </span>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {companyGroups.length}
            </p>
          </div>
          <Building2 className="h-6 w-6 text-amber-600 dark:text-amber-400" />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-black">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Active Box Jobs
            </span>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
              {activeJobs.length}
            </p>
          </div>
          <Package className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, client, location, mobile..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-black dark:text-white dark:placeholder-slate-400"
        />
      </div>

      {/* Company Cards Grid */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-neutral-800 dark:bg-black dark:text-slate-400">
          Loading companies and box jobs...
        </div>
      ) : filteredCompanies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-neutral-800 dark:bg-black">
          <Building2 className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No companies found
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Start a new calculation to automatically create your first company card.
          </p>
          <button
            type="button"
            onClick={onOpenNewJob}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            <Plus className="h-4 w-4" />
            New Calculation
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies.map((group) => (
            <CompanyCard
              key={group.companyName}
              company={group}
              jobCount={group.jobs.length}
              onSelect={(g) => {
                setSelectedCompanyName(g.companyName);
                setSearch('');
              }}
              onNewJobForCompany={(g) => onOpenQuickAdd(g)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
