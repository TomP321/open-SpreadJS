import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import {
  uniqueFloatingName,
  readdFloating,
  floatingUndoSelection,
} from './command-floating-model.ts';

export const floatingDeleteCopyCommands: Record<string, SweepCommand> = {
  deleteFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        for (const data of (options._removed as Record<string, unknown>[]) ||
          [])
          readdFloating(sheet, data);
        floatingUndoSelection(sheet);
        return true;
      }
      const selected = sheet.floatingObjects
        .all()
        .filter((item) => item.isSelected());
      if (!selected.length) return false; // trial: false when nothing is selected
      options._removed = selected.map((item) => item.toJSON());
      for (const item of selected)
        sheet.floatingObjects.remove(String(item.name()));
      return true;
    },
  },
  dragCopyFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      const offsetX = num(options.offsetX),
        offsetY = num(options.offsetY);
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        for (const name of (options._added as string[]) || [])
          sheet.floatingObjects.remove(name);
        // TASK 139 (battery `g3.shape_dragCopy_named` official u1 `floatingObjects.0.isSelected =
        // true (added)`): the trial puts the source back into its selected state when the copy is undone.
        // Replay reads the saved command-specific state from the open options record.
        for (const name of (options._deselected as string[]) || [])
          sheet.floatingObjects.get(name)?.isSelected(true);
        floatingUndoSelection(sheet);
        return true;
      }
      if (offsetX === undefined || offsetY === undefined) return false; // trial: false without the option set
      // TASK 139 (battery `g3.shape_dragCopy_cmd`: the trial returns false when the command is
      // dispatched without the `floatingObjects` names, even with a selected shape; with names —
      // `g3.shape_dragCopy_named` — it copies them).
      const requested = Array.isArray(options.floatingObjects)
        ? options.floatingObjects.map(String)
        : [];
      if (!requested.length) return false;
      const selected = requested
        .map((name) => sheet.floatingObjects.get(name))
        .filter((item) => item !== undefined && item !== null);
      if (!selected.length) return false;
      const names: string[] = [];
      const deselected: string[] = [];
      for (const item of selected) {
        const data = item.toJSON();
        data.name = uniqueFloatingName(sheet, String(item.name()));
        data.x = Number(data.x) + offsetX;
        data.y = Number(data.y) + offsetY;
        // TASK 139 (battery `g3.shape_dragCopy_named`, official copy `startColumnOffset 8`): the
        // trial re-anchors the copy against the layout at its NEW position — drop the source's
        // anchor record so the add captures fresh anchors from x/y/width/height.
        for (const key of [
          'startRow',
          'startColumn',
          'endRow',
          'endColumn',
          'startRowOffset',
          'startColumnOffset',
          'endRowOffset',
          'endColumnOffset',
        ])
          delete data[key];
        const copy = readdFloating(sheet, data);
        if (copy) names.push(String(copy.name()));
        // TASK 139 (battery `g3.shape_dragCopy_named`, official `floatingObjects.0.isSelected`
        // gone after the copy): the trial deselects the source when the drag copy lands.
        item.isSelected(false);
        deselected.push(String(item.name()));
      }
      options._added = names;
      options._deselected = deselected;
      return names.length > 0;
    },
  },
};
