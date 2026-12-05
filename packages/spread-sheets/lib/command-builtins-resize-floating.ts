import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { floatingUndoSelection } from './command-floating-model.ts';

export const resizeFloatingCommands: Record<string, SweepCommand> = {
  resizeFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        for (const [name, w, h, x, y] of (options._sizes as [
          string,
          number,
          number,
          number,
          number,
        ][]) || []) {
          const item = sheet.floatingObjects.get(name);
          if (item) {
            item.x(x);
            item.y(y);
            item.width(w);
            item.height(h);
          }
        }
        floatingUndoSelection(sheet);
        return true;
      }
      // Floating-object names arrive in the open command options, preserving the existing selection fallback.
      const names = options.floatingObjects as string[] | undefined;
      if (!Array.isArray(names) || !names.length) return false;
      // TASK 139 (battery `g3.shape_resize_cmd` + trial probe): the documented option shape is
      // `{offsetX, offsetY, offsetWidth, offsetHeight}` (DELTA resize). The trial guards the move
      // offsets but applies the size offsets unguarded — a resize dispatched without
      // offsetWidth/offsetHeight leaves the object with NaN width/height and clamps its end
      // anchors to the last cell of the layout (probe: `endRow 199/endRowOffset 20`,
      // `endColumn 19/endColumnOffset 62` on a default 200x20 sheet).
      const offsetX = num(options.offsetX),
        offsetY = num(options.offsetY);
      const offsetWidth = num(options.offsetWidth),
        offsetHeight = num(options.offsetHeight);
      const sizes: [string, number, number, number, number][] = [];
      for (const name of names) {
        const item = sheet.floatingObjects.get(name);
        if (!item) continue;
        sizes.push([
          name,
          Number(item.width()),
          Number(item.height()),
          Number(item.x()),
          Number(item.y()),
        ]);
        if (offsetX !== undefined) item.x(Number(item.x()) + offsetX);
        if (offsetY !== undefined) item.y(Number(item.y()) + offsetY);
        item.width(Number(item.width()) + (offsetWidth ?? Number.NaN));
        item.height(Number(item.height()) + (offsetHeight ?? Number.NaN));
      }
      if (!sizes.length) return false;
      options._sizes = sizes;
      return true;
    },
  },
};
