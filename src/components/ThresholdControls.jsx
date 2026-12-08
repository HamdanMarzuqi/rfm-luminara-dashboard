import { SlidersHorizontal, RotateCcw, Calendar, Info } from 'lucide-react';
import { formatIDR } from '../utils/formatters';

export default function ThresholdControls({
  thresholds,
  defaultThresholds,
  referenceDate,
  maxDataDate,
  spanDays,
  onChangeThresholds,
  onChangeReferenceDate,
  onResetThresholds,
  onOpenMerge,
}) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const isCustom =
    thresholds.recencyDays !== defaultThresholds.recencyDays ||
    thresholds.frequencyMin !== defaultThresholds.frequencyMin ||
    thresholds.monetaryMin !== defaultThresholds.monetaryMin ||
    referenceDate !== maxDataDate;

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--color-rule)]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[var(--color-accent)]" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-ink)]">
              Parameter Ambang Batas RFM (Tinggi vs Rendah)
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isCustom && (
              <button
                type="button"
                onClick={onResetThresholds}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-soft)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent-hover)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Otomatis
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Reference date */}
          <div>
            <label className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-soft)]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[var(--color-muted)]" />
                Tanggal Acuan (R)
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeReferenceDate(referenceDate === maxDataDate ? todayStr : maxDataDate)
                }
                className="text-[11px] font-semibold text-[var(--color-accent-hover)] hover:underline"
              >
                {referenceDate === maxDataDate ? 'Set Hari Ini' : 'Set Akhir RME'}
              </button>
            </label>
            <input
              type="date"
              value={referenceDate}
              onChange={(e) => e.target.value && onChangeReferenceDate(e.target.value)}
              className="tabular-nums-mono mt-1.5 w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[var(--color-muted)]">
              Bawaan: tanggal kunjungan terakhir di RME.
            </p>
          </div>

          {/* Recency threshold */}
          <div>
            <label className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-soft)]">
              <span>R Tinggi (Maks. Hari)</span>
              <span className="tabular-nums-mono text-[11px] font-semibold text-[var(--color-accent-hover)]">
                &le; {thresholds.recencyDays} hari
              </span>
            </label>
            <input
              type="number"
              min={1}
              max={730}
              value={thresholds.recencyDays}
              onChange={(e) => {
                const val = Math.max(1, parseInt(e.target.value, 10) || 1);
                onChangeThresholds({ ...thresholds, recencyDays: val });
              }}
              className="tabular-nums-mono mt-1.5 w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[var(--color-muted)]">
              &gt; {thresholds.recencyDays} hari masuk kategori R Rendah.
            </p>
          </div>

          {/* Frequency threshold */}
          <div>
            <label className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-soft)]">
              <span>F Tinggi (Min. Kunjungan)</span>
              <span className="tabular-nums-mono text-[11px] font-semibold text-[var(--color-accent-hover)]">
                &ge; {thresholds.frequencyMin}x
              </span>
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={thresholds.frequencyMin}
              onChange={(e) => {
                const val = Math.max(1, parseInt(e.target.value, 10) || 1);
                onChangeThresholds({ ...thresholds, frequencyMin: val });
              }}
              className="tabular-nums-mono mt-1.5 w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[var(--color-muted)]">
              &lt; {thresholds.frequencyMin}x masuk kategori F Rendah.
            </p>
          </div>

          {/* Monetary threshold */}
          <div>
            <label className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-soft)]">
              <span>M Tinggi (Min. Belanja)</span>
              <span className="tabular-nums-mono text-[11px] font-semibold text-[var(--color-accent-hover)]">
                &ge; {formatIDR(thresholds.monetaryMin)}
              </span>
            </label>
            <input
              type="number"
              min={50000}
              step={50000}
              value={thresholds.monetaryMin}
              onChange={(e) => {
                const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                onChangeThresholds({ ...thresholds, monetaryMin: val });
              }}
              className="tabular-nums-mono mt-1.5 w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[var(--color-muted)]">
              Bawaan otomatis: median belanja pasien.
            </p>
          </div>
        </div>
      </div>

      {spanDays <= 45 && (
        <div className="flex flex-col gap-2 rounded-xl border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] px-4 py-3 text-xs text-[var(--color-ink-soft)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-hover)]" />
            <span>
              Rentang data RME saat ini mencakup <strong className="text-[var(--color-ink)]">{spanDays} hari</strong>. Untuk analisis jangka panjang pada segmen <strong>At Risk (Bernilai)</strong> dan <strong>Hibernating (Bernilai)</strong>, gabungkan ekspor RME 3–12 bulan.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenMerge}
            className="shrink-0 whitespace-nowrap font-semibold text-[var(--color-accent-hover)] hover:underline"
          >
            Gabung File Bulan Lain &rarr;
          </button>
        </div>
      )}
    </div>
  );
}
