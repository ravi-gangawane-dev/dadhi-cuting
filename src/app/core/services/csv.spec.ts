import { csvCell, toCsv } from './csv';

describe('csv helpers', () => {
  it('quotes cells and doubles embedded quotes', () => {
    expect(csvCell('Haircut')).toBe('"Haircut"');
    expect(csvCell('Say "hi"')).toBe('"Say ""hi"""');
    expect(csvCell('a,b')).toBe('"a,b"');
  });

  it('handles empty and null values', () => {
    expect(csvCell(null)).toBe('""');
    expect(csvCell(undefined)).toBe('""');
    expect(csvCell('')).toBe('""');
  });

  it('neutralises formula injection in text cells', () => {
    expect(csvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
    expect(csvCell('+919876543210')).toBe('"\'+919876543210"');
    expect(csvCell('-1+1')).toBe('"\'-1+1"');
    expect(csvCell('@cmd')).toBe('"\'@cmd"');
  });

  it('does not prefix numeric cells', () => {
    expect(csvCell(250)).toBe('"250"');
    expect(csvCell(-5)).toBe('"-5"');
  });

  it('joins rows with CRLF', () => {
    expect(toCsv([['a', 1], ['b', '=c']])).toBe('"a","1"\r\n"b","\'=c"');
  });
});
