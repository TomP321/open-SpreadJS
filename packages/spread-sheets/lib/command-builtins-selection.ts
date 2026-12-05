import type { Workbook } from './workbook.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { step, page, edge, focusControl } from './command-navigation-model.ts';

export const selectionCommands: Record<string, SweepCommand> = {
  selectionBottom: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'bottom', true),
  },
  selectionDown: { canUndo: false, execute: (c, o) => step(c, o, 1, 0, true) },
  selectionEnd: { canUndo: false, execute: (c, o) => edge(c, o, 'end', true) },
  selectionFirst: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'first', true),
  },
  selectionHome: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'home', true),
  },
  selectionLast: {
    canUndo: false,
    execute: (c, o) => edge(c, o, 'last', true),
  },
  selectionLeft: { canUndo: false, execute: (c, o) => step(c, o, 0, -1, true) },
  selectionPageDown: { canUndo: false, execute: (c, o) => page(c, o, 1, true) },
  selectionPageUp: { canUndo: false, execute: (c, o) => page(c, o, -1, true) },
  selectionRight: { canUndo: false, execute: (c, o) => step(c, o, 0, 1, true) },
  selectionTop: { canUndo: false, execute: (c, o) => edge(c, o, 'top', true) },
  selectionUp: { canUndo: false, execute: (c, o) => step(c, o, -1, 0, true) },
  selectNextControl: {
    canUndo: false,
    execute(context, options) {
      // Trial probes: `cmd:isolated` (interactive, control chain present) ->
      // `{ ignoreCancelDefault: true }`; `wb:nextcontrol-cmd` (a
      // `Workbook.nextControl` element was focused) -> `{ ignoreCancelDefault:
      // false }`; `wb:ctrl-plain` (no control anywhere) -> `{
      // ignoreCancelDefault: true }`.
      // Built-ins receive the owning workbook via the public unknown command context.
      return {
        ignoreCancelDefault: !focusControl(context as Workbook, options, 1),
      };
    },
  },
  selectPreviousControl: {
    canUndo: false,
    execute(context, options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      return {
        ignoreCancelDefault: !focusControl(context as Workbook, options, -1),
      };
    },
  },
};
