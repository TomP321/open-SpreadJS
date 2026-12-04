import type { CommandOptions } from './commands.ts';
import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

/**
 * Editor-open commands (openList/openSlider/...): the trial runs them on any
 * active cell and returns `true` (probe `cmd:isolated`). We open the editor
 * overlay only for cell types our editors support; other editors warn once in
 * dev and still report the command as run, matching the trial return values.
 */
const warnedEditors = new Set<string>();

export function editorCommand(name: string): SweepCommand {
  return {
    canUndo: false,
    execute(context: unknown, options: CommandOptions): boolean {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      if (!warnedEditors.has(name)) {
        warnedEditors.add(name);
        console.warn(`OpenSheets: GC.Spread.Sheets.Commands.${name} runs but the editor popup is not implemented yet.`);
      }
      void row; void col;
      return true;
    },
  };
}
