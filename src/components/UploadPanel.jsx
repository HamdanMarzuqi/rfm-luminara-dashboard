import { useRef, useState } from 'react';
import {
  Upload,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { parseExcelFilesToDataset, RFM_SEGMENTS } from '../utils/rmeRfmParser';
import { formatIDR, formatNumber, formatDateRange } from '../utils/formatters';

export default function UploadPanel({
  dataset,
  dateRange,
  patientCount,
  onReplaceDataset,
  onMergeDataset,
  onClearDataset,
}) {
  const replaceInputRef = useRef(null);
  const mergeInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successNote, setSuccessNote] = useState('');

  const handleFiles = async (fileList, mode = 'replace') => {
    setError('');
    setSuccessNote('');
    setLoading(true);
    try {
      const parsed = await parseExcelFilesToDataset(fileList);
      if (mode === 'merge' && dataset) {
        onMergeDataset(parsed);
        setSuccessNote(
          `${parsed.sourceFiles.length} file berhasil digabungkan (${formatNumber(parsed.visits.length)} baris kunjungan valid diproses).`
        );
      } else {
        onReplaceDataset(parsed);
        setSuccessNote(
          `${parsed.sourceFiles.length} file RME berhasil dimuat (${formatNumber(parsed.visits.length)} baris kunjungan valid).`
        );
      }
    } catch (err) {
      setError(err?.message || 'Gagal membaca file Excel RME.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      handleFiles(e.dataTransfer.files, dataset ? 'merge' : 'replace');
    }
  };

  if (!dataset) {
    return (
      <section className="bg-luminara-wash min-h-[calc(100vh-4.5rem)] py-10 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left column: primary upload action */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-hover)]">
                Luminara Dental Clinic · Analitik Retensi Pasien
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight text-[var(--color-ink)] sm:text-4xl">
                Segmentasi Pasien RFM dari Laporan RME
              </h1>
              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[var(--color-ink-soft)] sm:text-base">
                Unggah satu atau beberapa file ekspor Excel RME (<code className="tabular-nums-mono text-xs bg-[var(--color-paper-2)] px-1.5 py-0.5 rounded">.xlsx</code>)
                untuk mengelompokkan pasien secara otomatis ke dalam 8 segmen berbasis Recency, Frequency, dan Monetary.
                Seluruh pemrosesan berlangsung lokal di browser tanpa mengirim data pasien ke server eksternal.
              </p>

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`soft-surface-interactive mt-7 rounded-2xl border-2 border-dashed bg-[var(--color-surface)] p-6 sm:p-8 ${
                  isDragging
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                    : 'border-[var(--color-rule-strong)] hover:border-[var(--color-accent)]'
                }`}
              >
                <input
                  ref={replaceInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      handleFiles(e.target.files, 'replace');
                      e.target.value = '';
                    }
                  }}
                />

                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                    <Upload className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold text-[var(--color-ink)]">
                      Tarik &amp; lepas file ekspor RME di sini
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-muted)] sm:text-sm">
                      Mendukung unggah 1 file bulanan atau beberapa file lintas bulan sekaligus (deduplikasi otomatis via No. rawat).
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => replaceInputRef.current?.click()}
                    className="btn-tactile inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    {loading ? 'Memproses RME...' : 'Pilih File Excel RME'}
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                    <ShieldCheck className="h-4 w-4 text-[var(--color-accent-hover)]" />
                    100% proses lokal di perangkat Anda
                  </span>
                </div>

                {error && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* Cleansing rules strip */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-3.5">
                  <p className="text-xs font-semibold text-[var(--color-ink)]">Normalisasi Nominal</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                    Angka singkat di bawah 1.000 (misal <span className="tabular-nums-mono">245</span>) otomatis dikonversi ke ribuan (<span className="tabular-nums-mono">Rp 245.000</span>).
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-3.5">
                  <p className="text-xs font-semibold text-[var(--color-ink)]">Filter Pasien Valid</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                    Baris <span className="font-medium text-[var(--color-ink-soft)]">PASIEN LUAR</span> dan transaksi belum bayar dipisahkan agar skor RFM tetap akurat.
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-3.5">
                  <p className="text-xs font-semibold text-[var(--color-ink)]">Gabung Multi-Bulan</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                    Unggah laporan 3–12 bulan sekaligus untuk membaca segmen <em>At Risk</em> dan <em>Hibernating</em> secara utuh.
                  </p>
                </div>
              </div>
            </div>

            {/* Right column: 8-segment framework reference */}
            <aside className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 sm:p-6 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-[var(--color-rule)] pb-3.5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    Kerangka Klasifikasi
                  </p>
                  <h2 className="mt-0.5 text-lg font-semibold text-[var(--color-ink)]">
                    8 Kombinasi R × F × M
                  </h2>
                </div>
                <span className="tabular-nums-mono rounded-full bg-[var(--color-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-accent-hover)]">
                  2 × 2 × 2
                </span>
              </div>

              <ul className="mt-4 divide-y divide-[var(--color-rule)]">
                {RFM_SEGMENTS.map((seg) => (
                  <li key={seg.key} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: seg.color }}
                        />
                        <span className="text-sm font-semibold text-[var(--color-ink)]">
                          {seg.label}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-4.5 text-xs text-[var(--color-muted)]">
                        {seg.description}
                      </p>
                    </div>
                    <span className="tabular-nums-mono shrink-0 rounded bg-[var(--color-paper-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-soft)]">
                      {seg.rLevel[0]}·{seg.fLevel[0]}·{seg.mLevel[0]}
                    </span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>
    );
  }

  // Loaded state: Data Source management view
  const stats = dataset.cleaningStats;

  return (
    <section className="space-y-6">
      <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-hover)]">
              Manajemen Sumber Data RME
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[var(--color-ink)]">
              Data RME Aktif ({formatDateRange(dateRange.minDate, dateRange.maxDate)})
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Tambahkan file RME bulan lain untuk memperpanjang riwayat kunjungan pasien, atau ganti seluruh data aktif.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={mergeInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  handleFiles(e.target.files, 'merge');
                  e.target.value = '';
                }
              }}
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  handleFiles(e.target.files, 'replace');
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => mergeInputRef.current?.click()}
              className="btn-tactile inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Gabung File RME
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => replaceInputRef.current?.click()}
              className="btn-tactile inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-hover)] disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" />
              Ganti Data Aktif
            </button>
            <button
              type="button"
              onClick={onClearDataset}
              className="btn-tactile inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] px-3.5 py-2 text-sm font-medium text-[var(--color-muted)] hover:border-red-300 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Kosongkan
            </button>
          </div>
        </div>

        {successNote && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successNote}</span>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Active file list */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--color-muted)]">File dimuat:</span>
          {dataset.sourceFiles.map((fname) => (
            <span
              key={fname}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] px-3 py-1 text-xs font-medium text-[var(--color-ink-soft)]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              {fname}
            </span>
          ))}
        </div>
      </div>

      {/* Auto-cleansing transparency */}
      <div className="soft-surface rounded-2xl border border-[var(--color-rule)] bg-[var(--color-surface)] p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-[var(--color-ink)]">
          Ringkasan Pembersihan Data Otomatis (Auto-Cleansing)
        </h3>
        <p className="mt-1 text-xs text-[var(--color-muted)]">
          Catatan transparan seluruh baris yang dibaca, dinormalisasi, dan disaring dari file RME sebelum perhitungan RFM.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5">
            <p className="text-[11px] font-medium text-[var(--color-muted)]">Kunjungan Valid</p>
            <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[var(--color-ink)]">
              {formatNumber(stats.validVisitRows)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5">
            <p className="text-[11px] font-medium text-[var(--color-muted)]">Pasien Unik (RM)</p>
            <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[var(--color-accent-hover)]">
              {formatNumber(patientCount)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5">
            <p className="text-[11px] font-medium text-[var(--color-muted)]">Nominal &lt;1.000 Dikalibrasi</p>
            <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[var(--color-ink)]">
              {formatNumber(stats.fixedSmallTotals)}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5">
            <p className="text-[11px] font-medium text-[var(--color-muted)]">Pasien Luar Disaring</p>
            <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[var(--color-ink)]">
              {formatNumber(stats.excludedExternalRows)}
            </p>
            {stats.excludedExternalAmount > 0 && (
              <p className="tabular-nums-mono mt-0.5 text-[11px] text-[var(--color-muted)]">
                {formatIDR(stats.excludedExternalAmount)}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5">
            <p className="text-[11px] font-medium text-[var(--color-muted)]">Belum Bayar Disaring</p>
            <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[var(--color-ink)]">
              {formatNumber(stats.skippedUnpaidRows)}
            </p>
            {stats.skippedUnpaidAmount > 0 && (
              <p className="tabular-nums-mono mt-0.5 text-[11px] text-[var(--color-muted)]">
                {formatIDR(stats.skippedUnpaidAmount)}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-3.5">
            <p className="text-[11px] font-medium text-[var(--color-muted)]">Duplikat / Tgl Kosong</p>
            <p className="tabular-nums-mono mt-1 text-lg font-semibold text-[var(--color-ink)]">
              {formatNumber(stats.duplicatesRemoved + stats.skippedInvalidDate)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
