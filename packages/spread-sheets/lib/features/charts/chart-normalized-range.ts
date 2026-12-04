import type { JsonRecord } from './types.ts';
import { parseRanges } from './refs.ts';
import { colLetters } from './chart-range.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function normalizedChartRange(receiver: Chart): string {
  const state = chartState(receiver);
  const text = String(state.props.dataRange ?? '');
  const rects = parseRanges(text);
  if (!rects.length) return text;
  const sheetName = state._sheet?.name() ?? 'Sheet1';
  const join = (r: JsonRecord) => {
    const raw = (r.sheet as string | undefined) ?? sheetName;
    const name = /^[A-Za-z_][A-Za-z0-9_.]*$/.test(raw) ? raw : `'${String(raw).replace(/'/g, "''")}'`;
    return `${name}!$${colLetters(r.col)}$${r.row + 1}:$${colLetters(r.col + r.colCount - 1)}$${r.row + r.rowCount}`;
  };
  return rects.map(join).join(',');
}
