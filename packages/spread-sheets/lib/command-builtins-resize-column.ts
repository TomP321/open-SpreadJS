import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { saveAxisSizes, restoreAxisSizes } from './command-axis-sizes.ts';

export const resizeColumnCommands: Record<string, SweepCommand> = {
  resizeColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const size = num(options.size);
      // Axis descriptors arrive through the open command options; preserve the existing array/coordinate guards.
      const columns = Array.isArray(options.columns)
        ? (options.columns as { firstCol?: number; lastCol?: number }[])
        : [];
      if (!sheet || size === undefined || size < 0 || !columns.length)
        return false;
      // TASK 139 (battery `g2.resizeRow_rowForm`: the trial ignores a `{col}`/`{row}` entry
      // and returns false — the documented span form `{firstCol, lastCol}` is required).
      const entries: number[] = [];
      for (const entry of columns) {
        const first = num(entry?.firstCol);
        if (first === undefined) continue;
        const last = num(entry?.lastCol) ?? first;
        for (let col = first; col <= last; col++) entries.push(col);
      }
      if (!entries.length) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        if (options._sizes)
          restoreAxisSizes(
            sheet,
            options._sizes as [number, number | undefined][],
            'col',
          );
        return true;
      }
      options._sizes = saveAxisSizes(sheet, entries, 'col');
      for (const col of entries) sheet.setColumnWidth(col, size);
      return true;
    },
  },
};
