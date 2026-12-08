import * as XLSX from 'xlsx';

export const RFM_SEGMENTS = [
  {
    key: 'champion',
    label: 'Champion',
    rLevel: 'Tinggi',
    fLevel: 'Tinggi',
    mLevel: 'Tinggi',
    profile: 'R Tinggi · F Tinggi · M Tinggi',
    description: 'Baru datang, sering berkunjung, nilai transaksi tinggi — pasien terbaik klinik.',
    strategy: 'Cross-sell treatment premium, program loyalti eksklusif, jadikan referral member get member.',
    priority: 'Pertahankan & Ekspansi',
    tier: 'high-value',
    color: 'oklch(52% 0.19 355)',
    softBg: 'oklch(96% 0.025 355)',
    border: 'oklch(86% 0.065 355)',
    text: 'oklch(42% 0.16 355)',
  },
  {
    key: 'spender_baru',
    label: 'Spender Baru',
    rLevel: 'Tinggi',
    fLevel: 'Rendah',
    mLevel: 'Tinggi',
    profile: 'R Tinggi · F Rendah · M Tinggi',
    description: 'Baru datang & bernilai tinggi, tetapi belum rutin berkunjung kembali.',
    strategy: 'Perkenalkan treatment lanjutan, dorong agar frekuensi kunjungan meningkat.',
    priority: 'Konversi ke Rutin',
    tier: 'high-value',
    color: 'oklch(56% 0.15 20)',
    softBg: 'oklch(96.5% 0.02 20)',
    border: 'oklch(87% 0.055 20)',
    text: 'oklch(44% 0.13 20)',
  },
  {
    key: 'at_risk',
    label: 'At Risk (Bernilai)',
    rLevel: 'Rendah',
    fLevel: 'Tinggi',
    mLevel: 'Tinggi',
    profile: 'R Rendah · F Tinggi · M Tinggi',
    description: 'Dulu sering & bernilai tinggi, kini mulai jarang datang.',
    strategy: 'Follow-up personal segera, cari tahu alasan mulai jarang datang.',
    priority: 'Darurat Retensi',
    tier: 'urgent',
    color: 'oklch(54% 0.17 32)',
    softBg: 'oklch(96% 0.028 32)',
    border: 'oklch(86% 0.075 32)',
    text: 'oklch(43% 0.15 32)',
  },
  {
    key: 'hibernating',
    label: 'Hibernating (Bernilai)',
    rLevel: 'Rendah',
    fLevel: 'Rendah',
    mLevel: 'Tinggi',
    profile: 'R Rendah · F Rendah · M Tinggi',
    description: 'Lama tidak datang, dulu bernilai besar — jangan sampai hilang.',
    strategy: 'Prioritas win-back tinggi — dulu bernilai besar, jangan dibiarkan hilang.',
    priority: 'Prioritas Win-Back',
    tier: 'urgent',
    color: 'oklch(58% 0.14 68)',
    softBg: 'oklch(96.5% 0.025 75)',
    border: 'oklch(87% 0.065 72)',
    text: 'oklch(44% 0.12 65)',
  },
  {
    key: 'loyal_low',
    label: 'Loyal (Nilai Kecil)',
    rLevel: 'Tinggi',
    fLevel: 'Tinggi',
    mLevel: 'Rendah',
    profile: 'R Tinggi · F Tinggi · M Rendah',
    description: 'Sering datang, tetapi nilai transaksi masih kecil.',
    strategy: 'Upsell / cross-sell ke treatment dengan nilai transaksi lebih tinggi.',
    priority: 'Tingkatkan Nilai',
    tier: 'growth',
    color: 'oklch(50% 0.11 165)',
    softBg: 'oklch(96% 0.02 165)',
    border: 'oklch(86% 0.05 165)',
    text: 'oklch(38% 0.10 165)',
  },
  {
    key: 'new_potential',
    label: 'New / Potential',
    rLevel: 'Tinggi',
    fLevel: 'Rendah',
    mLevel: 'Rendah',
    profile: 'R Tinggi · F Rendah · M Rendah',
    description: 'Baru datang, transaksi kecil — perlu di-follow up.',
    strategy: 'Follow-up bertahap, edukasi treatment lanjutan, bangun kepercayaan.',
    priority: 'Edukasi & Nurturing',
    tier: 'growth',
    color: 'oklch(52% 0.10 230)',
    softBg: 'oklch(96% 0.018 230)',
    border: 'oklch(87% 0.045 230)',
    text: 'oklch(40% 0.09 230)',
  },
  {
    key: 'needs_attention',
    label: 'Needs Attention',
    rLevel: 'Rendah',
    fLevel: 'Tinggi',
    mLevel: 'Rendah',
    profile: 'R Rendah · F Tinggi · M Rendah',
    description: 'Dulu cukup sering datang, nilai kecil, mulai jarang datang.',
    strategy: 'Follow-up ringan, tawarkan promo relevan agar kembali aktif.',
    priority: 'Aktivasi Ringan',
    tier: 'monitor',
    color: 'oklch(54% 0.06 280)',
    softBg: 'oklch(96% 0.012 280)',
    border: 'oklch(87% 0.028 280)',
    text: 'oklch(42% 0.055 280)',
  },
  {
    key: 'lost_dormant',
    label: 'Lost / Dormant',
    rLevel: 'Rendah',
    fLevel: 'Rendah',
    mLevel: 'Rendah',
    profile: 'R Rendah · F Rendah · M Rendah',
    description: 'Lama tidak datang, nilai kecil — prioritas paling rendah.',
    strategy: 'Win-back campaign berbiaya rendah, atau evaluasi apakah layak dilanjutkan.',
    priority: 'Prioritas Rendah',
    tier: 'low',
    color: 'oklch(55% 0.012 15)',
    softBg: 'oklch(95.5% 0.008 15)',
    border: 'oklch(86% 0.014 15)',
    text: 'oklch(40% 0.014 15)',
  },
];

export const RFM_SEGMENT_MAP = Object.fromEntries(RFM_SEGMENTS.map((s) => [s.key, s]));

const UNPAID_STATUS_REGEX = /belum\s*(bayar|lunas)|unpaid|batal|cancel/i;

export function cleanTotalRupiah(val) {
  if (val === null || val === undefined || val === '') return 0;
  if (typeof val === 'number') {
    if (Number.isNaN(val) || val <= 0) return 0;
    return val < 1000 ? Math.round(val * 1000) : Math.round(val);
  }
  const str = String(val).trim();
  if (!str) return 0;
  const cleaned = str.replace(/^rp\.?\s*/i, '').replace(/\s+/g, '');
  if (/^\d{1,3}([.,]\d{1,2})?$/.test(cleaned)) {
    const parsed = parseFloat(cleaned.replace(',', '.'));
    if (!Number.isNaN(parsed) && parsed > 0 && parsed < 1000) {
      return Math.round(parsed * 1000);
    }
  }
  const digits = cleaned.replace(/[^0-9]/g, '');
  if (!digits) return 0;
  const num = parseInt(digits, 10);
  if (Number.isNaN(num) || num <= 0) return 0;
  return num < 1000 ? num * 1000 : num;
}

function parseDateSafe(val) {
  if (val === null || val === undefined || val === '') return null;
  if (val instanceof Date && !Number.isNaN(val.getTime())) return val;
  if (typeof val === 'number' && val > 25569) {
    const utcMs = Math.round((val - 25569) * 86400 * 1000);
    const d = new Date(utcMs);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const str = String(val).trim();
  if (!str) return null;
  const isoCandidate = str.replace(' ', 'T');
  const d = new Date(isoCandidate);
  if (!Number.isNaN(d.getTime())) return d;
  const dmy = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (dmy) {
    const parsed = new Date(
      parseInt(dmy[3], 10),
      parseInt(dmy[2], 10) - 1,
      parseInt(dmy[1], 10),
      parseInt(dmy[4] || '0', 10),
      parseInt(dmy[5] || '0', 10)
    );
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return null;
}

function findHeaderKey(rowObj, candidates) {
  const keys = Object.keys(rowObj || {});
  for (const cand of candidates) {
    const exact = keys.find((k) => k.trim().toLowerCase() === cand.toLowerCase());
    if (exact) return exact;
  }
  for (const cand of candidates) {
    const partial = keys.find((k) => k.trim().toLowerCase().includes(cand.toLowerCase()));
    if (partial) return partial;
  }
  return null;
}

function normalizeUnitName(raw) {
  const str = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!str) return 'Unit Tidak Tercatat';
  const match = str.match(/(\d+)/);
  if (/dental|unit|poli/i.test(str) && match) {
    return `Dental Unit ${match[1]}`;
  }
  return str;
}

function extractPrimaryDiagnosis(tindakanText, diagUtamaText) {
  const direct = String(diagUtamaText || '').replace(/\s+/g, ' ').trim();
  if (direct) return direct;
  const raw = String(tindakanText || '');
  if (!raw.trim()) return 'Tidak Tercatat';
  const blocks = raw
    .split('============================')
    .map((b) => b.trim())
    .filter(Boolean);
  const found = [];
  for (const block of blocks) {
    const mDiag = block.match(/Diagnosa\s*:\s*([\s\S]*?)(?=\n\s*ICD Diagnosa\s*:|\bICD Diagnosa\s*:|$)/i);
    if (mDiag) {
      const cleaned = mDiag[1].replace(/\s+/g, ' ').trim();
      if (cleaned && !found.includes(cleaned)) {
        found.push(cleaned);
      }
    }
  }
  if (found.length > 0) return found.slice(0, 2).join('; ');
  return 'Tidak Tercatat';
}

function formatPatientName(raw) {
  const cleaned = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Tanpa Nama';
  return cleaned
    .toLowerCase()
    .split(' ')
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

function normalizeRm(raw, fallbackIdx) {
  const cleaned = String(raw ?? '').trim();
  if (!cleaned) return `ANON-${fallbackIdx + 1}`;
  if (/^\d+$/.test(cleaned)) {
    return cleaned.padStart(6, '0');
  }
  return cleaned.toUpperCase();
}

export function parseRowsToRmeVisits(rows, sourceName = 'Unggahan RME') {
  if (!rows || rows.length === 0) {
    throw new Error('File Excel tidak memiliki baris data yang dapat dibaca.');
  }

  const sample = rows[0];
  const kRawat = findHeaderKey(sample, ['No. rawat', 'No. Rawat', 'No_Rawat']);
  const kRm = findHeaderKey(sample, ['No. Rekam Medis', 'No_Rekam_Medis', 'Rekam Medis', 'No. RM', 'No RM']);
  const kTgl = findHeaderKey(sample, ['Tgl. Daftar', 'Tgl. Daftar (YYYY-MM-DD HH:MM)', 'Tgl_Daftar', 'Tanggal']);
  const kPasien = findHeaderKey(sample, ['Nama Pasien', 'Nama_Pasien', 'Pasien']);
  const kDokter = findHeaderKey(sample, ['Nama Dokter', 'Nama_Dokter', 'Dokter']);
  const kUnit = findHeaderKey(sample, ['Poliklinik', 'Dental Unit', 'Dental_Unit', 'Unit']);
  const kTindakan = Object.keys(sample).find((k) => k.trim().toLowerCase() === 'tindakan');
  const kDiagUtama = findHeaderKey(sample, ['Diagnosa Utama', 'Diagnosa_Utama', 'Diagnosa']);
  const kTotal = findHeaderKey(sample, ['Total', 'Total Bayar (Rp)', 'Total_Rp', 'Total Bayar']);
  const kPaymentStatus = findHeaderKey(sample, ['Metode Pembayaran', 'Status Pembayaran', 'Status Bayar']);

  if (!kTgl || !kTotal || (!kRm && !kPasien)) {
    throw new Error(
      'Format kolom RME tidak dikenali. Pastikan file berisi kolom No. Rekam Medis (atau Nama Pasien), Tgl. Daftar, dan Total.'
    );
  }

  const visits = [];
  let skippedInvalidDate = 0;
  let skippedUnpaidRows = 0;
  let skippedUnpaidAmount = 0;
  let excludedExternalRows = 0;
  let excludedExternalAmount = 0;
  let fixedSmallTotals = 0;

  rows.forEach((row, idx) => {
    const dt = parseDateSafe(row[kTgl]);
    if (!dt) {
      skippedInvalidDate += 1;
      return;
    }

    const rawTotal = row[kTotal];
    const total = cleanTotalRupiah(rawTotal);

    const paymentStatusRaw = kPaymentStatus ? String(row[kPaymentStatus] || '').replace(/\s+/g, ' ').trim() : '';
    if (paymentStatusRaw && UNPAID_STATUS_REGEX.test(paymentStatusRaw)) {
      skippedUnpaidRows += 1;
      skippedUnpaidAmount += total;
      return;
    }

    const doctor = kDokter
      ? String(row[kDokter] || 'Tidak Diketahui').replace(/\s+/g, ' ').trim() || 'Tidak Diketahui'
      : 'Tidak Diketahui';
    const rawPasienUpper = kPasien ? String(row[kPasien] || '').replace(/\s+/g, ' ').trim().toUpperCase() : '';
    const isExternal = rawPasienUpper === 'PASIEN LUAR' || doctor.toUpperCase() === 'LUMINARA DENTAL';
    if (isExternal) {
      excludedExternalRows += 1;
      excludedExternalAmount += total;
      return;
    }

    const isShortNumber =
      (typeof rawTotal === 'number' && rawTotal > 0 && rawTotal < 1000) ||
      (typeof rawTotal === 'string' &&
        /^\d{1,3}([.,]\d{1,2})?$/.test(rawTotal.trim()) &&
        parseFloat(rawTotal.trim().replace(',', '.')) > 0);
    if (isShortNumber) {
      fixedSmallTotals += 1;
    }

    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const hh = String(dt.getHours()).padStart(2, '0');
    const mi = String(dt.getMinutes()).padStart(2, '0');

    const date = `${yyyy}-${mm}-${dd}`;
    const dtFormatted = `${date} ${hh}:${mi}`;
    const rm = kRm ? normalizeRm(row[kRm], idx) : `NAMA-${rawPasienUpper || idx + 1}`;
    const patientName = kPasien ? formatPatientName(row[kPasien]) : `Pasien ${rm}`;
    const id = kRawat && String(row[kRawat] || '').trim()
      ? String(row[kRawat]).trim()
      : `${rm}|${dtFormatted}|${total}|${idx}`;
    const unit = normalizeUnitName(kUnit ? row[kUnit] : '');
    const diagnosis = extractPrimaryDiagnosis(kTindakan ? row[kTindakan] : '', kDiagUtama ? row[kDiagUtama] : '');

    visits.push({
      id,
      rm,
      patientName,
      date,
      dt: dtFormatted,
      doctor,
      unit,
      total,
      diagnosis,
      sourceName,
    });
  });

  if (visits.length === 0) {
    throw new Error('Tidak ada kunjungan pasien valid (non-Pasien Luar dan sudah bayar) yang ditemukan pada file ini.');
  }

  return {
    sourceFiles: [sourceName],
    visits,
    cleaningStats: {
      rawRowCount: rows.length,
      validVisitRows: visits.length,
      skippedInvalidDate,
      skippedUnpaidRows,
      skippedUnpaidAmount,
      excludedExternalRows,
      excludedExternalAmount,
      fixedSmallTotals,
      duplicatesRemoved: 0,
    },
  };
}

export async function parseExcelFilesToDataset(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0) {
    throw new Error('Pilih minimal satu file ekspor RME (.xlsx, .xls, atau .csv).');
  }

  let combined = null;
  for (const file of files) {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: 'array', cellDates: false });
    const firstSheet = wb.SheetNames[0];
    if (!firstSheet) {
      throw new Error(`File "${file.name}" tidak memiliki worksheet yang valid.`);
    }
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
    const parsed = parseRowsToRmeVisits(rows, file.name);
    combined = combined ? mergeRmeDatasets(combined, parsed) : parsed;
  }
  return combined;
}

export function mergeRmeDatasets(existing, incoming) {
  if (!existing) return incoming;
  if (!incoming) return existing;

  const seen = new Set();
  const mergedVisits = [];
  let duplicatesRemoved = (existing.cleaningStats?.duplicatesRemoved || 0) + (incoming.cleaningStats?.duplicatesRemoved || 0);

  for (const visit of [...existing.visits, ...incoming.visits]) {
    const dedupKey = visit.id || `${visit.rm}|${visit.dt}|${visit.total}`;
    if (seen.has(dedupKey)) {
      duplicatesRemoved += 1;
      continue;
    }
    seen.add(dedupKey);
    mergedVisits.push(visit);
  }

  const sourceFiles = Array.from(new Set([...(existing.sourceFiles || []), ...(incoming.sourceFiles || [])]));

  return {
    sourceFiles,
    visits: mergedVisits,
    cleaningStats: {
      rawRowCount: (existing.cleaningStats?.rawRowCount || 0) + (incoming.cleaningStats?.rawRowCount || 0),
      validVisitRows: mergedVisits.length,
      skippedInvalidDate: (existing.cleaningStats?.skippedInvalidDate || 0) + (incoming.cleaningStats?.skippedInvalidDate || 0),
      skippedUnpaidRows: (existing.cleaningStats?.skippedUnpaidRows || 0) + (incoming.cleaningStats?.skippedUnpaidRows || 0),
      skippedUnpaidAmount: (existing.cleaningStats?.skippedUnpaidAmount || 0) + (incoming.cleaningStats?.skippedUnpaidAmount || 0),
      excludedExternalRows: (existing.cleaningStats?.excludedExternalRows || 0) + (incoming.cleaningStats?.excludedExternalRows || 0),
      excludedExternalAmount: (existing.cleaningStats?.excludedExternalAmount || 0) + (incoming.cleaningStats?.excludedExternalAmount || 0),
      fixedSmallTotals: (existing.cleaningStats?.fixedSmallTotals || 0) + (incoming.cleaningStats?.fixedSmallTotals || 0),
      duplicatesRemoved,
    },
  };
}

function diffDays(laterDateStr, earlierDateStr) {
  const [y1, m1, d1] = laterDateStr.split('-').map(Number);
  const [y2, m2, d2] = earlierDateStr.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  return Math.max(0, Math.round((t1 - t2) / 86_400_000));
}

function computeMedian(numbers) {
  if (!numbers.length) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function aggregatePatientsFromVisits(visits) {
  const byRm = new Map();
  let minDate = '';
  let maxDate = '';

  for (const v of visits || []) {
    if (!minDate || v.date < minDate) minDate = v.date;
    if (!maxDate || v.date > maxDate) maxDate = v.date;

    let entry = byRm.get(v.rm);
    if (!entry) {
      entry = {
        rm: v.rm,
        name: v.patientName,
        firstVisitDate: v.date,
        lastVisitDate: v.date,
        lastVisitDt: v.dt,
        frequency: 0,
        monetary: 0,
        lastDoctor: v.doctor,
        lastUnit: v.unit,
        lastDiagnosis: v.diagnosis,
        doctorsSet: new Set(),
        visits: [],
      };
      byRm.set(v.rm, entry);
    }

    entry.frequency += 1;
    entry.monetary += v.total;
    entry.doctorsSet.add(v.doctor);
    entry.visits.push(v);

    if (v.date < entry.firstVisitDate) {
      entry.firstVisitDate = v.date;
    }
    if (v.dt >= entry.lastVisitDt) {
      entry.lastVisitDt = v.dt;
      entry.lastVisitDate = v.date;
      entry.lastDoctor = v.doctor;
      entry.lastUnit = v.unit;
      entry.lastDiagnosis = v.diagnosis;
      if (v.patientName && v.patientName !== 'Tanpa Nama') {
        entry.name = v.patientName;
      }
    }
  }

  const patients = Array.from(byRm.values()).map((p) => {
    const sortedVisits = [...p.visits].sort((a, b) => (a.dt < b.dt ? 1 : -1));
    return {
      rm: p.rm,
      name: p.name,
      firstVisitDate: p.firstVisitDate,
      lastVisitDate: p.lastVisitDate,
      lastVisitDt: p.lastVisitDt,
      frequency: p.frequency,
      monetary: p.monetary,
      avgSpend: Math.round(p.monetary / p.frequency),
      lastDoctor: p.lastDoctor,
      lastUnit: p.lastUnit,
      lastDiagnosis: p.lastDiagnosis,
      doctors: Array.from(p.doctorsSet),
      visits: sortedVisits,
    };
  });

  const spanDays = minDate && maxDate ? diffDays(maxDate, minDate) : 0;

  return {
    patients,
    minDate,
    maxDate,
    spanDays,
  };
}

export function computeDefaultThresholds(patients, referenceDate, spanDays) {
  if (!patients || patients.length === 0) {
    return { recencyDays: 30, frequencyMin: 2, monetaryMin: 500000 };
  }

  const recencies = patients.map((p) => diffDays(referenceDate, p.lastVisitDate));
  const monetaries = patients.map((p) => p.monetary);

  const medianRecency = computeMedian(recencies);
  let recencyDays;
  if (spanDays <= 45) {
    recencyDays = Math.max(7, Math.round(medianRecency));
  } else {
    recencyDays = Math.min(90, Math.max(30, Math.round(medianRecency / 5) * 5));
  }

  const medianMonetary = computeMedian(monetaries);
  const monetaryMin = Math.max(50000, Math.round(medianMonetary / 50000) * 50000);

  return {
    recencyDays,
    frequencyMin: 2,
    monetaryMin,
  };
}

export function classifySegmentKey(rHigh, fHigh, mHigh) {
  if (rHigh && fHigh && mHigh) return 'champion';
  if (rHigh && !fHigh && mHigh) return 'spender_baru';
  if (!rHigh && fHigh && mHigh) return 'at_risk';
  if (!rHigh && !fHigh && mHigh) return 'hibernating';
  if (rHigh && fHigh && !mHigh) return 'loyal_low';
  if (rHigh && !fHigh && !mHigh) return 'new_potential';
  if (!rHigh && fHigh && !mHigh) return 'needs_attention';
  return 'lost_dormant';
}

export function computeRfmAnalytics(patients, thresholds, referenceDate) {
  const { recencyDays, frequencyMin, monetaryMin } = thresholds;
  const totalPatients = patients.length;
  let totalRevenue = 0;
  let totalVisits = 0;

  const bucketMap = new Map(
    RFM_SEGMENTS.map((seg) => [
      seg.key,
      {
        ...seg,
        count: 0,
        revenue: 0,
        visits: 0,
        patients: [],
      },
    ])
  );

  const classifiedPatients = patients.map((p) => {
    const recency = diffDays(referenceDate, p.lastVisitDate);
    const rHigh = recency <= recencyDays;
    const fHigh = p.frequency >= frequencyMin;
    const mHigh = p.monetary >= monetaryMin;
    const segmentKey = classifySegmentKey(rHigh, fHigh, mHigh);
    const segmentMeta = RFM_SEGMENT_MAP[segmentKey];

    totalRevenue += p.monetary;
    totalVisits += p.frequency;

    const enriched = {
      ...p,
      recencyDays: recency,
      rHigh,
      fHigh,
      mHigh,
      segmentKey,
      segmentLabel: segmentMeta.label,
      segmentProfile: segmentMeta.profile,
      strategy: segmentMeta.strategy,
    };

    const bucket = bucketMap.get(segmentKey);
    bucket.count += 1;
    bucket.revenue += p.monetary;
    bucket.visits += p.frequency;
    bucket.patients.push(enriched);

    return enriched;
  });

  const segmentStats = RFM_SEGMENTS.map((seg) => {
    const b = bucketMap.get(seg.key);
    return {
      ...b,
      patientShare: totalPatients ? (b.count / totalPatients) * 100 : 0,
      revenueShare: totalRevenue ? (b.revenue / totalRevenue) * 100 : 0,
      avgMonetary: b.count ? Math.round(b.revenue / b.count) : 0,
      avgFrequency: b.count ? Number((b.visits / b.count).toFixed(2)) : 0,
    };
  });

  const urgentHighValueCount =
    (bucketMap.get('at_risk')?.count || 0) + (bucketMap.get('hibernating')?.count || 0);
  const urgentHighValueRevenue =
    (bucketMap.get('at_risk')?.revenue || 0) + (bucketMap.get('hibernating')?.revenue || 0);
  const championStats = bucketMap.get('champion');

  return {
    totalPatients,
    totalRevenue,
    totalVisits,
    avgRevenuePerPatient: totalPatients ? Math.round(totalRevenue / totalPatients) : 0,
    avgVisitsPerPatient: totalPatients ? Number((totalVisits / totalPatients).toFixed(2)) : 0,
    championCount: championStats?.count || 0,
    championRevenue: championStats?.revenue || 0,
    urgentHighValueCount,
    urgentHighValueRevenue,
    segmentStats,
    patients: classifiedPatients,
  };
}

export function exportPatientsToXlsx(patients, filename = 'Luminara_RFM_Pasien.xlsx') {
  const rows = patients.map((p, idx) => ({
    No: idx + 1,
    'No. Rekam Medis': p.rm,
    'Nama Pasien': p.name,
    'Segmen RFM': p.segmentLabel,
    'Profil R-F-M': p.segmentProfile,
    'Kunjungan Terakhir': p.lastVisitDate,
    'Recency (Hari)': p.recencyDays,
    'Frequency (Kunjungan)': p.frequency,
    'Monetary (Rp)': p.monetary,
    'Rata-rata / Kunjungan (Rp)': p.avgSpend,
    'Dokter Terakhir': p.lastDoctor,
    'Unit Terakhir': p.lastUnit,
    'Diagnosa / Tindakan Terakhir': p.lastDiagnosis,
    'Rekomendasi Strategi': p.strategy,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 5 },
    { wch: 16 },
    { wch: 28 },
    { wch: 22 },
    { wch: 28 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 16 },
    { wch: 22 },
    { wch: 24 },
    { wch: 16 },
    { wch: 30 },
    { wch: 52 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Segmentasi RFM');
  XLSX.writeFile(wb, filename);
}
