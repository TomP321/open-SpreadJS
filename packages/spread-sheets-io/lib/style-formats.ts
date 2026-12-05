export const builtinFormats: Record<number, string> = {
  0: 'General',
  1: '0',
  2: '0.00',
  3: '#,##0',
  4: '#,##0.00',
  9: '0%',
  10: '0.00%',
  11: '0.00E+00',
  12: '# ?/?',
  13: '# ??/??',
  14: 'm/d/yyyy',
  15: 'd-mmm-yy',
  16: 'd-mmm',
  17: 'mmm-yy',
  18: 'h:mm AM/PM',
  19: 'h:mm:ss AM/PM',
  20: 'h:mm',
  21: 'h:mm:ss',
  22: 'm/d/yyyy h:mm',
  37: '#,##0_);(#,##0)',
  38: '#,##0_);[Red](#,##0)',
  39: '#,##0.00_);(#,##0.00)',
  40: '#,##0.00_);[Red](#,##0.00)',
  45: 'mm:ss',
  46: '[h]:mm:ss',
  47: 'mmss.0',
  48: '##0.0E+0',
  49: '@',
};
const dateFormats = new Map<string, boolean>();
export function isDateFormat(format: string): boolean {
  // TASK 119: chiamata per ogni cella numerica di ogni foglio importato (1M per un workbook 50k x 20)
  // con poche stringhe di formato distinte. È una funzione pura, quindi se ne memorizza il risultato.
  const hit = dateFormats.get(format);
  if (hit !== undefined) return hit;
  const s = format.replace(/"[^"]*"|\\.|_.|\*.|\[(?![hms]+\])[^\]]*\]/gi, '');
  const out = /[ymdhis]/i.test(s) && !/^General$/i.test(s);
  if (dateFormats.size > 4096) dateFormats.clear();
  dateFormats.set(format, out);
  return out;
}
