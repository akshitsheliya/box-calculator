import React from 'react';
import { Building2, MapPin, Phone, Plus, Trash2, User } from 'lucide-react';

export default function CompanyCard({
  company,
  jobCount = 0,
  onSelect,
  onNewJobForCompany,
  onDelete,
}) {
  const name = company.companyName || company.name;
  const clientName = company.clientName || company.contactPerson;
  const mobileNo = company.mobileNo || company.phone;
  const location = company.location || company.address;

  return (
    <div
      onClick={() => onSelect?.(company)}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={(e) => {
        if (onSelect && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onSelect(company);
        }
      }}
      className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition dark:border-neutral-800 dark:bg-black ${
        onSelect
          ? 'cursor-pointer hover:border-amber-400 hover:shadow-md dark:hover:border-amber-500'
          : ''
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{name}</h3>
              {clientName && (
                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>{clientName}</span>
                </p>
              )}
            </div>
          </div>

          <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-500/20 dark:text-amber-300">
            {jobCount} {jobCount === 1 ? 'Job' : 'Jobs'}
          </span>
        </div>

        {/* Location & Mobile Badges */}
        <div className="mt-4 flex flex-wrap gap-2">
          {location && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-neutral-950 dark:text-slate-300">
              <MapPin className="h-3 w-3 text-slate-500 dark:text-slate-400" />
              {location}
            </span>
          )}
          {mobileNo && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 tabular-nums dark:bg-neutral-950 dark:text-slate-300">
              <Phone className="h-3 w-3 text-slate-500 dark:text-slate-400" />
              {mobileNo}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800">
        {onNewJobForCompany ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNewJobForCompany(company);
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            New Job for this Company
          </button>
        ) : (
          <div />
        )}

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(company.id);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>
    </div>
  );
}
