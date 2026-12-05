import type { Workbook } from './workbook.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { step, page, edge } from './command-navigation-model.ts';

export const navigationCommands: Record<string, SweepCommand> = {
  navigationBottom: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'bottom', false),
  },
  navigationDown: {
    canUndo: false,
    execute: (c, o) => step(c, o, 1, 0, false),
  },
  navigationEnd: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'end', false),
  },
  navigationEnd2: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'edge-right', false),
  },
  navigationFirst: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'first', false),
  },
  navigationHome: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'home', false),
  },
  navigationHome2: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'edge-up', false),
  },
  navigationLast: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'last', false),
  },
  navigationLeft: {
    canUndo: false,
    execute: (c, o) => step(c, o, 0, -1, false),
  },
  navigationNextSheet: {
    canUndo: false,
    execute(context, _options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook;
      const index = wb.getActiveSheetIndex();
      if (index >= wb.getSheetCount() - 1) return undefined; // trial: null when there is no next sheet
      wb.setActiveSheetIndex(index + 1);
      return undefined;
    },
  },
  navigationPageDown: {
    canUndo: false,
    execute: (c, o) => page(c, o, 1, false),
  },
  navigationPageUp: {
    canUndo: false,
    execute: (c, o) => page(c, o, -1, false),
  },
  navigationPreviousSheet: {
    canUndo: false,
    execute(context, _options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook;
      const index = wb.getActiveSheetIndex();
      if (index <= 0) return undefined; // trial: null when there is no previous sheet
      wb.setActiveSheetIndex(index - 1);
      return undefined;
    },
  },
  navigationRight: {
    canUndo: false,
    execute: (c, o) => step(c, o, 0, 1, false),
  },
  navigationTop: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'top', false),
  },
  navigationUp: { canUndo: false, execute: (c, o) => step(c, o, -1, 0, false) },
};
