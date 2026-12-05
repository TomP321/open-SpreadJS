import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotPanelTable, activePivot } from './active-pivot.ts';
import { reapply } from './pivot-mutation.ts';

/** Turn the Grouping dialog payload into the public `pivotTable.group(...)` call. */
export function applyPivotGrouping(
  d: Designer,
  data: Record<string, unknown>,
): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const field = String(data.fieldName ?? '');
  if (!field) return;
  const parseDate = (text: unknown): Date | undefined => {
    const match = /(\d{1,4})[/-](\d{1,2})[/-](\d{1,4})/.exec(
      String(text ?? '').trim(),
    );
    if (!match) return undefined;
    const dateParts =
      match[1].length === 4
        ? [Number(match[3]), Number(match[2]) - 1, Number(match[1])]
        : [Number(match[3]), Number(match[1]) - 1, Number(match[2])];
    const date = new Date(dateParts[0], dateParts[1], dateParts[2]);
    return Number.isNaN(date.getTime()) ? undefined : date;
  };
  d.getWorkbook().suspendPaint();
  try {
    if (data.kind === 'date') {
      const bys: unknown[] = Array.isArray(data.bys) ? data.bys : [];
      const start =
        data.startEnabled === false ? undefined : parseDate(data.start);
      const end = data.endEnabled === false ? undefined : parseDate(data.end);
      const interval = Math.max(1, Math.round(Number(data.interval) || 1));
      const selected: number[] = [];
      for (let by = 0; by < 7; by++) if (bys[by]) selected.push(by);
      if (selected.length) {
        const info = pivot.getField(field);
        const area = info?.pivotArea ?? 1;
        pivot.group({
          originFieldName: field,
          dateGroups: selected.map((by) => {
            const spec: {
              by: number;
              start?: Date;
              end?: Date;
              groupInterval?: number;
            } = { by };
            if (start) spec.start = start;
            if (end) spec.end = end;
            if (by === 3) spec.groupInterval = interval;
            return spec;
          }),
        });
        // The trial removes the origin field and appends the new unit fields at
        // the end of its area, newest unit first (measured: Amount, Years, Quarters, Months).
        const UNITS = [
          'Seconds',
          'Minutes',
          'Hours',
          'Days',
          'Months',
          'Quarters',
          'Years',
        ];
        pivot.remove(field);
        for (const by of selected.reverse()) {
          const name = `${UNITS[by]} (${field})`;
          if (
            pivot
              .getSourceFields()
              .some((f: { name: string }) => f.name === name)
          )
            pivot.add(name, name, area);
        }
      }
    } else {
      const by = Math.abs(Number(data.by));
      if (by > 0) {
        const group: { by: number; start?: number; end?: number } = { by };
        const start = Number(data.start),
          end = Number(data.end);
        if (data.startEnabled !== false && Number.isFinite(start))
          group.start = start;
        if (data.endEnabled !== false && Number.isFinite(end)) group.end = end;
        pivot.group({ originFieldName: field, numberGroup: group });
      }
    }
    reapply(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}
