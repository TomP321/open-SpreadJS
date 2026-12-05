import type { DesignerApi as Designer } from '../designer-api.ts';
import type { CommandState, ICommand } from '../types.ts';
import { internals } from '../core-internals.ts';
import {
  activeSheet,
  commandEnabled,
  currentStyle,
  topCell,
} from '../commands/actions.ts';
import { pivotCommandState } from '../pivot-designer.ts';
import { contextualCommandState } from '../contextual-actions.ts';
import { applyBuiltinCommandState } from './builtin-state.ts';

export function computeCommandState(
  d: Designer,
  commandName: string,
): CommandState {
  // getCommand has one union return type for named lookup and whole-registry access.
  const command = d.getCommand(commandName) as ICommand | undefined;
  const state: CommandState = {
    enabled: commandEnabled(d, commandName),
    visible: true,
  };
  // PivotTable commands keep their state with the pivot module (TASK 47).
  const pivotState = pivotCommandState(d, commandName);
  if (pivotState) Object.assign(state, pivotState);
  // Table/Chart/Sparkline contextual controls read their state from the model (TASK 74).
  const contextualState = contextualCommandState(d, commandName);
  if (contextualState) Object.assign(state, contextualState);
  if (
    command?.getState &&
    // The registry attaches this internal marker to generated getState callbacks.
    !(command.getState as { _sheetsmithDefault?: boolean })._sheetsmithDefault
  ) {
    // TASK 135: the default `getState` the Designer attaches mirrors `getCommandState`
    // (official registry shape); it must not recurse into itself. User-provided
    // getState hooks always run.
    try {
      const custom = command.getState(d) ?? {};
      Object.assign(state, custom);
    } catch {
      /* user state should not break the ribbon */
    }
  }
  const sheet = activeSheet(d);
  const style = currentStyle(d);
  // A general/empty format serialises as an object formatter with no pattern (the ribbon's
  // "General" write leaves `formatter: {}`), which `String()` would render as
  // "[object Object]" and wrongly un-check the General gallery item. Read the pattern back.
  const rawFormat = style.formatter;
  // The style record is unknown; formatter objects expose an optional pattern getter.
  const format =
    rawFormat && typeof rawFormat === 'object'
      ? String(
          (rawFormat as { formatString?: () => string }).formatString?.() ?? '',
        ).trim() || 'General'
      : String(rawFormat ?? 'General');
  const span = internals(sheet).getSpan(topCell(sheet).row, topCell(sheet).col);
  const hasBackground = !!sheet.backgroundImage();
  applyBuiltinCommandState(
    commandName,
    state,
    d,
    sheet,
    style,
    format,
    span,
    hasBackground,
  );
  if (['DeleteThreadedComment'].includes(commandName)) {
    const cell = topCell(sheet);
    state.enabled = !!sheet.threadedComments.get(cell.row, cell.col);
  }
  if (['PreviousThreadedComment', 'NextThreadedComment'].includes(commandName))
    state.enabled = sheet.threadedComments.size() > 0;
  if (state.text === undefined) {
    const text = command?.text;
    if (text) state.text = text;
  }
  return state;
}
