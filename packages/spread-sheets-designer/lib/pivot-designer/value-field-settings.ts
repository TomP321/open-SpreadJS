import type { DesignerApi as Designer } from "../designer-api.ts";
import { pivotPanelTable } from "./active-pivot.ts";
import { T } from "../dialogs/t.ts";
import { pivotInternals } from "../core-internals.ts";
import { reapply } from "./pivot-mutation.ts";
import type { PivotTable } from "./types.ts";

export function showValueFieldSettings(d: Designer, fieldName: string): void {
  const pivot = pivotPanelTable(d);
  if (!pivot) return;
  const info = pivot.getField(fieldName);
  const shown = pivot.showDataAs(fieldName) as { showDataAs?: number; baseFieldName?: string; baseFieldItem?: string } | undefined;
  d.showDialog('pivotValueFieldSettingsDialogTemplate', {
    dialogTitle: T('valueFieldSettings', 'Value Field Settings'),
    sourceName: info?.sourceName ?? fieldName,
    customName: fieldName,
    subtotal: subtotalOfType(pivot, fieldName),
    showDataAs: shown?.showDataAs ?? 0,
    baseField: shown?.baseFieldName ?? '',
    baseItem: shown?.baseFieldItem ?? '',
    format: pivotInternals(pivot)._fieldFormatter?.(fieldName) ?? '',
    /* TASK 116: remember the format the dialog opened with — only a CHANGED format counts as
     * an explicit user choice (writing the untouched '' back would wipe the trial's automatic
     * "0.00%" format of the percent show-as modes). */
    initialFormat: pivotInternals(pivot)._fieldFormatter?.(fieldName) ?? '',
  }, (data) => applyValueFieldSettings(d, fieldName, data));
}

/** Rename / re-aggregate / show-values-as / number-format per the Value Field Settings payload. */
export function applyValueFieldSettings(d: Designer, fieldName: string, data: Record<string, unknown>): void {
  const pivot = pivotPanelTable(d);
  if (!pivot) return;
  d.getWorkbook().suspendPaint();
  try {
    const custom = String(data.customName ?? '').trim();
    let name = fieldName;
    if (custom && custom !== fieldName) {
      pivot.updateFieldName(fieldName, custom);
      name = custom;
    }
    pivot.subtotalType(name, Number(data.subtotal ?? 8) as never);
    const showDataAs = Number(data.showDataAs ?? 0);
    if (showDataAs === 0) pivot.showDataAs(name, null as never);
    else {
      const fields = pivot.getSourceFields().map((field) => field.name);
      pivot.showDataAs(name, {
        showDataAs: showDataAs as never,
        baseFieldName: data.baseField ? String(data.baseField) : fields[0],
        baseFieldItem: data.baseItem ? String(data.baseItem) : '(all)',
      } as never);
    }
    const bridge = pivotInternals(pivot);
    /* TASK 116: apply the format only when the user actually changed it (the untouched
     * initial '' must not wipe the automatic "0.00%" of the percent show-as modes). */
    if (typeof bridge._fieldFormatter === 'function' && data.format !== undefined && String(data.format) !== String((data as Record<string, unknown>).initialFormat ?? '')) bridge._fieldFormatter(name, String(data.format ?? '') || null);
    reapply(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}

function subtotalOfType(pivot: PivotTable, fieldName: string): number {
  try {
    const value = pivot.subtotalType(fieldName) as number | undefined;
    return typeof value === 'number' ? value : 8;
  } catch {
    return 8;
  }
}
