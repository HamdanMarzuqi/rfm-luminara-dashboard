import { useEffect, useState } from 'react';
import { X, Calendar, Stethoscope, Receipt } from 'lucide-react';
import { RFM_SEGMENT_MAP } from '../utils/rmeRfmParser';
import { formatIDR, formatDateID } from '../utils/formatters';

export default function PatientDetailDrawer({ patient, onClose }) {
  const [renderedPatient, setRenderedPatient] = useState(patient);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (patient) {
      setRenderedPatient(patient);
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setIsOpen(true));
      });
      return () => window.cancelAnimationFrame(raf);
    }

    setIsOpen(false);
    const timer = window.setTimeout(() => {
      setRenderedPatient(null);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [patient]);

  useEffect(() => {
    if (!patient) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [patient, onClose]);

  if (!renderedPatient) return null;
  const seg = RFM_SEGMENT_MAP[renderedPatient.segmentKey];
  const drawerState = isOpen ? 'open' : 'closing';

  return (
    <div
      className={`drawer-backdrop fixed inset-0 z-50 flex justify-end ${
        isOpen
          ? 'bg-black/30 opacity-100 backdrop-blur-[2px]'
          : 'pointer-events-none bg-black/0 opacity-0 backdrop-blur-0'
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detail pasien ${renderedPatient.name}`}
    >
      <div
        data-state={drawerState}
        className={`drawer-panel flex h-full w-full max-w-lg flex-col bg-[var(--color-surface)] ${
          isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-95'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--color-rule)] p-5">
          <div className="min-w-0">
            <p className="tabular-nums-mono text-xs font-semibold text-[var(--color-muted)]">
              No. RM: {renderedPatient.rm}
            </p>
            <h3 className="mt-1 text-xl font-semibold text-[var(--color-ink)]">
              {renderedPatient.name}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{ backgroundColor: seg.softBg, color: seg.text }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: seg.color }} />
                {seg.label}
              </span>
              <span className="tabular-nums-mono text-xs text-[var(--color-muted)]">
                {seg.profile}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="btn-tactile rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] p-1.5 text-[var(--color-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-ink)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* RFM Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3">
              <p className="text-[11px] text-[var(--color-muted)]">Recency (R)</p>
              <p className="tabular-nums-mono mt-1 text-base font-semibold text-[var(--color-ink)]">
                {renderedPatient.recencyDays} hari
              </p>
              <p className="text-[11px] font-medium text-[var(--color-accent-hover)]">
                {renderedPatient.rHigh ? 'Tinggi' : 'Rendah'}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3">
              <p className="text-[11px] text-[var(--color-muted)]">Frequency (F)</p>
              <p className="tabular-nums-mono mt-1 text-base font-semibold text-[var(--color-ink)]">
                {renderedPatient.frequency}x
              </p>
              <p className="text-[11px] font-medium text-[var(--color-accent-hover)]">
                {renderedPatient.fHigh ? 'Tinggi' : 'Rendah'}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3">
              <p className="text-[11px] text-[var(--color-muted)]">Monetary (M)</p>
              <p className="tabular-nums-mono mt-1 text-sm font-semibold text-[var(--color-ink)]">
                {formatIDR(renderedPatient.monetary)}
              </p>
              <p className="text-[11px] font-medium text-[var(--color-accent-hover)]">
                {renderedPatient.mHigh ? 'Tinggi' : 'Rendah'}
              </p>
            </div>
          </div>

          {/* Strategy recommendation */}
          <div
            className="rounded-xl border p-4"
            style={{ backgroundColor: seg.softBg, borderColor: seg.border }}
          >
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: seg.text }}>
              Rekomendasi Tindak Lanjut ({seg.priority})
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink)]">
              {seg.strategy}
            </p>
          </div>

          {/* Visit history */}
          <div>
            <h4 className="text-sm font-semibold text-[var(--color-ink)]">
              Riwayat Kunjungan di RME ({renderedPatient.visits.length} kali)
            </h4>
            <ul className="mt-3 space-y-2.5">
              {renderedPatient.visits.map((v, idx) => (
                <li
                  key={v.id}
                  style={{ animationDelay: `${Math.min(idx * 25, 120)}ms` }}
                  className="view-enter rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5 text-xs transition-colors hover:border-[var(--color-rule-strong)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums-mono inline-flex items-center gap-1.5 font-semibold text-[var(--color-ink)]">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      {formatDateID(v.date)}
                    </span>
                    <span className="tabular-nums-mono inline-flex items-center gap-1 font-semibold text-[var(--color-ink)]">
                      <Receipt className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                      {formatIDR(v.total)}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--color-ink-soft)]">
                    <span className="inline-flex items-center gap-1">
                      <Stethoscope className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                      {v.doctor}
                    </span>
                    <span className="text-[var(--color-muted)]">· {v.unit}</span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-[var(--color-muted)]">
                    Diagnosa: {v.diagnosis}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
