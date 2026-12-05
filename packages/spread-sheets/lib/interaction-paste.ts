import { decodeTSV } from './interaction-clipboard-text.ts';
import type { PastedCell } from './features/paste-excel.ts';
import { parseExcelHtml } from './features/paste-excel.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPasteMethods = {
  paste(event: ClipboardEvent): void {
    this.keyPastePending = false; // the native paste arrived: it carries what is really on the clipboard
    if (this.editing || this.commentUi.consumes(event.target)) return;
    if (this.selectedFloatingObjects().length) return; // TASK 116: same rule as `copy` (trial parity)
    event.preventDefault();
    // TASK 136 (battery key ui-excel-style-off): with `allowCopyPasteExcelStyle = false` the trial
    // does not read the `text/html` flavour at all — ClipboardPasting's pasteData carries no `html`.
    const useHtml = this.workbookOptions().allowCopyPasteExcelStyle !== false;
    const html = useHtml
      ? event.clipboardData?.getData('text/html')
      : undefined;
    const text = event.clipboardData?.getData('text/plain') ?? '';
    let values = decodeTSV(text);
    // TASK 112 item 3 (black-box `.probe/t112`): when the clipboard carries Excel's `text/html`, the
    // table (not the tab-separated fallback) decides the grid, the formats and the fonts.
    let cells: PastedCell[][] | undefined;
    if (html) {
      const grid = parseExcelHtml(html);
      if (grid?.length) {
        cells = grid;
        values = grid.map((row) => row.map((cell) => cell.text ?? ''));
      }
    }
    this.pasteValues(values, cells, html, text);
  },
} satisfies ThisType<InteractionState>;
