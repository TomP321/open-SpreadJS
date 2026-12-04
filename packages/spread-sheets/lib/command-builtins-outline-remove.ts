import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { outlineRemove } from './command-outline-model.ts';

export const outlineRemoveCommands: Record<string, SweepCommand> = {
  removeColumnOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false;
      return outlineRemove(sheet.columnOutlines, index, count, isUndo, options);
    },
  },
  removeRowOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false; // trial: false without `count`
      return outlineRemove(sheet.rowOutlines, index, count, isUndo, options);
    },
  },
};
