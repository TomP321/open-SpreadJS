import type { Worksheet } from './worksheet.ts';
import { Range } from './primitives.ts';
import { Events } from './events.ts';
import { registerNavigationKeys } from './interaction-register-navigation-keys.ts';
import { registerFormatKeys } from './interaction-register-format-keys.ts';
import { registerEdgeKeys } from './interaction-register-edge-keys.ts';
import { registerMutationKeys } from './interaction-register-mutation-keys.ts';
import { registerEndpointKeys } from './interaction-register-endpoint-keys.ts';
import { registerSelectionKeys } from './interaction-register-selection-keys.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionRegisterCommandsMethods = {
  registerCommands(): void {
    const cm = this.view.workbook.commandManager();
    // TASK 138 (battery `n-ctrl-right-run`/`n-ctrl-home`/`n-ctrl-end`/`s-ctrl-shift-*`, Windows):
    // the Ctrl-modified jumps (Ctrl+arrow, Ctrl+Home/End) are COMMANDS on the trial: the selection
    // moves with NO public event except a single `ActiveCellChanged(new)` — no LeaveCell/EnterCell,
    // no Selection pair. Plain arrows and Home/End (without Ctrl) keep the full keyboard sequence.
    const commandJump = (s: Worksheet, r: number, c: number): void => {
      // TASK 138 (battery `n-ctrl-end-again`, Windows): a Ctrl-jump that lands where the single-cell
      // selection already is fires NOTHING on the trial (Ctrl+End on the used-range end again).
      const sel = s.getSelections().at(-1);
      if (
        s.getActiveRowIndex() === r &&
        s.getActiveColumnIndex() === c &&
        sel &&
        sel.row === r &&
        sel.col === c &&
        sel.rowCount === 1 &&
        sel.colCount === 1
      )
        return;
      s._setUserSelections([new Range(r, c, 1, 1)], r, c, { silent: true });
      s._emit(Events.ActiveCellChanged, { sheet: s, row: r, col: c });
      this.anchor = { row: r, col: c };
      this.view.showCell(r, c);
    };
    // An extension that moves the selection's top-left makes the trial announce
    // `ActiveCellChanged(new top-left)` then `ActiveCellChanged(active)` — still no Selection pair;
    // an extension that keeps the top-left (Ctrl+Shift+Right/Down/End) fires nothing at all.
    const commandExtend = (s: Worksheet, range: Range): void => {
      const sels = s.getSelections();
      const prev = sels.at(-1);
      const prevTl = prev
        ? [Math.max(0, prev.row), Math.max(0, prev.col)]
        : null;
      const tl = [Math.max(0, range.row), Math.max(0, range.col)];
      s._setUserSelections(
        [...sels.slice(0, -1), range],
        s.getActiveRowIndex(),
        s.getActiveColumnIndex(),
        { silent: true },
      );
      if (prevTl && (prevTl[0] !== tl[0] || prevTl[1] !== tl[1])) {
        s._emit(Events.ActiveCellChanged, { sheet: s, row: tl[0], col: tl[1] });
        s._emit(Events.ActiveCellChanged, {
          sheet: s,
          row: s.getActiveRowIndex(),
          col: s.getActiveColumnIndex(),
        });
      }
    };
    registerNavigationKeys.call(this, cm);
    registerFormatKeys.call(this, cm);
    registerEdgeKeys.call(this, cm, commandJump, commandExtend);
    registerMutationKeys.call(this, cm);
    registerEndpointKeys.call(this, cm, commandJump);
    registerSelectionKeys.call(this, cm);
  },
} satisfies ThisType<InteractionState>;
