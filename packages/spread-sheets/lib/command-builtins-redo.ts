import type { Workbook } from './workbook.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const redoCommands: Record<string, SweepCommand> = {
  redo: {
    canUndo: false,
    execute(context) {
      // Built-ins receive the owning workbook via the public unknown command context.
      (context as Workbook).undoManager().redo();
      return true; // trial: true even with an empty history (probe `cmd:undo-redo-solo`)
    },
  },
};
