import type { DesignerApi as Designer } from "../designer-api.ts";
import { pivotPanelTable, activePivot } from "./active-pivot.ts";
import { reapply } from "./pivot-mutation.ts";

/** Turn the Grouping dialog payload into the public `pivotTable.group(...)` call. */
export function applyPivotGrouping(d: Designer, data: Record<string, unknown>): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const field = String(data.fieldName ?? '');
  if (!field) return;
  const parseDate = (text: unknown): Date | undefined => {
    const m = /(\d{1,4})[/-](\d{1,2})[/-](\d{1,4})/.exec(String(text ?? '').trim());
    if (!m) return undefined;
    const a = m[1].length === 4 ? [Number(m[3]), Number(m[2]) - 1, Number(m[1])] : [Number(m[3]), Number(m[1]) - 1, Number(m[2])];
    const d = new Date(a[0], a[1], a[2]);
    return Number.isNaN(d.getTime()) ? undefined : d;
  };
  d.getWorkbook().suspendPaint();
  try {
    if (data.kind === 'date') {
      const bys = Array.isArray(data.bys) ? data.bys : [];
      const start = data.startEnabled === false ? undefined : parseDate(data.start);
      const end = data.endEnabled === false ? undefined : parseDate(data.end);
      const interval = Math.max(1, Math.round(Number(data.interval) || 1));
      const selected: number[] = [];
      for (let by = 0; by < 7; by++) if (bys[by]) selected.push(by);
      if (selected.length) {
        const info = pivot.getField(field);
        const area = info?.pivotArea ?? 1;
        pivot.group({ originFieldName: field, dateGroups: selected.map((by) => {
          const spec: { by: number; start?: Date; end?: Date; groupInterval?: number } = { by };
          if (start) spec.start = start;
          if (end) spec.end = end;
          if (by === 3) spec.groupInterval = interval;
          return spec;
        }) } as never);
        // The trial removes the origin field and appends the new unit fields at
        // the end of its area, newest unit first (measured: Amount, Years, Quarters, Months).
        const UNITS = ['Seconds', 'Minutes', 'Hours', 'Days', 'Months', 'Quarters', 'Years'];
        pivot.remove(field);
        for (const by of selected.reverse()) {
          const name = `${UNITS[by]} (${field})`;
          if (pivot.getSourceFields().some((f: { name: string }) => f.name === name)) pivot.add(name, name, area);
        }
      }
    } else {
      const by = Math.abs(Number(data.by));
      if (by > 0) {
        const group: { by: number; start?: number; end?: number } = { by };
        const s = Number(data.start), e = Number(data.end);
        if (data.startEnabled !== false && Number.isFinite(s)) group.start = s;
        if (data.endEnabled !== false && Number.isFinite(e)) group.end = e;
        pivot.group({ originFieldName: field, numberGroup: group } as never);
      }
    }
    reapply(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}
