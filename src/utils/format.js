export function pct(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'N/A';
  return `${(Number(value) * 100).toFixed(digits)}%`;
}

export function number(value, digits = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'N/A';
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: digits });
}

export function latency(ms) {
  if (ms === null || ms === undefined) return 'N/A';
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  return `${Number(ms).toFixed(0)} ms`;
}

export function titleCase(value = '') {
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export function statusTone(status = '') {
  const value = status.toLowerCase();
  if (['completed', 'ready', 'success'].includes(value)) return 'success';
  if (['failed', 'error'].includes(value)) return 'danger';
  if (['running', 'in_progress'].includes(value)) return 'warning';
  return 'neutral';
}
