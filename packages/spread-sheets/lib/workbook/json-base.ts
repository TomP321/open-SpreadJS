import { TableSheet } from '../tablesheet/index.ts';
import { notImplemented } from '../not-implemented.ts';
import { clone } from '../primitives.ts';
import { optionDifferences, type JsonRecord } from '../serialization.ts';
import workbookDefaults from '../workbook-defaults.json';
import type { SerializationOptions } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function workbookJSONBase(this: Workbook, options: SerializationOptions): JsonRecord {
  const state = workbookState(this);
  /* Trial (TASK 75 sweep): serialization always reflects the latest computed values —
   * pending recalc work (dirty/queued cells) is drained first. Cheap when idle. */
  for (const sheet of this.sheets) {
    if (sheet.calcQueue.size || sheet.hasPendingChanges()) sheet.flushCalc();
  }
  for (const key of [
    'saveAsView',
    'rowHeadersAsFrozenColumns',
    'columnHeadersAsFrozenRows',
    'includeAutoMergedCells',
    'saveR1C1Formula',
    'saveExternalSourcePivotCache',
  ])
    if (options[key]) notImplemented(`Workbook.toJSON(${key})`);
  state.assertAlive();
  const result: JsonRecord = {
    ...clone(state.extraJSON),
    version: '19.2.5',
    name: this.name,
    docProps: this.docProps._toJSON(),
    sheetCount: this.sheets.filter(sheet => !(sheet instanceof TableSheet)).length,
  };
  Object.assign(result, optionDifferences(this.options, workbookDefaults));
  /* TASK 75: the trial serialises the whole focusCell record (including its default
   * colour) once focus-cell mode is set; the generic defaults-diff would drop the
   * colour. The record itself only exists after the Focus Cell command ran. */
  const focusCell = (this.options as JsonRecord).focusCell as JsonRecord | undefined;
  if (focusCell && typeof focusCell === 'object' && !Array.isArray(focusCell)) {
    const merged: JsonRecord = { ...((workbookDefaults as JsonRecord).focusCell as JsonRecord | undefined), ...clone(focusCell) };
    if (merged.enabled !== false) result.focusCell = merged;
  }
  result.customList = clone(this.options.customList);
  result.defaultSheetTabStyles = clone(this.options.defaultSheetTabStyles);
  result.builtInFileIcons = clone(this.options.builtInFileIcons);
  const customTableStyles = this.customTableThemes._toJSON();
  if (customTableStyles) result.tableStyles = customTableStyles;
  if (state.start) result.startSheetIndex = state.start;
  if (state.active) result.activeSheetIndex = state.active;
  // TASK 138 (`n-ctrl-page-down`, Windows): the sheet that is ACTIVE when the workbook
  // serializes carries its area `defaultDataNode` records even if no activation ever ran
  // (the constructor-active sheet of the `official-blank` capture) — the trial's first sheet
  // has them, its never-opened added sheet has none.
  {
    const activeSheet = this.sheets[state.active];
    if (activeSheet) activeSheet._defaultNodeRealized = true;
  }
  return result;
}
