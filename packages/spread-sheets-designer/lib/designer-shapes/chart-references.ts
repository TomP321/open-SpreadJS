import type { GC } from '@mescius/spread-sheets';

/** TASK 109: a moved chart keeps reading its ORIGINAL sheet — every data reference
 *  is qualified with the source sheet name (the trial's Move Chart keeps the series). */
const quoteSheetName = (name: string): string =>
  /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name)
    ? name
    : `'${name.replace(/'/g, "''")}'`;
export function qualifyChartRef(
  text: unknown,
  source: GC.Spread.Sheets.Worksheet | null,
): string {
  const raw = String(text ?? '').trim();
  if (!raw || !source) return raw;
  const q = quoteSheetName(source.name());
  return raw
    .split(',')
    .map((part) => {
      const p = part.trim();
      if (!p || p.includes('!')) return p;
      return `${q}!${p.replace(/^=/, '')}`;
    })
    .join(',');
}
export function qualifySpaceRefs(
  space: Record<string, unknown> | undefined,
  source: GC.Spread.Sheets.Worksheet | null,
): void {
  // The opaque chartSpace payload contains the nested plot-area records.
  const plot = (space as { chart?: { plotArea?: Record<string, unknown> } })
    ?.chart?.plotArea;
  if (!plot || !source) return;
  const qualifyNode = (node: Record<string, unknown> | undefined): void => {
    if (!node) return;
    for (const key of ['tx', 'cat', 'val', 'bubbleSize', 'xVal', 'yVal']) {
      // ChartSpace stores each series reference as a string or numeric reference record.
      const ref = node[key] as
        { strRef?: { f?: string }; numRef?: { f?: string } } | undefined;
      const kinds: ('strRef' | 'numRef')[] = ['strRef', 'numRef'];
      for (const kind of kinds) {
        const one = ref?.[kind];
        if (one?.f) one.f = qualifyChartRef(one.f, source);
      }
    }
  };
  for (const key of Object.keys(plot)) {
    const groups = plot[key];
    if (!Array.isArray(groups)) continue;
    // Plot groups in the serialized chartSpace contain series records.
    const plotGroups: { ser?: Record<string, unknown>[] }[] = groups;
    for (const group of plotGroups) {
      const series = group.ser;
      if (Array.isArray(series)) for (const ser of series) qualifyNode(ser);
    }
  }
}
