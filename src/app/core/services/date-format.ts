export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export const DATE_FORMATS: DateFormat[] = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

const pad = (n: number) => String(n).padStart(2, '0');

function applyFormat(year: string, month: string, day: string, format: string): string {
  if (format === 'MM/DD/YYYY') return `${month}/${day}/${year}`;
  if (format === 'YYYY-MM-DD') return `${year}-${month}-${day}`;
  return `${day}/${month}/${year}`;
}

/** Formats a calendar date (YYYY-MM-DD) or timestamp according to the salon setting. */
export function formatDate(value: string | Date, format: string = 'DD/MM/YYYY', timeZone?: string): string {
  if (!value) return '';
  const iso = typeof value === 'string' ? value : value.toISOString();
  // Calendar dates (business dates, ServiceEntry.businessDate) have no timezone.
  const datePart = /^(\d{4})-(\d{2})-(\d{2})(?:$|T00:00:00)/.exec(iso);
  if (datePart && (typeof value === 'string' ? !iso.includes('T') || iso.startsWith(datePart[0] + 'T00:00:00') : false)) {
    return applyFormat(datePart[1], datePart[2], datePart[3], format);
  }
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : '';
  let year: string, month: string, day: string;
  if (timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    year = parts.find((p) => p.type === 'year')?.value ?? '';
    month = parts.find((p) => p.type === 'month')?.value ?? '';
    day = parts.find((p) => p.type === 'day')?.value ?? '';
  } else {
    year = String(date.getFullYear());
    month = pad(date.getMonth() + 1);
    day = pad(date.getDate());
  }
  return applyFormat(year, month, day, format);
}
