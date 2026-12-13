import React, { useMemo, useState } from 'react';
import { ArrowLeft, Package, Search } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';
import { useJobs } from '../context/JobsContext';

export default function JobsPage({
  onNavigate,
  onOpenQuickAdd,
  onViewSummary,
  onEditJob,
}) {
  const { activeJobs, softDeleteJob, loading } = useJobs();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeJobs;
    return activeJobs.filter(
      (j) =>
        (j.jobName || j.jobTitle || '').toLowerCase().includes(q) ||
        (j.companyName || '').toLowerCase().includes(q) ||
        (j.clientName || '').toLowerCase().includes(q) ||
        (j.location || '').toLowerCase().includes(q)
    );
  }, [activeJobs, search]);

  return (
    <div className="space-y-6">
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
          All Active Box Jobs ({activeJobs.length})
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Complete list of all corrugated box calculations across every company.
        </p>
      </div>

      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search job name, company, client..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-neutral-800 dark:bg-black dark:text-white dark:placeholder-slate-400"
        />
      </div>

      {loading ? (
        <Loader message="Loading box jobs..." />
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-neutral-800 dark:bg-black">
          <Package className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            No box jobs found
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Create a new calculation to see your box jobs here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onViewSummary={onViewSummary}
              onEdit={onEditJob}
              onDelete={() => setDeleteTarget(job)}
              onQuickAdd={(j) =>
                onOpenQuickAdd?.({
                  companyName: j.companyName,
                  clientName: j.clientName,
                  mobileNo: j.mobileNo,
                  location: j.location,
                })
              }
            />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Move Job to Recycle Bin?"
        message={`Are you sure you want to delete "${
          deleteTarget?.jobName || deleteTarget?.jobTitle
        }"? You can restore it later from the Recycle Bin.`}
        confirmLabel="Yes, Delete"
        variant="danger"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await softDeleteJob(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
