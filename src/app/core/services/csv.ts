/**
 * CSV helpers. Every cell is quoted and embedded quotes are doubled.
 * Text cells that start with a spreadsheet formula character are prefixed
 * with an apostrophe so spreadsheet apps treat them as plain text (CSV
 * formula injection protection). Numbers are never prefixed.
 */
const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  const safe = typeof value === 'string' && FORMULA_START.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}
