import type { DesignerApi as Designer } from "../designer-api.ts";
import { TemplateNames } from "../names-generated.ts";
import { T } from "../dialogs/t.ts";
import { defaultSourceRef, validatePivotSource, normalizeSourceRef } from "./source-reference.ts";
import { createPivot } from "./create-pivot.ts";
import { pivotPanelTable, activePivot } from "./active-pivot.ts";
import { withPivot } from "./pivot-mutation.ts";
import { columnName } from "./reference-address.ts";
import { movePivot } from "./move-pivot.ts";

export function showInsertPivotTable(d: Designer): void {
  d.showDialog(TemplateNames.InsertPivotTableDialogTemplate ?? 'insertPivotTableDialogTemplate', {
    dialogTitle: T('createPivotTable', 'Create PivotTable'),
    range: defaultSourceRef(d),
    placement: 'new',
    location: '',
  }, (data) => {
    createPivot(d, { source: String(data.range ?? ''), placement: String(data.placement ?? 'new'), location: String(data.location ?? 'A1') });
  }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), T('errorAlert', 'Error Alert'), 3); }, (data) => validatePivotSource(d, data as Record<string, unknown>));
}

export function showChangeDataSource(d: Designer): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const source = pivot.getSource();
  d.showDialog(TemplateNames.PivotTableChangeDataSourceTemplate ?? 'PivotTableChangeDataSourceTemplate', {
    dialogTitle: T('changeDataSource', 'Change Data Source'),
    range: typeof source === 'string' ? source : String(source.source ?? ''),
  }, (data) => {
    const normalized = normalizeSourceRef(d, String(data.range ?? ''));
    if (!normalized) return;
    withPivot(d, (item) => item.updateSource(normalized as never));
  }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), T('changeDataSource', 'Change Data Source'), 3); });
}

export function showMovePivotTable(d: Designer): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const pos = pivot.position() as { row: number; col: number } | undefined;
  d.showDialog(TemplateNames.MovePivotTableDialogTemplate ?? 'movePivotTableDialogTemplate', {
    dialogTitle: T('movePivotTable', 'Move PivotTable'),
    placement: 'new',
    location: `$${columnName(Math.max(0, pos?.col ?? 0))}$${Math.max(0, pos?.row ?? 0) + 1}`,
  }, (data) => {
    movePivot(d, { placement: String(data.placement ?? 'new'), location: String(data.location ?? 'A1') });
  }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), T('movePivotTable', 'Move PivotTable'), 3); });
}

/** Options dialog of the active pivot (PivotTable Analyze > Options). */
export function showPivotTableOptions(d: Designer): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  d.showDialog(TemplateNames.PivotTableOptionsDialogTemplate ?? 'pivotTableOptionsDialogTemplate', {
    dialogTitle: T('pivotTableOptions', 'PivotTable Options'),
    pivotName: pivot.name(),
    printExpandCollapse: false,
    repeatRowLabels: false,
    setPrintTitles: false,
  }, (data) => {
    const next = String(data.pivotName ?? '').trim();
    if (next && next !== pivot.name()) pivot.name(next);
    d.invalidate();
  });
}
