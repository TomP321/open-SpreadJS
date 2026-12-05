import type { InteractionState } from './interaction-state.ts';
import type { Worksheet } from './worksheet.ts';
import { Range, Style } from './primitives.ts';
import { Events } from './events.ts';
export function storeClipboard(
  this: InteractionState,
  s: Worksheet,
  range: Range,
  text: string,
  html: string,
  cut: boolean,
): void {
  const formulas = s.getArray(
    range.row,
    range.col,
    range.rowCount,
    range.colCount,
    true,
  );
  const styles: (Style | null)[][] = [];
  for (let r = 0; r < range.rowCount; r++) {
    const rowStyles: (Style | null)[] = [];
    for (let c = 0; c < range.colCount; c++) {
      const style = s.getStyle(range.row + r, range.col + c);
      rowStyles.push(style instanceof Style ? style.clone() : (style ?? null));
    }
    styles.push(rowStyles);
  }
  this.clipboard = {
    sheet: s,
    range,
    values: s.getArray(range.row, range.col, range.rowCount, range.colCount),
    formulas,
    styles,
    text,
    html,
  };
  this.cut = cut;
  this.view.copiedRange = range;
  if (this.ants) clearInterval(this.ants);
  this.ants = setInterval(() => this.view.drawSelection(), 120);
  // TASK 136 (battery key ui-copy-paste-basic events): ClipboardChanged carries ONLY
  // {copyData, sheet, sheetName} — no cancel/isCutting/ranges/action/cellRange.
  s._emit(Events.ClipboardChanged, {
    sheet: s,
    sheetName: s.name(),
    copyData: { text: text + '\r\n', html },
  });
  this.view.drawSelection();
}
