import type { CommandOptions } from './commands.ts';
import type { CellData } from './sheet-common.ts';
import { captureRect, diffSnapshots, restoreCell } from './transactions.ts';
import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';
import type { UndoArea } from './command-snapshot.ts';

/**
 * Commands whose trial `canUndo` is `false` but which the trial still records
 * into its undo manager (probe `cmd:clear-undo`: `execute({cmd:'undo'})`
 * restores a value cleared by the `clear` command): record an explicit
 * cell-state entry so a single undo reverts the change.
 */
export function recordManualUndo(
  workbook: Workbook,
  options: CommandOptions,
  apply: () => boolean,
): boolean {
  const names = Array.isArray(options.sheetName)
    ? options.sheetName
    : [options.sheetName];
  const states: { sheet: Worksheet; before: Map<string, CellData> }[] = [];
  for (const raw of names) {
    const sheet =
      typeof raw === 'string' ? workbook.getSheetFromName(raw) : undefined;
    if (sheet)
      states.push({
        sheet,
        before: captureRect(
          sheet,
          0,
          0,
          sheet.getRowCount(),
          sheet.getColumnCount(),
        ),
      });
  }
  const applied = apply();
  const changes: UndoArea[] = [];
  for (const { sheet, before } of states) {
    const after = captureRect(
      sheet,
      0,
      0,
      sheet.getRowCount(),
      sheet.getColumnCount(),
    );
    const diff = diffSnapshots(before, after);
    if (diff.length) changes.push({ sheetName: sheet.name(), changes: diff });
  }
  if (changes.length) {
    const manager = workbook.undoManager();
    const entry = {
      options: { ...options },
      undo(): boolean {
        for (const area of changes) {
          const target = workbook.getSheetFromName(area.sheetName);
          if (!target) continue;
          for (const change of area.changes) restoreCell(target, change, true);
        }
        return true;
      },
      redo(): boolean {
        for (const area of changes) {
          const target = workbook.getSheetFromName(area.sheetName);
          if (!target) continue;
          for (const change of area.changes) restoreCell(target, change, false);
        }
        return true;
      },
    };
    if (manager.recording) manager.add(entry);
  }
  return applied;
}
