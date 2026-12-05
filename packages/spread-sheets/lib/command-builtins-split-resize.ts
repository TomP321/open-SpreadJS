import { commandConstants } from './command-constants.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const splitResizeCommands: Record<string, SweepCommand> = {
  splitResizeColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const size = num(options.size);
      // Axis descriptors arrive through the open command options; preserve the existing array/coordinate guards.
      const columns = Array.isArray(options.columns)
        ? (options.columns as { col?: number }[])
        : [];
      if (!sheet || size === undefined || !columns.length) return undefined; // trial: null without the option set
      return (
        commandConstants.resizeColumn.execute?.(context, options, isUndo) ??
        true
      );
    },
  },
  splitResizeRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const size = num(options.size);
      // Axis descriptors arrive through the open command options; preserve the existing array/coordinate guards.
      const rows = Array.isArray(options.rows)
        ? (options.rows as { row?: number }[])
        : [];
      if (!sheet || size === undefined || !rows.length) return undefined; // trial: null without the option set
      return (
        commandConstants.resizeRow.execute?.(context, options, isUndo) ?? true
      );
    },
  },
};
