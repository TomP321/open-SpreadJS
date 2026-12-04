import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { outlineLevels, outlineRestoreLevels } from './command-outline-model.ts';

export const outlineAddCommands: Record<string, SweepCommand> = {
  outlineColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false;
      if (isUndo) return outlineRestoreLevels(sheet.columnOutlines, options);
      options._levels = outlineLevels(sheet.columnOutlines, index, count);
      sheet.columnOutlines.group(index, count);
      return true;
    },
  },
  outlineRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false;
      if (isUndo) return outlineRestoreLevels(sheet.rowOutlines, options);
      options._levels = outlineLevels(sheet.rowOutlines, index, count);
      sheet.rowOutlines.group(index, count);
      return true; // trial: true with { index, count } (probe `cmd:outline-forms2`)
    },
  },
};
