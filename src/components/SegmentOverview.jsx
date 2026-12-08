import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import { ArrowUpRight, Download, Users, Wallet, Award, AlertTriangle } from 'lucide-react';
import { formatIDR, formatIDRCompact, formatNumber, formatPercent } from '../utils/formatters';
import { exportPatientsToXlsx } from '../utils/rmeRfmParser';

function SegmentTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const seg = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--color-rule-strong)] bg-[var(--color-surface)] p-3 shadow-sm text-xs">
      <p className="font-semibold text-[var(--color-ink)]">{seg.label}</p>
      <p className="text-[11px] text-[var(--color-muted)]">{seg.profile}</p>
      <div className="mt-2 space-y-1 border-t border-[var(--color-rule)] pt-2">
        <p className="flex justify-between gap-4">
          <span className="text-[var(--color-muted)]">Pasien:</span>
          <span className="tabular-nums-mono font-semibold text-[var(--color-ink)]">
            {formatNumber(seg.count)} ({seg.patientShare.toFixed(1).replace('.', ',')}%)
          </span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-[var(--color-muted)]">Kontribusi Omzet:</span>
          <span className="tabular-nums-mono font-semibold text-[var(--color-ink)]">
            {formatIDR(seg.revenue)} ({seg.revenueShare.toFixed(1).replace('.', ',')}%)
          </span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="text-[var(--color-muted)]">Rata-rata / Pasien:</span>
          <span className="tabular-nums-mono font-semibold text-[var(--color-ink)]">
            {formatIDR(seg.avgMonetary)}
          </span>
        </p>
      </div>
    </div>
  );
}

export default function SegmentOverview({ analytics, onSelectSegment, onNotify }) {
  const {
    totalPatients,
    totalRevenue,
    totalVisits,
    avgRevenuePerPatient,
    avgVisitsPerPatient,
    championCount,
    championRevenue,
    urgentHighValueCount,
    urgentHighValueRevenue,
    segmentStats,
  } = analytics;

  const chartData = segmentStats.map((s) => ({
    ...s,
    shortName: s.label.replace(' (Bernilai)', '*').replace(' (Nilai Kecil)', ''),
  }));

  return (
    <div className="space-y-6">
      {/* Stat-Led KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--color-muted)]">Total Pasien Unik (RM)</span>
            <Users className="h-4 w-4 text-[var(--color-accent)]" />
          </div>
          <p className="tabular-nums-mono mt-2.5 text-3xl font-semibold text-[var(--color-ink)]">
            {formatNumber(totalPatients)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--color-muted)]">
            {formatNumber(totalVisits)} kunjungan valid · rata-rata {avgVisitsPerPatient}x/pasien
          </p>
        </div>

        <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--color-muted)]">Total Omzet Pasien</span>
            <Wallet className="h-4 w-4 text-[var(--color-accent)]" />
          </div>
          <p className="tabular-nums-mono mt-2.5 text-2xl font-semibold text-[var(--color-ink)] sm:text-[1.65rem]">
            {formatIDRCompact(totalRevenue)}
          </p>
          <p className="tabular-nums-mono mt-1.5 text-xs text-[var(--color-muted)]">
            Rata-rata {formatIDR(avgRevenuePerPatient)} / pasien
          </p>
        </div>

        <div className="soft-surface rounded-2xl border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--color-accent-hover)]">Pasien Champion</span>
            <Award className="h-4 w-4 text-[var(--color-accent)]" />
          </div>
          <p className="tabular-nums-mono mt-2.5 text-3xl font-semibold text-[var(--color-ink)]">
            {formatNumber(championCount)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--color-ink-soft)]">
            {formatPercent(championCount, totalPatients)} pasien · menyumbang{' '}
            <strong className="tabular-nums-mono">{formatPercent(championRevenue, totalRevenue)}</strong> omzet
          </p>
        </div>

        <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--color-ink-soft)]">At Risk &amp; Hibernating (Bernilai)</span>
            <AlertTriangle className="h-4 w-4" style={{ color: 'oklch(54% 0.17 32)' }} />
          </div>
          <p className="tabular-nums-mono mt-2.5 text-3xl font-semibold text-[var(--color-ink)]">
            {formatNumber(urgentHighValueCount)}
          </p>
          <p className="mt-1.5 text-xs text-[var(--color-muted)]">
            Nilai historis <strong className="tabular-nums-mono text-[var(--color-ink-soft)]">{formatIDRCompact(urgentHighValueRevenue)}</strong> perlu retensi
          </p>
        </div>
      </div>

      {/* Asymmetric Charts Row: Patient Count vs Revenue Contribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-ink)]">
                Distribusi Jumlah Pasien per Segmen
              </h3>
              <p className="text-xs text-[var(--color-muted)]">
                Klik batang grafik atau kartu segmen di bawah untuk melihat daftar pasiennya.
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(91% 0.01 355)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: 'oklch(48% 0.014 350)' }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={142}
                  tick={{ fontSize: 11, fill: 'oklch(24% 0.014 350)' }}
                />
                <Tooltip content={<SegmentTooltip />} />
                <Bar
                  dataKey="count"
                  radius={[0, 6, 6, 0]}
                  barSize={20}
                  onClick={(entry) => entry?.key && onSelectSegment(entry.key)}
                  className="cursor-pointer"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-[var(--color-ink)]">
                Kontribusi Omzet per Segmen (Rp)
              </h3>
              <p className="text-xs text-[var(--color-muted)]">
                Membandingkan nilai finansial tiap segmen untuk menentukan prioritas tim klinik.
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(91% 0.01 355)" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v) => formatIDRCompact(v)}
                  tick={{ fontSize: 11, fill: 'oklch(48% 0.014 350)' }}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={142}
                  tick={{ fontSize: 11, fill: 'oklch(24% 0.014 350)' }}
                />
                <Tooltip content={<SegmentTooltip />} />
                <Bar
                  dataKey="revenue"
                  radius={[0, 6, 6, 0]}
                  barSize={20}
                  onClick={(entry) => entry?.key && onSelectSegment(entry.key)}
                  className="cursor-pointer"
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 8-Segment Interactive Grid */}
      <div>
        <div className="mb-3.5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-[var(--color-ink)]">
              Rincian 8 Segmen Pasien (R × F × M)
            </h3>
            <p className="text-xs text-[var(--color-muted)]">
              Pilih segmen untuk membuka daftar nama pasien &amp; No. RM, atau unduh langsung daftar kerja Excel.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {segmentStats.map((seg) => (
            <article
              key={seg.key}
              className="soft-surface-interactive group flex flex-col justify-between rounded-2xl border bg-[var(--color-surface)] p-4 hover:border-[var(--color-accent)]"
              style={{ borderColor: seg.count > 0 ? seg.border : 'var(--color-rule)' }}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: seg.softBg, color: seg.text }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: seg.color }} />
                    {seg.priority}
                  </span>
                  <span className="tabular-nums-mono text-[11px] font-medium text-[var(--color-muted)]">
                    {seg.patientShare.toFixed(1).replace('.', ',')}%
                  </span>
                </div>

                <h4 className="mt-2.5 text-base font-semibold text-[var(--color-ink)]">
                  {seg.label}
                </h4>
                <p className="tabular-nums-mono mt-0.5 text-[11px] text-[var(--color-muted)]">
                  {seg.profile}
                </p>

                <div className="mt-3.5 grid grid-cols-2 gap-2 border-y border-[var(--color-rule)] py-2.5">
                  <div>
                    <p className="text-[11px] text-[var(--color-muted)]">Pasien</p>
                    <p className="tabular-nums-mono text-lg font-semibold text-[var(--color-ink)]">
                      {formatNumber(seg.count)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--color-muted)]">Omzet ({seg.revenueShare.toFixed(1).replace('.', ',')}%)</p>
                    <p className="tabular-nums-mono text-sm font-semibold text-[var(--color-ink)] mt-1">
                      {formatIDRCompact(seg.revenue)}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                  {seg.strategy}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-rule)]">
                <button
                  type="button"
                  onClick={() => onSelectSegment(seg.key)}
                  className="btn-tactile inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[var(--color-accent-hover)] hover:underline"
                >
                  Lihat Pasien
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <button
                  type="button"
                  disabled={seg.count === 0}
                  onClick={() => {
                    const fname = `Luminara_RFM_${seg.label.replace(/[^a-zA-Z0-9]+/g, '_')}.xlsx`;
                    exportPatientsToXlsx(seg.patients, fname);
                    onNotify?.(`Berhasil mengekspor ${formatNumber(seg.count)} pasien (${seg.label}).`);
                  }}
                  className="btn-tactile inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[var(--color-rule)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-soft)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-hover)] disabled:opacity-40"
                >
                  <Download className="h-3 w-3" />
                  Excel
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
