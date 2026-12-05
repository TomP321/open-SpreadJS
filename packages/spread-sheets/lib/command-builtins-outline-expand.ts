import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { outlineExpand } from './command-outline-model.ts';

export const outlineExpandCommands: Record<string, SweepCommand> = {
  expandColumnOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      const index = num(options.index),
        level = num(options.level);
      if (index === undefined && level === undefined) return false;
      return outlineExpand(sheet.columnOutlines, index, level, isUndo, options);
    },
  },
  expandColumnOutlineForLevel: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const level = num(options.level);
      if (!sheet || level === undefined) return false;
      return outlineExpand(
        sheet.columnOutlines,
        undefined,
        level,
        isUndo,
        options,
      );
    },
  },
  expandRowOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      const index = num(options.index),
        level = num(options.level);
      if (index === undefined && level === undefined) return false;
      return outlineExpand(sheet.rowOutlines, index, level, isUndo, options);
    },
  },
  expandRowOutlineForLevel: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const level = num(options.level);
      if (!sheet || level === undefined) return false;
      return outlineExpand(
        sheet.rowOutlines,
        undefined,
        level,
        isUndo,
        options,
      );
    },
  },
};
