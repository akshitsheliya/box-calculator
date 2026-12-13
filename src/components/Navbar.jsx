import React, { useState } from 'react';
import {
  Box,
  Building2,
  Calculator,
  Cloud,
  HardDrive,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useJobs } from '../context/JobsContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'recycle-bin', label: 'Recycle Bin', icon: Trash2 },
];

export default function Navbar({
  currentPage,
  onNavigate,
  onOpenNewJob,
  theme,
  onToggleTheme,
}) {
  const { storageMode, recycleBinJobs, retryConnection } = useJobs();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-black/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-white shadow-sm">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
              BoxCraft
            </span>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Corrugated Sheet & Rate
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id;
            const binCount = id === 'recycle-bin' ? recycleBinJobs.length : 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {binCount > 0 && (
                  <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-neutral-900 dark:text-slate-200">
                    {binCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle dark mode"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-neutral-800 dark:bg-black dark:text-amber-300 dark:hover:bg-neutral-900"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={retryConnection}
            title={
              storageMode === 'supabase'
                ? 'Connected to Supabase Cloud'
                : 'Using LocalStorage fallback (click to retry Supabase)'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
              storageMode === 'supabase'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            }`}
          >
            {storageMode === 'supabase' ? (
              <Cloud className="h-3.5 w-3.5" />
            ) : storageMode === 'checking' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <HardDrive className="h-3.5 w-3.5" />
            )}
            <span>
              {storageMode === 'supabase'
                ? 'Cloud Sync'
                : storageMode === 'checking'
                  ? 'Connecting...'
                  : 'Local Mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenNewJob}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-700"
          >
            <Plus className="h-4 w-4" />
            <span>New Calculation</span>
          </button>
        </div>

        {/* Mobile Actions & Menu Toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle dark mode"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-neutral-800 dark:bg-black dark:text-amber-300"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-neutral-900"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-black md:hidden">
          <div className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = currentPage === id;
              const binCount = id === 'recycle-bin' ? recycleBinJobs.length : 0;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNav(id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-neutral-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {binCount > 0 && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-neutral-900 dark:text-slate-200">
                      {binCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 dark:border-neutral-800">
            <button
              type="button"
              onClick={retryConnection}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                storageMode === 'supabase'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
              }`}
            >
              {storageMode === 'supabase' ? (
                <Cloud className="h-3.5 w-3.5" />
              ) : storageMode === 'checking' ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <HardDrive className="h-3.5 w-3.5" />
              )}
              <span>
                {storageMode === 'supabase'
                  ? 'Cloud Sync Active'
                  : storageMode === 'checking'
                    ? 'Connecting...'
                    : 'Local Mode (Tap to Retry)'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenNewJob();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              New Calculation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
