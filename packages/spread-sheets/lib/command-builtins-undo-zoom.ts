import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const undoZoomCommands: Record<string, SweepCommand> = {
  undo: {
    canUndo: false,
    execute(context) {
      // Built-ins receive the owning workbook via the public unknown command context.
      (context as Workbook).undoManager().undo();
      return true; // trial: true even with an empty history (probe `cmd:undo-redo-solo`)
    },
  },
  zoom: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const factor = num(options.zoomFactor);
      if (!sheet || factor === undefined || factor <= 0) return false;
      if (isUndo) {
        sheet.zoom(Number(options._previousZoom));
        return true;
      }
      options._previousZoom = sheet.zoom();
      sheet.zoom(factor);
      return true; // trial: true and the zoom factor is applied (probe `cmd:isolated`)
    },
  },
};
