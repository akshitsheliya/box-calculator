import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import Navbar from './components/Navbar';
import NewJobModal from './components/NewJobModal';
import QuickJobModal from './components/QuickJobModal';
import SummaryModal from './components/SummaryModal';
import { JobsProvider, useJobs } from './context/JobsContext';
import CalculatorPage from './pages/CalculatorPage';
import CompaniesPage from './pages/CompaniesPage';
import DashboardPage from './pages/DashboardPage';
import JobsPage from './pages/JobsPage';
import RecycleBinPage from './pages/RecycleBinPage';

const PATH_TO_PAGE = {
  '/': 'dashboard',
  '/dashboard': 'dashboard',
  '/calculator': 'calculator',
  '/companies': 'companies',
  '/jobs': 'jobs',
  '/recycle-bin': 'recycle-bin',
};

const PAGE_TO_PATH = {
  dashboard: '/',
  calculator: '/calculator',
  companies: '/companies',
  jobs: '/jobs',
  'recycle-bin': '/recycle-bin',
};

function parseRoute(pathname) {
  const clean = pathname?.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/companies/')) {
    const rawName = clean.slice('/companies/'.length);
    if (rawName) {
      return {
        page: 'company-detail',
        selectedCompany: decodeURIComponent(rawName),
      };
    }
  }
  return {
    page: PATH_TO_PAGE[clean] || 'dashboard',
    selectedCompany: null,
  };
}

function NotificationStack() {
  const { notifications, dismissNotification } = useJobs();
  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
      {notifications.map((n) => {
        const isWarn = n.type === 'warning';
        const isSuccess = n.type === 'success';
        return (
          <div
            key={n.id}
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs shadow-lg backdrop-blur ${
              isWarn
                ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/90 dark:text-amber-200'
                : isSuccess
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200'
                  : 'border-slate-200 bg-white text-slate-800 dark:border-neutral-800 dark:bg-black dark:text-neutral-100'
            }`}
          >
            {isWarn ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : isSuccess ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            )}
            <p className="flex-1 leading-relaxed">{n.message}</p>
            <button
              type="button"
              onClick={() => dismissNotification(n.id)}
              className="rounded p-0.5 opacity-60 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function AppShell() {
  const initialRoute = parseRoute(window.location.pathname);
  const [currentPage, setCurrentPage] = useState(initialRoute.page);
  const [selectedCompany, setSelectedCompany] = useState(initialRoute.selectedCompany);
  const [newJobOpen, setNewJobOpen] = useState(false);
  const [quickAddContext, setQuickAddContext] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [prefillClient, setPrefillClient] = useState(null);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('boxcraft_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const applyTheme = (nextTheme) => {
    const root = document.documentElement;
    if (nextTheme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem('boxcraft_theme', nextTheme);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage, selectedCompany]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname);
      setCurrentPage(next.page);
      setSelectedCompany(next.selectedCompany);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      return next;
    });
  };

  const handleNavigate = (page, companyName = null) => {
    if (page !== 'calculator') {
      setEditingJob(null);
      setPrefillClient(null);
    }

    if (page === 'company-detail' && companyName) {
      setCurrentPage('company-detail');
      setSelectedCompany(companyName);
      const targetPath = `/companies/${encodeURIComponent(companyName)}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      return;
    }

    setCurrentPage(page);
    setSelectedCompany(null);
    const targetPath = PAGE_TO_PATH[page] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const handleEditJob = (job) => {
    setPrefillClient(null);
    setEditingJob(job);
    handleNavigate('calculator');
  };

  const handleProceedToCalculator = (clientData) => {
    setEditingJob(null);
    setPrefillClient(clientData);
    handleNavigate('calculator');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-black dark:text-neutral-100">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenNewJob={() => setNewJobOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {(currentPage === 'dashboard' || currentPage === 'company-detail') && (
          <DashboardPage
            selectedCompanyName={selectedCompany}
            onSelectCompany={(name) =>
              name ? handleNavigate('company-detail', name) : handleNavigate('dashboard')
            }
            onOpenNewJob={() => setNewJobOpen(true)}
            onOpenQuickAdd={(companyCtx) => setQuickAddContext(companyCtx)}
            onViewSummary={(job) => setSelectedJob(job)}
            onEditJob={handleEditJob}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'calculator' && (
          <CalculatorPage
            editingJob={editingJob}
            prefillClient={prefillClient}
            onClearEdit={() => {
              setEditingJob(null);
              setPrefillClient(null);
            }}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'companies' && (
          <CompaniesPage
            onNavigate={handleNavigate}
            onOpenQuickAdd={(companyCtx) => setQuickAddContext(companyCtx)}
          />
        )}
        {currentPage === 'jobs' && (
          <JobsPage
            onNavigate={handleNavigate}
            onOpenQuickAdd={(companyCtx) => setQuickAddContext(companyCtx)}
            onViewSummary={(job) => setSelectedJob(job)}
            onEditJob={handleEditJob}
          />
        )}
        {currentPage === 'recycle-bin' && <RecycleBinPage />}
      </main>

      <NewJobModal
        isOpen={newJobOpen}
        onClose={() => setNewJobOpen(false)}
        onProceed={handleProceedToCalculator}
      />
      <QuickJobModal
        isOpen={Boolean(quickAddContext)}
        companyContext={quickAddContext}
        onClose={() => setQuickAddContext(null)}
        onProceed={handleProceedToCalculator}
      />
      <SummaryModal job={selectedJob} onClose={() => setSelectedJob(null)} />
      <NotificationStack />
    </div>
  );
}

export default function App() {
  return (
    <JobsProvider>
      <AppShell />
    </JobsProvider>
  );
}
