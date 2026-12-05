import type { CommandOptions } from './commands.ts';
import type { CellData } from './sheet-common.ts';
import {
  captureRect,
  diffSnapshots,
  restoreCell,
  CellChange,
} from './transactions.ts';
import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';

export interface UndoArea {
  sheetName: string;
  changes: CellChange[];
}

/**
 * Runs `mutate` with a recorded cell-data diff on the options object so a
 * later `execute(context, options, true)` (the CommandManager history replay)
 * restores the model state - the same transaction pattern the trial uses for
 * its undoable built-ins.
 */
export function withUndoSnapshot(
  context: Workbook,
  options: CommandOptions,
  isUndo: boolean | undefined,
  targets: Worksheet[],
  rects: [number, number, number, number][],
  mutate: () => boolean,
  onReplay?: (undo: boolean) => void,
): boolean {
  // Undo snapshots are stored in the open command options by the initial execution.
  const saved = options._undoAreas as UndoArea[] | undefined;
  if (saved) {
    for (const entry of saved) {
      const sheet = context.getSheetFromName(entry.sheetName);
      if (!sheet) continue;
      for (const change of entry.changes)
        restoreCell(sheet, change, isUndo === true);
    }
    // TASK 143 (Mac battery `m-undo-delete`, re-confirmed on `?platform=win`): the trial's clear
    // announce also runs on the history replay — the undo of a Delete/Backspace clear re-emits its
    // `RangeChanged` with the clear action after the recalculation burst.
    onReplay?.(isUndo === true);
    return true;
  }
  if (isUndo === true) return false;
  const before = new Map<string, Map<string, CellData>>();
  for (const sheet of targets) {
    let map = before.get(sheet.name());
    if (!map) before.set(sheet.name(), (map = new Map()));
    for (const [row, col, rowCount, colCount] of rects) {
      for (const [key, cell] of captureRect(
        sheet,
        row,
        col,
        rowCount,
        colCount,
      )) {
        if (!map.has(key)) map.set(key, cell);
      }
    }
  }
  const applied = mutate();
  const recorded: UndoArea[] = [];
  for (const [name, map] of before) {
    const sheet = context.getSheetFromName(name);
    if (!sheet) continue;
    const after = new Map<string, CellData>();
    for (const [row, col, rowCount, colCount] of rects) {
      for (const [key, cell] of captureRect(
        sheet,
        row,
        col,
        rowCount,
        colCount,
      ))
        after.set(key, cell);
    }
    const changes = diffSnapshots(map, after);
    if (changes.length) recorded.push({ sheetName: name, changes });
  }
  options._undoAreas = recorded;
  return applied;
}
