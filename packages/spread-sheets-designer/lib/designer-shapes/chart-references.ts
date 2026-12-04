import type { GC } from '@mescius/spread-sheets';

/** TASK 109: a moved chart keeps reading its ORIGINAL sheet — every data reference
 *  is qualified with the source sheet name (the trial's Move Chart keeps the series). */
const quoteSheetName = (name: string): string =>
  /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) ? name : `'${name.replace(/'/g, "''")}'`;
export function qualifyChartRef(text: unknown, source: GC.Spread.Sheets.Worksheet | null): string {
  const raw = String(text ?? '').trim();
  if (!raw || !source) return raw;
  const q = quoteSheetName(source.name());
  return raw.split(',').map((part) => {
    const p = part.trim();
    if (!p || p.includes('!')) return p;
    return `${q}!${p.replace(/^=/, '')}`;
  }).join(',');
}
export function qualifySpaceRefs(space: Record<string, unknown> | undefined, source: GC.Spread.Sheets.Worksheet | null): void {
  const plot = (space as { chart?: { plotArea?: Record<string, unknown> } })?.chart?.plotArea;
  if (!plot || !source) return;
  const qualifyNode = (node: Record<string, unknown> | undefined): void => {
    if (!node) return;
    for (const key of ['tx', 'cat', 'val', 'bubbleSize', 'xVal', 'yVal']) {
      const ref = node[key] as { strRef?: { f?: string }, numRef?: { f?: string } } | undefined;
      for (const kind of ['strRef', 'numRef']) {
        const one = ref?.[kind as 'strRef' | 'numRef'];
        if (one?.f) one.f = qualifyChartRef(one.f, source);
      }
    }
  };
  for (const key of Object.keys(plot)) {
    const groups = plot[key] as Record<string, unknown>[] | undefined;
    if (!Array.isArray(groups)) continue;
    for (const group of groups) {
      const series = (group as { ser?: Record<string, unknown>[] }).ser;
      if (Array.isArray(series)) for (const ser of series) qualifyNode(ser);
    }
  }
}
