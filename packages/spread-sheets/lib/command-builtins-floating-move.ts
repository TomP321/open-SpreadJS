import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { floatingUndoSelection } from './command-floating-model.ts';

export const floatingMoveCommands: Record<string, SweepCommand> = {
  moveFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      // Floating-object names arrive in the open command options, preserving the existing selection fallback.
      const names = options.floatingObjects as string[] | undefined;
      const offsetX = num(options.offsetX),
        offsetY = num(options.offsetY);
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        for (const [name, x, y] of (options._positions as [
          string,
          number,
          number,
        ][]) || []) {
          const item = sheet.floatingObjects.get(name);
          if (item) {
            item.x(x);
            item.y(y);
          }
        }
        // TASK 139 (battery `g3.shape_move_cmd`, official u1 `sel: 0` + selections missing in
        // `u1.vb`): the trial clears the cell selection on undo and restores it on redo.
        floatingUndoSelection(sheet);
        return true;
      }
      if (
        !Array.isArray(names) ||
        !names.length ||
        offsetX === undefined ||
        offsetY === undefined
      )
        return false;
      const positions: [string, number, number][] = [];
      let moved = false;
      for (const name of names) {
        const item = sheet.floatingObjects.get(name);
        if (!item) continue;
        positions.push([name, Number(item.x()), Number(item.y())]);
        item.x(Number(item.x()) + offsetX);
        item.y(Number(item.y()) + offsetY);
        moved = true;
      }
      if (!moved) return false;
      options._positions = positions;
      return true;
    },
  },
};
