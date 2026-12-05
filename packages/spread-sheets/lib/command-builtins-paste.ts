import type { Workbook } from './workbook.ts';
import { sheetAt } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import {
  floatingClipboard,
  uniqueFloatingName,
  readdFloating,
  floatingUndoSelection,
} from './command-floating-model.ts';

export const pasteCommands: Record<string, SweepCommand> = {
  paste: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      // Trial observation (`cmd:copy-paste-sel`, `cmd:paste` variants): `paste`
      // runs but pastes nothing on its own (the trial's clipboard state lives in
      // its UI copy flow). Our clipboard UX goes through the DOM copy/paste
      // handlers and the context-menu paste paths.
      return undefined;
    },
  },
  pasteFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        for (const name of (options._added as string[]) || [])
          sheet.floatingObjects.remove(name);
        floatingUndoSelection(sheet);
        return true;
      }
      // The sheet host type omits the workbook identity used as the clipboard key.
      const store = floatingClipboard.get(sheet.parent as Workbook);
      if (!store?.length) return false; // trial: false with an empty floating clipboard
      const names: string[] = [];
      for (const data of store) {
        const copy = readdFloating(sheet, {
          ...data,
          name: uniqueFloatingName(sheet, String(data.name)),
        });
        if (copy) names.push(String(copy.name()));
      }
      options._added = names;
      return names.length > 0;
    },
  },
};
