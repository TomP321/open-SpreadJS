import type { Workbook } from './workbook.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const renameSheetCommands: Record<string, SweepCommand> = {
  renameSheet: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook;
      const previous = options._renamed as [string, string] | undefined;
      if (isUndo && previous) { wb.getSheetFromName(previous[1])?.name(previous[0]); return true; }
      const sheet = wb.getSheetFromName(String(options.sheetName));
      const name = options.name;
      if (!sheet || typeof name !== 'string' || !name || wb.getSheetFromName(name) !== undefined) return false;
      options._renamed = [sheet.name(), name];
      sheet.name(name);
      return true; // trial: true with { sheetName, name } (probe `cmd:rename-forms`)
    },
  },
};
