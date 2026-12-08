import { useMemo, useState } from 'react';
import { Search, Download, ArrowUpDown, ChevronLeft, ChevronRight, Eye, X } from 'lucide-react';
import { RFM_SEGMENTS, RFM_SEGMENT_MAP, exportPatientsToXlsx } from '../utils/rmeRfmParser';
import { formatIDR, formatDateID, formatNumber } from '../utils/formatters';

const PAGE_SIZE = 25;

export default function PatientTable({
  patients,
  segmentStats,
  selectedSegment,
  onChangeSegment,
  onSelectPatient,
  onNotify,
}) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('monetary_desc');
  const [page, setPage] = useState(1);

  const activeSegmentMeta = selectedSegment !== 'ALL' ? RFM_SEGMENT_MAP[selectedSegment] : null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients
      .filter((p) => {
        if (selectedSegment !== 'ALL' && p.segmentKey !== selectedSegment) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.rm.toLowerCase().includes(q) ||
          p.lastDoctor.toLowerCase().includes(q) ||
          p.lastDiagnosis.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'monetary_asc':
            return a.monetary - b.monetary;
          case 'frequency_desc':
            return b.frequency - a.frequency || b.monetary - a.monetary;
          case 'recency_asc':
            return a.recencyDays - b.recencyDays || b.monetary - a.monetary;
          case 'recency_desc':
            return b.recencyDays - a.recencyDays || b.monetary - a.monetary;
          case 'name_asc':
            return a.name.localeCompare(b.name, 'id');
          case 'monetary_desc':
          default:
            return b.monetary - a.monetary || b.frequency - a.frequency;
        }
      });
  }, [patients, selectedSegment, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const countBySegment = useMemo(() => {
    const map = {};
    for (const s of segmentStats) map[s.key] = s.count;
    return map;
  }, [segmentStats]);

  const handleSegmentClick = (key) => {
    onChangeSegment(key);
    setPage(1);
  };

  const handleExport = () => {
    const suffix = activeSegmentMeta
      ? activeSegmentMeta.label.replace(/[^a-zA-Z0-9]+/g, '_')
      : 'Semua_Segmen';
    exportPatientsToXlsx(filtered, `Luminara_RFM_${suffix}.xlsx`);
    onNotify?.(`Berhasil mengekspor ${formatNumber(filtered.length)} pasien ke Excel.`);
  };

  return (
    <section className="space-y-4">
      {/* Segment filter bar */}
      <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[var(--color-ink)]">
              Daftar Pasien &amp; Identitas RM
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Menampilkan <strong className="tabular-nums-mono text-[var(--color-ink)]">{formatNumber(filtered.length)}</strong> dari{' '}
              <span className="tabular-nums-mono">{formatNumber(patients.length)}</span> pasien unik. Klik baris pasien untuk melihat riwayat kunjungan.
            </p>
          </div>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExport}
            className="btn-tactile inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-accent)] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[var(--color-accent-hover)] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Ekspor Excel ({formatNumber(filtered.length)})
          </button>
        </div>

        {/* Segment pills */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleSegmentClick('ALL')}
            className={`btn-tactile whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
              selectedSegment === 'ALL'
                ? 'bg-[var(--color-ink)] text-white shadow-xs'
                : 'border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:border-[var(--color-accent)]'
            }`}
          >
            Semua ({formatNumber(patients.length)})
          </button>
          {RFM_SEGMENTS.map((seg) => {
            const active = selectedSegment === seg.key;
            const cnt = countBySegment[seg.key] || 0;
            return (
              <button
                key={seg.key}
                type="button"
                onClick={() => handleSegmentClick(seg.key)}
                className={`btn-tactile inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                  active
                    ? 'text-white shadow-xs'
                    : 'border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-soft)] hover:border-[var(--color-accent)]'
                }`}
                style={active ? { backgroundColor: seg.color } : undefined}
              >
                {!active && (
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: seg.color }} />
                )}
                {seg.label} ({formatNumber(cnt)})
              </button>
            );
          })}
        </div>

        {/* Active segment strategy callout */}
        {activeSegmentMeta && (
          <div
            key={activeSegmentMeta.key}
            className="soft-fade-in mt-4 rounded-xl border px-4 py-3 text-xs"
            style={{
              backgroundColor: activeSegmentMeta.softBg,
              borderColor: activeSegmentMeta.border,
              color: activeSegmentMeta.text,
            }}
          >
            <span className="font-semibold">Strategi {activeSegmentMeta.label}:</span>{' '}
            <span>{activeSegmentMeta.strategy}</span>
          </div>
        )}

        {/* Search & sort controls */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama pasien, No. Rekam Medis, dokter, atau diagnosa..."
              className="input-soft w-full rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] py-2 pl-9 pr-9 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
            />
            {search && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                className="btn-tactile absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-[var(--color-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="input-soft rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 py-2 text-xs font-medium text-[var(--color-ink)]"
            >
              <option value="monetary_desc">Monetary Tertinggi</option>
              <option value="monetary_asc">Monetary Terendah</option>
              <option value="frequency_desc">Frequency Tertinggi</option>
              <option value="recency_asc">Recency Terbaru (Hari Terkecil)</option>
              <option value="recency_desc">Recency Terlama (Hari Terbesar)</option>
              <option value="name_asc">Nama Pasien (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patient Data Table */}
      <div className="soft-surface overflow-hidden rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-rule-strong)] bg-[var(--color-paper)] text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <th className="py-3 pl-4 pr-3">No. RM</th>
                <th className="px-3 py-3">Nama Pasien</th>
                <th className="px-3 py-3">Segmen RFM</th>
                <th className="px-3 py-3">Kunjungan Terakhir</th>
                <th className="px-3 py-3 text-right">Recency</th>
                <th className="px-3 py-3 text-right">Freq</th>
                <th className="px-3 py-3 text-right">Monetary</th>
                <th className="px-3 py-3">Dokter &amp; Diagnosa Terakhir</th>
                <th className="py-3 pl-2 pr-4 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-sm text-[var(--color-muted)]">
                    Tidak ada pasien yang cocok dengan filter atau kata kunci pencarian.
                  </td>
                </tr>
              ) : (
                pageRows.map((p) => {
                  const seg = RFM_SEGMENT_MAP[p.segmentKey];
                  return (
                    <tr
                      key={p.rm}
                      onClick={() => onSelectPatient(p)}
                      className="group cursor-pointer transition-colors duration-150 hover:bg-[var(--color-paper)]"
                    >
                      <td className="tabular-nums-mono py-3 pl-4 pr-3 text-xs font-medium text-[var(--color-muted)]">
                        {p.rm}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-[var(--color-ink)]">{p.name}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{ backgroundColor: seg.softBg, color: seg.text }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: seg.color }} />
                          {seg.label}
                        </span>
                      </td>
                      <td className="tabular-nums-mono px-3 py-3 text-xs text-[var(--color-ink-soft)] whitespace-nowrap">
                        {formatDateID(p.lastVisitDate)}
                      </td>
                      <td className="tabular-nums-mono px-3 py-3 text-right text-xs font-medium text-[var(--color-ink)] whitespace-nowrap">
                        {p.recencyDays} hr
                      </td>
                      <td className="tabular-nums-mono px-3 py-3 text-right text-xs font-semibold text-[var(--color-ink)]">
                        {p.frequency}x
                      </td>
                      <td className="tabular-nums-mono px-3 py-3 text-right text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap">
                        {formatIDR(p.monetary)}
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs font-medium text-[var(--color-ink-soft)]">{p.lastDoctor}</p>
                        <p className="max-w-[220px] truncate text-[11px] text-[var(--color-muted)]" title={p.lastDiagnosis}>
                          {p.lastDiagnosis}
                        </p>
                      </td>
                      <td className="py-3 pl-2 pr-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectPatient(p);
                          }}
                          className="btn-tactile inline-flex items-center gap-1 rounded-md border border-[var(--color-rule)] bg-[var(--color-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink-soft)] group-hover:border-[var(--color-accent-border)] group-hover:bg-[var(--color-accent-soft)] group-hover:text-[var(--color-accent-hover)]"
                        >
                          <Eye className="h-3 w-3" />
                          Riwayat
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-3 text-xs text-[var(--color-muted)]">
            <span className="tabular-nums-mono">
              Halaman {safePage} dari {totalPages} ({formatNumber(filtered.length)} pasien)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-tactile inline-flex items-center gap-1 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-1.5 font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="btn-tactile inline-flex items-center gap-1 rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-1.5 font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
