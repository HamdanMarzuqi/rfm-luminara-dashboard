import { useMemo, useState } from 'react';
import {
  LayoutGrid,
  Users,
  BookOpen,
  Database,
  Menu,
  X,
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

  const aggregated = useMemo(
    () => aggregatePatientsFromVisits(dataset?.visits || []),
    [dataset]
  );

  const hasData = aggregated.patients.length > 0;
  const referenceDate = customReferenceDate || aggregated.maxDate || new Date().toISOString().slice(0, 10);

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
    setActiveTab('overview');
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
    setActiveTab('datasource');
  };

  const handleSelectSegment = (segKey) => {
    setSelectedSegment(segKey);
    setActiveTab('patients');
  };

  const handleResetThresholds = () => {
    setCustomThresholds(null);
    setCustomReferenceDate('');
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
              <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
                {NAV_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-hover)]'
                          : 'text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]'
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
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="inline-flex items-center justify-center rounded-lg border border-[var(--color-rule)] p-2 text-[var(--color-ink)] md:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          )}
        </div>

        {/* Mobile navigation drawer */}
        {hasData && mobileMenuOpen && (
          <div className="border-t border-[var(--color-rule)] bg-[var(--color-surface)] px-4 py-3 md:hidden">
            <div className="grid grid-cols-2 gap-2">
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                      active
                        ? 'bg-[var(--color-accent)] text-white'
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
        )}
      </header>

      {/* Main Content */}
      {!hasData ? (
        <main>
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
              onOpenMerge={() => setActiveTab('datasource')}
            />
          )}

          {activeTab === 'overview' && (
            <SegmentOverview
              analytics={analytics}
              onSelectSegment={handleSelectSegment}
            />
          )}

          {activeTab === 'patients' && (
            <PatientTable
              patients={analytics.patients}
              segmentStats={analytics.segmentStats}
              selectedSegment={selectedSegment}
              onChangeSegment={setSelectedSegment}
              onSelectPatient={setSelectedPatient}
            />
          )}

          {activeTab === 'strategy' && (
            <StrategyPlaybook
              segmentStats={analytics.segmentStats}
              onSelectSegment={handleSelectSegment}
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
    </div>
  );
}
