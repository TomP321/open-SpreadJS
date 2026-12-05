import { copyRange } from './interaction-copy-range.ts';
import { columnLetters } from './interaction-clipboard-text.ts';
import { Events } from './events.ts';
import { storeClipboard } from './interaction-store-clipboard.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCopyMethods = {
  copy(event: ClipboardEvent | null, cut: boolean): void {
    if (event && (this.editing || this.commentUi.consumes(event.target)))
      return;
    // TASK 116: with a floating object selected the clipboard chords belong to the object, not
    // to the cell block (trial: Ctrl+C/Ctrl+X with a chart selected leave the cells untouched).
    if (this.selectedFloatingObjects().length) return;
    const fromKey =
      !!event &&
      this.keyCopyAt > 0 &&
      performance.now() - this.keyCopyAt < 1000;
    if (fromKey) this.keyCopyAt = 0;
    const s = this.view.sheet!,
      selected = s.getSelections().at(-1);
    if (!selected) return;
    /* TASK 141 (performance regression check): the keyboard chord ran the FULL copy just above
     * (keydown -> `_copySelection`), and the native copy/cut event that follows within a second
     * re-did every 200k-cell text/HTML pass the clipboard payload was already built from. When the
     * selection has not changed since that build, this event only has to put the cached payload on
     * the OS clipboard — a whole-row/column selection (the -1 markers) still takes the full path. */
    if (
      fromKey &&
      this.clipboard &&
      this.clipboard.sheet === s &&
      this.cut === cut &&
      selected.row >= 0 &&
      selected.col >= 0
    ) {
      const cr = this.clipboard.range;
      if (
        selected.row === cr.row &&
        selected.col === cr.col &&
        selected.rowCount === cr.rowCount &&
        selected.colCount === cr.colCount
      ) {
        event?.clipboardData?.setData(
          'text/plain',
          (this.clipboard.text ?? '') + '\r\n',
        );
        event?.clipboardData?.setData('text/html', this.clipboard.html ?? '');
        event?.preventDefault();
        return;
      }
    }
    const { range, wholeRow, wholeCol, headerOptions } = copyRange.call(
      this,
      s,
      selected,
    );
    // TASK 136 (battery key ui-comment-date-copy): the text flavour carries the DISPLAYED text
    // (a date copies as `1/2/2020`, `1234.5` with `#,##0.00` copies as `1,234.50`).
    // TASK 141: the displayed strings are computed ONCE here and shared with `copyHtml` — the
    // HTML flavour used to run `getText` over the same 200k cells a second time.
    const lineTexts: string[] = [];
    const texts: string[][] = [];
    if (wholeCol && headerOptions & 2)
      lineTexts.push(
        Array.from({ length: range.colCount }, (_, i) =>
          columnLetters(range.col + i),
        ).join('\t'),
      );
    for (let r = 0; r < range.rowCount; r++) {
      const row = range.row + r;
      const rowTexts: string[] = [];
      for (let c = 0; c < range.colCount; c++)
        rowTexts.push(s.getText(row, range.col + c));
      texts.push(rowTexts);
      const cells =
        wholeRow && headerOptions & 1
          ? [String(row + 1), ...rowTexts]
          : rowTexts;
      lineTexts.push(cells.join('\t'));
    }
    const text = lineTexts.join('\r\n');
    const html = this.copyHtml(range, {
      rowHeaders: wholeRow && (headerOptions & 1) !== 0,
      colHeaders: wholeCol && (headerOptions & 2) !== 0,
      texts,
    });
    const copyData = { text: text + '\r\n', html };
    // TASK 136 (battery keys ui-header-full-row/ui-header-full-col): `ranges` carries the SELECTION
    // as-is (whole row/column keep their -1 markers); the data range is what gets copied.
    const info = {
      sheet: s,
      sheetName: s.name(),
      action: cut ? 1 + 1 : 1,
      cancel: false,
      copyData,
      isCutting: cut,
      ranges: [selected],
    };
    if (!fromKey) {
      s._emit(Events.ClipboardChanging, info);
      if (info.cancel) {
        // TASK 136 (battery key ui-cancel-changing, `.probe/t136/batt3-official.json`): a cancelled
        // copy resets the clipboard — the trial follows with ClipboardChanging(action=3 "reset",
        // copyData:{text:'',html:''}, ranges:[selection], no isCutting key) and writes nothing.
        this.keyCopyCancelled = true;
        this.clearCopy();
        s._emit(Events.ClipboardChanging, {
          sheet: s,
          sheetName: s.name(),
          action: 3,
          cancel: false,
          copyData: { text: '', html: '' },
          ranges: [selected],
        });
        event?.preventDefault();
        return;
      }
    } else if (this.keyCopyCancelled) {
      this.keyCopyCancelled = false;
      event?.preventDefault();
      return;
    }
    event?.clipboardData?.setData('text/plain', text + '\r\n'); // TASK 125: the trial (like Excel) always ends the plain-text flavour with a CRLF — even for one cell and for an empty one (`.probe/t125-p13.log`)
    event?.clipboardData?.setData('text/html', html);
    event?.preventDefault();
    // The keyboard chord already ran the internal copy/cut for this keystroke: only fill the OS clipboard.
    if (fromKey) return;
    storeClipboard.call(this, s, range, text, html, cut);
  },
} satisfies ThisType<InteractionState>;
