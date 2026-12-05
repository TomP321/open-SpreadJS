export function categoryForFormat(format: string): string {
  const f = format.toLowerCase();
  if (f.includes('%')) return 'Percentage';
  if (f.includes('$')) return f.includes('_') ? 'Accounting' : 'Currency';
  if (/[ymdhs]/.test(f))
    return f.includes('h') || f.includes('s') ? 'Time' : 'Date';
  if (f.includes('e+') || f.includes('e-')) return 'Scientific';
  if (f.includes('/')) return 'Fraction';
  if (f === '@') return 'Text';
  return 'Number';
}
