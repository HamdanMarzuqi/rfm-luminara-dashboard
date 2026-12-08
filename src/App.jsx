import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGrid,
  Users,
  BookOpen,
  Database,
  Menu,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  aggregatePatientsFromVisits,
  computeDefaultThresholds,
  computeRfmAnalytics,
  mergeRmeDatasets,
} from './utils/rmeRfmParser';
import { formatDateRange } from './utils/formatters';
import UploadPanel from './components/UploadPanel';
import ThresholdControls from './components/ThresholdControls';
import SegmentOverview from './components/SegmentOverview';
import PatientTable from './components/PatientTable';
import StrategyPlaybook from './components/StrategyPlaybook';
import PatientDetailDrawer from './components/PatientDetailDrawer';

const NAV_TABS = [
  { id: 'overview', label: 'Ringkasan RFM', icon: LayoutGrid },
  { id: 'patients', label: 'Daftar Pasien', icon: Users },
  { id: 'strategy', label: 'Panduan Strategi', icon: BookOpen },
  { id: 'datasource', label: 'Sumber Data', icon: Database },
];

export default function App() {
  const [dataset, setDataset] = useState(null);
  const [activeTab, setActiveTab] = useState('datasource');
  const [selectedSegment, setSelectedSegment] = useState('ALL');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [customThresholds, setCustomThresholds] = useState(null);
  const [customReferenceDate, setCustomReferenceDate] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const navContainerRef = useRef(null);
  const navBtnRefs = useRef({});
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, ready: false });

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const aggregated = useMemo(
    () => aggregatePatientsFromVisits(dataset?.visits || []),
    [dataset]
  );

  const hasData = aggregated.patients.length > 0;
  const referenceDate = customReferenceDate || aggregated.maxDate || new Date().toISOString().slice(0, 10);

  const updateNavIndicator = useCallback(() => {
    const container = navContainerRef.current;
    const activeEl = navBtnRefs.current[activeTab];
    if (!container || !activeEl) return;
    const cRect = container.getBoundingClientRect();
    const bRect = activeEl.getBoundingClientRect();
    setIndicatorStyle({
      left: bRect.left - cRect.left,
      width: bRect.width,
      ready: true,
    });
  }, [activeTab]);

  useLayoutEffect(() => {
    if (!hasData) return;
    updateNavIndicator();
    window.addEventListener('resize', updateNavIndicator);
    return () => window.removeEventListener('resize', updateNavIndicator);
  }, [hasData, updateNavIndicator]);

  const switchTab = useCallback((tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    if (window.scrollY > 140) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const defaultThresholds = useMemo(
    () => computeDefaultThresholds(aggregated.patients, referenceDate, aggregated.spanDays),
    [aggregated.patients, referenceDate, aggregated.spanDays]
  );

  const activeThresholds = customThresholds || defaultThresholds;

  const analytics = useMemo(
    () => computeRfmAnalytics(aggregated.patients, activeThresholds, referenceDate),
    [aggregated.patients, activeThresholds, referenceDate]
  );

  const handleReplaceDataset = (newDataset) => {
    setDataset(newDataset);
    setCustomThresholds(null);
    setCustomReferenceDate('');
    setSelectedSegment('ALL');
    setSelectedPatient(null);
    switchTab('overview');
  };

  const handleMergeDataset = (incoming) => {
    setDataset((prev) => mergeRmeDatasets(prev, incoming));
    setCustomThresholds(null);
    setCustomReferenceDate('');
    setSelectedPatient(null);
  };

  const handleClearDataset = () => {
    setDataset(null);
    setCustomThresholds(null);
    setCustomReferenceDate('');
    setSelectedSegment('ALL');
    setSelectedPatient(null);
    switchTab('datasource');
  };

  const handleSelectSegment = (segKey) => {
    setSelectedSegment(segKey);
    switchTab('patients');
  };

  const handleResetThresholds = () => {
    setCustomThresholds(null);
    setCustomReferenceDate('');
    showToast('Ambang batas RFM dikembalikan ke rekomendasi otomatis.');
  };

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-rule)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/luminara-logo.png"
              alt="Luminara Dental Clinic"
              className="h-9 w-auto shrink-0 object-contain sm:h-10"
            />
            <div className="hidden h-7 w-px bg-[var(--color-rule-strong)] sm:block" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-hover)]">
                RFM Segmentation
              </p>
              <p className="truncate text-[11px] text-[var(--color-muted)]">
                Analitik Retensi Pasien
              </p>
            </div>
          </div>

          {hasData && (
            <>
              <nav
                ref={navContainerRef}
                className="relative hidden items-center gap-1 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-1 md:flex"
                aria-label="Navigasi utama"
              >
                <span
                  aria-hidden="true"
                  className="nav-indicator pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-[var(--color-surface)] shadow-xs ring-1 ring-[var(--color-accent-border)]"
                  style={{
                    width: indicatorStyle.width,
                    transform: `translateX(${indicatorStyle.left}px)`,
                    opacity: indicatorStyle.ready ? 1 : 0,
                  }}
                />
                {NAV_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        navBtnRefs.current[tab.id] = el;
                      }}
                      type="button"
                      onClick={() => switchTab(tab.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`btn-tactile relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                        active
                          ? 'text-[var(--color-accent-hover)]'
                          : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <div className="hidden items-center gap-2 lg:flex">
                <span className="tabular-nums-mono rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-1 text-[11px] font-medium text-[var(--color-ink-soft)]">
                  {formatDateRange(aggregated.minDate, aggregated.maxDate)}
                </span>
              </div>

              <button
                type="button"
                aria-label="Buka menu navigasi"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="btn-tactile inline-flex items-center justify-center rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-2 text-[var(--color-ink)] hover:border-[var(--color-accent-border)] md:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          )}
        </div>

        {/* Mobile navigation drawer */}
        {hasData && (
          <div
            className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out md:hidden ${
              mobileMenuOpen ? 'grid-rows-[1fr] opacity-100 border-t border-[var(--color-rule)]' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="min-h-0 bg-[var(--color-surface)] px-4">
              <div className="py-3">
                <div className="grid grid-cols-2 gap-2">
                  {NAV_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => switchTab(tab.id)}
                        className={`btn-tactile inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                          active
                            ? 'bg-[var(--color-accent)] text-white shadow-xs'
                            : 'border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-soft)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <p className="tabular-nums-mono mt-2.5 text-center text-[11px] text-[var(--color-muted)]">
                  Periode RME: {formatDateRange(aggregated.minDate, aggregated.maxDate)}
                </p>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      {!hasData ? (
        <main className="view-enter">
          <UploadPanel
            dataset={dataset}
            dateRange={{ minDate: aggregated.minDate, maxDate: aggregated.maxDate }}
            patientCount={aggregated.patients.length}
            onReplaceDataset={handleReplaceDataset}
            onMergeDataset={handleMergeDataset}
            onClearDataset={handleClearDataset}
          />
        </main>
      ) : (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {activeTab !== 'datasource' && (
            <ThresholdControls
              thresholds={activeThresholds}
              defaultThresholds={defaultThresholds}
              referenceDate={referenceDate}
              maxDataDate={aggregated.maxDate}
              spanDays={aggregated.spanDays}
              onChangeThresholds={setCustomThresholds}
              onChangeReferenceDate={setCustomReferenceDate}
              onResetThresholds={handleResetThresholds}
              onOpenMerge={() => switchTab('datasource')}
            />
          )}

          <div key={activeTab} className="view-enter">
            {activeTab === 'overview' && (
              <SegmentOverview
                analytics={analytics}
                onSelectSegment={handleSelectSegment}
                onNotify={showToast}
              />
            )}

            {activeTab === 'patients' && (
              <PatientTable
                patients={analytics.patients}
                segmentStats={analytics.segmentStats}
                selectedSegment={selectedSegment}
                onChangeSegment={setSelectedSegment}
                onSelectPatient={setSelectedPatient}
                onNotify={showToast}
              />
            )}

            {activeTab === 'strategy' && (
              <StrategyPlaybook
                segmentStats={analytics.segmentStats}
                onSelectSegment={handleSelectSegment}
                onNotify={showToast}
              />
            )}

            {activeTab === 'datasource' && (
              <UploadPanel
                dataset={dataset}
                dateRange={{ minDate: aggregated.minDate, maxDate: aggregated.maxDate }}
                patientCount={aggregated.patients.length}
                onReplaceDataset={handleReplaceDataset}
                onMergeDataset={handleMergeDataset}
                onClearDataset={handleClearDataset}
              />
            )}
          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="mt-10 border-t border-[var(--color-rule)] bg-[var(--color-surface)] py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[var(--color-muted)] sm:flex-row sm:px-6 lg:px-8">
          <span>Luminara Aesthetic Dental Clinic · RFM Patient Segmentation Dashboard</span>
          <span>Pemrosesan data RME lokal (client-side)</span>
        </div>
      </footer>

      <PatientDetailDrawer
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
      />

      {/* Soft confirmation toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-[var(--color-accent-border)] bg-[var(--color-surface)] px-4 py-3 text-xs font-medium text-[var(--color-ink)] shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
