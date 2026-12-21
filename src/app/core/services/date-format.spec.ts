import { formatDate } from './date-format';

describe('formatDate', () => {
  it('formats calendar dates in each supported format', () => {
    expect(formatDate('2026-12-18', 'DD/MM/YYYY')).toBe('18/12/2026');
    expect(formatDate('2026-12-18', 'MM/DD/YYYY')).toBe('12/18/2026');
    expect(formatDate('2026-12-18', 'YYYY-MM-DD')).toBe('2026-12-18');
  });

  it('uses DD/MM/YYYY for unknown formats', () => {
    expect(formatDate('2026-12-18', 'bad')).toBe('18/12/2026');
  });

  it('formats timestamps in the given timezone', () => {
    expect(formatDate('2026-12-18T20:30:00Z', 'YYYY-MM-DD', 'Asia/Kolkata')).toBe('2026-12-19');
    expect(formatDate('2026-12-18T10:30:00Z', 'DD/MM/YYYY', 'Asia/Kolkata')).toBe('18/12/2026');
  });

  it('returns an empty string for empty input and keeps unparseable text', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});
