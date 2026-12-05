import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';
import { num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const copyCommands: Record<string, SweepCommand> = {
  copy: {
    canUndo: false,
    execute(_context, _options) {
      // TASK 136 (battery key ui-command-copy-paste, `.probe/t136/batt3-official.json`): the trial's
      // `copy` command is inert on a plain workbook — no events, no clipboard state, no OS write.
      // The keyboard chord and the Designer context menu run the clipboard through the view's
      // internal path (`_clipboardCopy`), not through this command.
      return undefined; // trial: null (the model state is unchanged by `copy` alone)
    },
  },
  copySheet: {
    canUndo: false,
    execute(context, options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook;
      const source = wb.getSheetFromName(String(options.sheetName));
      const targetIndex = num(options.targetIndex),
        newName = options.newName;
      if (
        !source ||
        targetIndex === undefined ||
        typeof newName !== 'string' ||
        !newName ||
        wb.getSheetFromName(newName)
      )
        return false;
      // Use the actual sheet subclass constructor; Function does not express its construct signature.
      const duplicate = new (
        source.constructor as unknown as new (name: string) => Worksheet
      )(newName);
      duplicate.fromJSON(source.toJSON());
      duplicate.name(newName); // `fromJSON` restores the source sheet name; rename before attaching
      const index = Math.max(0, Math.min(wb.getSheetCount(), targetIndex));
      wb.addSheet(index, duplicate);
      // TASK 139 (battery `g2.copySheet_cmd`, official `activeSheetIndex 1` + `Sheet1.isSelected
      // false`): the trial makes the copy the active sheet; the source's selection flag drops.
      wb.setActiveSheetIndex(index);
      return true;
    },
  },
  cut: {
    canUndo: false,
    execute(_context, _options) {
      // TASK 136 (battery key ui-command-copy-paste): inert in the trial, same as `copy`.
      return undefined; // trial: null
    },
  },
};
