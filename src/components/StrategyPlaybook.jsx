import { Download, ArrowUpRight } from 'lucide-react';
import { formatIDR, formatNumber } from '../utils/formatters';
import { exportPatientsToXlsx } from '../utils/rmeRfmParser';

export default function StrategyPlaybook({ segmentStats, onSelectSegment, onNotify }) {
  return (
    <section className="space-y-5">
      <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-hover)]">
          Panduan Operasional &amp; CRM Klinik
        </p>
        <h2 className="mt-1 text-2xl font-semibold text-[var(--color-ink)]">
          Matriks Strategi 8 Segmen Pasien (R × F × M)
        </h2>
        <p className="mt-1.5 max-w-[70ch] text-sm text-[var(--color-muted)]">
          Setiap pasien diklasifikasikan berdasarkan kombinasi biner Recency, Frequency, dan Monetary agar tim Luminara dapat langsung mengeksekusi tindakan retensi atau upsell yang paling tepat sasaran.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-rule-strong)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <th className="py-3 pr-4">Segmen</th>
                <th className="px-2 py-3 text-center">R</th>
                <th className="px-2 py-3 text-center">F</th>
                <th className="px-2 py-3 text-center">M</th>
                <th className="px-3 py-3 text-right">Pasien</th>
                <th className="px-3 py-3 text-right">Omzet</th>
                <th className="px-4 py-3">Rekomendasi Strategi</th>
                <th className="py-3 pl-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {segmentStats.map((seg) => (
                <tr key={seg.key} className="group align-top transition-colors duration-150 hover:bg-[var(--color-paper)]">
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="font-semibold text-[var(--color-ink)]">{seg.label}</span>
                    </div>
                    <p className="mt-1 pl-4.5 text-xs text-[var(--color-muted)]">{seg.description}</p>
                  </td>
                  <td className="px-2 py-3.5 text-center">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                        seg.rLevel === 'Tinggi'
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-[var(--color-paper-2)] text-[var(--color-muted)]'
                      }`}
                    >
                      {seg.rLevel}
                    </span>
                  </td>
                  <td className="px-2 py-3.5 text-center">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                        seg.fLevel === 'Tinggi'
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-[var(--color-paper-2)] text-[var(--color-muted)]'
                      }`}
                    >
                      {seg.fLevel}
                    </span>
                  </td>
                  <td className="px-2 py-3.5 text-center">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                        seg.mLevel === 'Tinggi'
                          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-hover)]'
                          : 'bg-[var(--color-paper-2)] text-[var(--color-muted)]'
                      }`}
                    >
                      {seg.mLevel}
                    </span>
                  </td>
                  <td className="tabular-nums-mono px-3 py-3.5 text-right font-semibold text-[var(--color-ink)]">
                    {formatNumber(seg.count)}
                    <span className="block text-[11px] font-normal text-[var(--color-muted)]">
                      {seg.patientShare.toFixed(1).replace('.', ',')}%
                    </span>
                  </td>
                  <td className="tabular-nums-mono px-3 py-3.5 text-right font-semibold text-[var(--color-ink)]">
                    {formatIDR(seg.revenue)}
                    <span className="block text-[11px] font-normal text-[var(--color-muted)]">
                      {seg.revenueShare.toFixed(1).replace('.', ',')}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs leading-relaxed text-[var(--color-ink-soft)]">
                    {seg.strategy}
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectSegment(seg.key)}
                        className="btn-tactile inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[var(--color-accent-hover)] hover:underline"
                      >
                        Daftar
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                      <button
                        type="button"
                        disabled={seg.count === 0}
                        onClick={() => {
                          exportPatientsToXlsx(
                            seg.patients,
                            `Luminara_RFM_${seg.label.replace(/[^a-zA-Z0-9]+/g, '_')}.xlsx`
                          );
                          onNotify?.(`Berhasil mengekspor ${formatNumber(seg.count)} pasien (${seg.label}).`);
                        }}
                        className="btn-tactile inline-flex items-center gap-1 whitespace-nowrap rounded border border-[var(--color-rule)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-soft)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-hover)] disabled:opacity-40"
                      >
                        <Download className="h-3 w-3" />
                        .xlsx
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
