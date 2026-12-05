import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { saveAxisSizes, restoreAxisSizes } from './command-axis-sizes.ts';

export const resizeRowCommands: Record<string, SweepCommand> = {
  resizeRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const size = num(options.size);
      // Axis descriptors arrive through the open command options; preserve the existing array/coordinate guards.
      const rows = Array.isArray(options.rows)
        ? (options.rows as { firstRow?: number; lastRow?: number }[])
        : [];
      if (!sheet || size === undefined || size < 0 || !rows.length)
        return false;
      const entries: number[] = [];
      for (const entry of rows) {
        const first = num(entry?.firstRow);
        if (first === undefined) continue;
        const last = num(entry?.lastRow) ?? first;
        for (let row = first; row <= last; row++) entries.push(row);
      }
      if (!entries.length) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        if (options._sizes)
          restoreAxisSizes(
            sheet,
            options._sizes as [number, number | undefined][],
            'row',
          );
        return true;
      }
      options._sizes = saveAxisSizes(sheet, entries, 'row');
      for (const row of entries) sheet.setRowHeight(row, size);
      return true;
    },
  },
};
