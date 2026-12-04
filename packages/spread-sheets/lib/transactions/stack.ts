import type { CommandOptions } from '../commands.ts';
import type { CellData } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';
import type { Worksheet } from '../worksheet.ts';
import { snapshotCells } from './capture.ts';
import { diffSnapshots, type CellChange } from './diff.ts';
import { restoreCell } from './restore.ts';

interface TxnFrame {
  options: CommandOptions;
  snapshots: Map<string, Map<string, CellData>>;
}

const openTransactions = new WeakMap<Workbook, TxnFrame[]>();

function frames(workbook: Workbook): TxnFrame[] {
  let list = openTransactions.get(workbook);
  if (!list) openTransactions.set(workbook, (list = []));
  return list;
}

function transactionSheets(workbook: Workbook, options: CommandOptions): Worksheet[] {
  const value = options.sheetName;
  if (value === undefined || value === null) return [];
  const names = Array.isArray(value) ? value : [value];
  const out: Worksheet[] = [];
  for (const name of names) {
    const sheet = workbook.getSheetFromName(String(name));
    if (sheet && !out.includes(sheet)) out.push(sheet);
  }
  return out;
}

/**
 * Begins recording cell changes for a custom command by capturing sparse
 * viewport cell records for the existing sheets named in options.sheetName.
 * @remarks Partial: does not capture structural changes or sheet renames.
 * @param context Workbook whose sheets are captured.
 * @param options Command options; sheetName may name one sheet or an array of sheets.
 */
export function startTransaction(context: Workbook, options: CommandOptions): void {
  const stack = frames(context);
  const snapshots = new Map<string, Map<string, CellData>>();
  for (const sheet of transactionSheets(context, options)) snapshots.set(sheet.name(), snapshotCells(sheet));
  stack.push({ options, snapshots });
}

/**
 * Closes the most recently opened transaction. Only the outermost frame
 * records a diff, on the same options object supplied to startTransaction.
 */
export function endTransaction(context: Workbook, _options: CommandOptions): void {
  const stack = openTransactions.get(context);
  if (!stack || !stack.length) return;
  const frame = stack.pop()!;
  // Nested transactions record into the outermost frame only (trial).
  if (stack.length) return;
  for (const [name, before] of frame.snapshots) {
    const sheet = context.getSheetFromName(name);
    if (!sheet) continue;
    const changes = diffSnapshots(before, snapshotCells(sheet));
    frame.options[`changes${name}`] = changes;
  }
}

/**
 * Restores the previous cell records captured on the command options, including
 * formula and style state, and queues recalculation and repaint. Missing sheets
 * or options without recorded changes have no effect.
 */
export function undoTransaction(context: Workbook, options: CommandOptions): void {
  for (const key of Object.keys(options)) {
    if (!key.startsWith('changes')) continue;
    const sheet = context.getSheetFromName(key.slice('changes'.length));
    if (!sheet) continue;
    // Undo options carry the cell-change records captured by endTransaction.
    const changes = options[key] as CellChange[];
    if (!Array.isArray(changes)) continue;
    for (const change of changes) restoreCell(sheet, change, true);
  }
}
