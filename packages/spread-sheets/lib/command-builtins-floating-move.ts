import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { floatingUndoSelection } from './command-floating-model.ts';

export const floatingMoveCommands: Record<string, SweepCommand> = {
  moveFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const names = options.floatingObjects as string[] | undefined;
      const offsetX = num(options.offsetX), offsetY = num(options.offsetY);
      if (isUndo) {
        for (const [name, x, y] of (options._positions as [string, number, number][]) || []) {
          const item = sheet.floatingObjects.get(name);
          if (item) { item.x(x); item.y(y); }
        }
        // TASK 139 (battery `g3.shape_move_cmd`, official u1 `sel: 0` + selections missing in
        // `u1.vb`): the trial clears the cell selection on undo and restores it on redo.
        floatingUndoSelection(sheet);
        return true;
      }
      if (!Array.isArray(names) || !names.length || offsetX === undefined || offsetY === undefined) return false;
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
