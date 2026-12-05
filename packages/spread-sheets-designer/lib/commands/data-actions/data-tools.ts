import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { activeSheet, selectionBounds } from '../base.ts';
import {
  applyAutoOutline,
  applySortToSheet,
  applySubtotalToSheet,
  removeDuplicateRows as removeDuplicateRowsIn,
  removeSubtotalRows,
  sheetHasOutlines,
  splitRows,
  writeSplitColumns,
  parseDestinationAddress,
  type Bounds,
  type DuplicateData,
  type DuplicateResult,
  type SortData,
  type SubtotalData,
  type TextToColumnsData,
} from '../../data-engine.ts';

export function applySort(d: Designer, data: Record<string, unknown>): void {
  // The Sort dialog submits its typed draft via the generic command payload.
  applySortToSheet(activeSheet(d), data as SortData);
}
export function removeDuplicateRows(
  d: Designer,
  data: Record<string, unknown>,
): DuplicateResult | null {
  const sheet = activeSheet(d);
  // The trial refuses to remove duplicates inside a range that has an outline.
  if (sheetHasOutlines(sheet)) return null;
  // The Remove Duplicates dialog supplies a draft with explicit columns or checkbox state.
  const payload = data as DuplicateData & { checked?: boolean[] };
  const columns = selectedColumns(payload);
  return removeDuplicateRowsIn(sheet, { ...payload, columns }, d.gc);
}
export function splitTextToColumns(
  d: Designer,
  data: Record<string, unknown>,
  args: Record<string, unknown>,
): boolean {
  // The Text to Columns dialog supplies the typed split configuration.
  const payload = data as TextToColumnsData;
  const sheet = activeSheet(d);
  const rows = splitRows(payload, readRegionTexts(sheet, payload.region));
  const destination = parseDestinationAddress(
    String(data.destination ?? ''),
  ) ?? { row: payload.region.row, col: payload.region.col };
  const out = writeSplitColumns(
    sheet,
    d.gc,
    payload,
    destination,
    rows,
    data.confirmed === true,
  );
  if (out.replaced && data.confirmed !== true) {
    args.needsReplace = true;
    return false;
  }
  return true;
}
function readRegionTexts(sheet: Worksheet, region: Bounds): string[] {
  const texts: string[] = [];
  for (let r = 0; r < region.rowCount; r++) {
    const value = sheet.getText
      ? sheet.getText(region.row + r, region.col)
      : sheet.getValue(region.row + r, region.col);
    texts.push(String(value ?? ''));
  }
  return texts;
}
function selectedColumns(payload: {
  columns: number[];
  checked?: boolean[];
}): number[] {
  if (Array.isArray(payload.columns)) return payload.columns;
  if (Array.isArray(payload.checked))
    return payload.checked
      .map((value, index) => (value ? index : -1))
      .filter((index) => index >= 0);
  return [];
}

export function applySubtotal(
  d: Designer,
  data: Record<string, unknown>,
): void {
  // The Subtotal dialog supplies its draft via the generic command payload.
  const payload = data as SubtotalData & { checked?: boolean[] };
  const columns = selectedColumns(payload);
  applySubtotalToSheet(activeSheet(d), { ...payload, columns });
}
export function removeSubtotals(d: Designer): void {
  const sheet = activeSheet(d);
  sheet.rowOutlines.ungroup();
  removeSubtotalRows(sheet);
}

export function applyAutoOutlineCommand(
  d: Designer,
  data: Record<string, unknown>,
): void {
  const sheet = activeSheet(d);
  // Dialog region values are Bounds; otherwise use the current selection.
  applyAutoOutline(sheet, (data.region ?? selectionBounds(sheet)) as Bounds);
}
