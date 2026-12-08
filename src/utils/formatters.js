const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatIDR(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatIDRCompact(value) {
  const num = Number(value) || 0;
  const abs = Math.abs(num);
  if (abs >= 1_000_000_000) {
    return `Rp ${(num / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    return `Rp ${(num / 1_000_000).toFixed(1).replace('.', ',')} jt`;
  }
  if (abs >= 1_000) {
    return `Rp ${(num / 1_000).toFixed(0)} rb`;
  }
  return `Rp ${num}`;
}

export function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(Number(value) || 0);
}

export function formatPercent(part, total, digits = 1) {
  if (!total) return '0%';
  const pct = (part / total) * 100;
  return `${pct.toFixed(digits).replace('.', ',')}%`;
}

export function formatDateID(dateStr) {
  if (!dateStr) return '—';
  const parts = String(dateStr).slice(0, 10).split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const monthIdx = parseInt(m, 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return dateStr;
  return `${parseInt(d, 10)} ${BULAN_PENDEK[monthIdx]} ${y}`;
}

export function formatDateRange(startDate, endDate) {
  if (!startDate || !endDate) return '—';
  if (startDate === endDate) return formatDateID(startDate);
  const [y1, m1, d1] = startDate.split('-');
  const [y2, m2, d2] = endDate.split('-');
  if (y1 === y2 && m1 === m2) {
    return `${parseInt(d1, 10)}–${parseInt(d2, 10)} ${BULAN_PENDEK[parseInt(m1, 10) - 1]} ${y1}`;
  }
  if (y1 === y2) {
    return `${parseInt(d1, 10)} ${BULAN_PENDEK[parseInt(m1, 10) - 1]} – ${parseInt(d2, 10)} ${BULAN_PENDEK[parseInt(m2, 10) - 1]} ${y2}`;
  }
  return `${formatDateID(startDate)} – ${formatDateID(endDate)}`;
}
