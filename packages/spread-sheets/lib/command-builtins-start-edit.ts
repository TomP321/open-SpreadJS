import type { Workbook } from './workbook.ts';
import { sheetAt } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const startEditCommands: Record<string, SweepCommand> = {
  startEdit: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const view = sheet._view() as { interaction?: { startEdit: (selectAll?: boolean) => void } } | undefined;
      if (view?.interaction) view.interaction.startEdit();
      else sheet.setSelection(sheet.getActiveRowIndex(), sheet.getActiveColumnIndex(), 1, 1);
      return true; // trial: true even with no UI edit
    },
  },
};
