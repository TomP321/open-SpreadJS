import type { ButtonRect } from './features/cell-extras.ts';
import { hitButton } from './features/cell-extras.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCellButtonMethods = {
  /** True while the in-cell editor is open on a cell. */
  editingAt(row: number, col: number): boolean {
    return (
      !!this.editing && this.editing.row === row && this.editing.col === col
    );
  },
  /** Cell button (style.cellButtons) covering the host point, if any. */
  cellButtonAt(
    row: number,
    col: number,
    x: number,
    y: number,
  ): ButtonRect | undefined {
    return hitButton(this.view.cellButtons(row, col), x, y);
  },
  /** Run a pressed cell button's command: callback or command name, plus the ButtonClicked event. */
  activateCellButton(row: number, col: number, index: number): void {
    const s = this.view.sheet;
    if (!s) return;
    const style = s.getActualStyle(row, col);
    const list: unknown[] = Array.isArray(style.cellButtons)
      ? style.cellButtons
      : [];
    // Button options can be legacy plain objects; preserve their open payload.
    const option = (list[index] ?? {}) as Record<string, unknown>;
    if (option.enabled === false) return;
    s._emit(Events.ButtonClicked, {
      sheet: s,
      sheetName: s.name(),
      row,
      col,
      sheetArea: 3,
      index,
      command: option.command,
    });
    const command = option.command;
    if (typeof command === 'function') {
      command(s, row, col, option);
      return;
    }
    if (typeof command !== 'string' || !command || command === 'none') return;
    const cm = this.view.workbook.commandManager();
    if (Object.prototype.hasOwnProperty.call(cm, command))
      this.view.workbook
        .commandManager()
        .execute({ cmd: command, sheetName: s.name(), row, col });
  },
} satisfies ThisType<InteractionState>;
export interface InteractionCellButtonApi {
  /** True while the in-cell editor is open on a cell. */
  editingAt(row: number, col: number): boolean;
}
