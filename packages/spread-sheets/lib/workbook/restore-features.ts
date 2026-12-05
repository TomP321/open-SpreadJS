import { TableSheet } from '../tablesheet/index.ts';
import {
  list,
  object,
  styleFromJSON,
  type JsonRecord,
} from '../serialization.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function restoreWorkbookFeatures(
  this: Workbook,
  json: JsonRecord,
  options: JsonRecord,
  hasSheetEntries: boolean,
): void {
  const state = workbookState(this);
  // TASK 81 (probe t77-sheetnames.json + 2026-11-21 re-probe): the trial re-establishes the
  // per-workbook sheet-name counter on fromJSON — it restarts at the number of loaded sheets
  // (baseline 1), and name generation then skips numbers already taken, so loading a
  // `[Data]` workbook names the next sheet `Sheet2` while the live monotonic rule (names
  // continue after deletions) stays untouched.
  state._rebaseSheetNameCounter();
  if (!hasSheetEntries && Number(json.sheetCount ?? 0) > 0)
    this.setSheetCount(Number(json.sheetCount));
  state.active = Number(json.activeSheetIndex ?? 0);
  state.start = Number(json.startSheetIndex ?? 0);
  state._syncSheetSelection();
  if (!options.ignoreStyle)
    for (const raw of list(json.namedStyles)) {
      const style = styleFromJSON(raw);
      if (typeof style !== 'string') this.addNamedStyle(style);
    }
  for (const raw of list(json.names)) {
    const n = object(raw);
    this.addCustomName(
      String(n.name),
      String(n.formula),
      Number(n.row ?? 0),
      Number(n.col ?? 0),
      n.comment as string | undefined, // Preserve the stored comment without string coercion.
      Boolean(n.isReadOnly),
    );
  }
  for (const [name, template] of Object.entries(
    object(json.namedCellTemplates),
  )) {
    this.namedCellTemplates.add(name, object(template));
  }
  for (const sheet of this.sheets) {
    if (!(sheet instanceof TableSheet)) continue;
    const settings = object(object(json.sheetTabs)[sheet.name()]);
    const templates = object(object(settings.addition).namedCellTemplates);
    for (const [field, name] of Object.entries(templates)) {
      if (typeof name === 'string') sheet.applyNamedCellTemplate(name, [field]);
    }
  }
  state._restorePivotTables(json);
  this._pendingPivotSlicerCaches = undefined;
  this.scenarioManager._fromJSON(json.scenarios, json.scenarioAdditionalInfo);
}
