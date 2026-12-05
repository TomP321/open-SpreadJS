import type { PastedCell, PastedCellStyle } from './paste-excel-types.ts';
import { styleRules } from './paste-excel-rules.ts';
import {
  PASTE_FONT_SIZE,
  PASTE_FONT_FAMILY,
  pasteFontBrowserDefault,
} from './paste-excel-font.ts';
import { cellText, pastedCellStyle } from './paste-excel-cell.ts';

/**
 * Parse the `text/html` Excel put on the clipboard into the grid the trial pastes: one entry per
 * grid position (values only on the anchor of a merge, styles everywhere), `null` when the document
 * holds no table.
 */
export function parseExcelHtml(html: string): PastedCell[][] | null {
  if (!/<table[\s>]/i.test(html)) return null;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rows = [...doc.querySelectorAll('table tr')];
  if (!rows.length) return null;
  // TASK 136 (battery key ui-comment-date-copy): the trial recognises its OWN clipboard payload
  // (`gc-sjs-clipboard="true"`) — for it the `white-space` declarations are not carried as wordWrap.
  const flavor = !!doc.querySelector('table[gc-sjs-clipboard]');
  const { classes: rules, elements: elementRules } = styleRules(doc, flavor);
  // TASK 136 (battery key ui-excel-paste, `.probe/t136/batt3-official.json`): when the pasted HTML
  // carries NO `<style>` block at all, the trial reads the cells' font from the browser default —
  // 16 px 'Times New Roman' — not from its own 12 px 'Segoe UI' default (which applies when the
  // document has a style block, measured in TASK 112 `.probe/t112`).
  const pasteDefault = doc.querySelector('style')
    ? { size: PASTE_FONT_SIZE, family: PASTE_FONT_FAMILY }
    : { size: '16', family: pasteFontBrowserDefault() };
  // Which columns a `rowspan` still covers, and the style of the cell that covers them (the trial
  // gives a covered position the ANCHOR's style, without a value).
  const pending = new Map<number, { rows: number; style?: PastedCellStyle }>();
  const grid: PastedCell[][] = [];
  let width = 0;
  for (let index = 0; index < rows.length; index++) {
    const line: PastedCell[] = [];
    const put = (col: number, cell: PastedCell): void => {
      while (line.length < col) line.push({ text: null });
      line[col] = cell;
    };
    let col = 0;
    for (const td of [...rows[index].querySelectorAll('td,th')]) {
      while (pending.get(col)) {
        // covered by a rowspan from an earlier row: style only
        const owner = pending.get(col)!;
        put(col, { text: null, style: owner.style });
        if (owner.rows > 1)
          pending.set(col, { rows: owner.rows - 1, style: owner.style });
        else pending.delete(col);
        col++;
      }
      const span = Math.max(
        1,
        Math.min(16384, Number(td.getAttribute('colspan') ?? 1) || 1),
      );
      const spanRows = Math.max(
        1,
        Math.min(1048576, Number(td.getAttribute('rowspan') ?? 1) || 1),
      );
      const style = pastedCellStyle(
        td,
        elementRules,
        rules,
        flavor,
        pasteDefault,
      );
      const text = cellText(td);
      // Excel marks the cells covered by a merge with `mso-data-placement:same-cell`: never a value.
      const sameCell = /mso-data-placement\s*:\s*same-cell/i.test(
        td.getAttribute('style') ?? '',
      );
      put(col, {
        text: sameCell || !text ? null : text,
        style,
        ...(span > 1 || spanRows > 1
          ? { span: { rowCount: spanRows, colCount: span } }
          : {}),
      });
      for (let c = col + 1; c < col + span; c++) put(c, { text: null, style });
      if (spanRows > 1)
        for (let c = col; c < col + span; c++)
          pending.set(c, { rows: spanRows - 1, style });
      col += span;
    }
    // Trailing rowspan coverage (a merged cell wider than the row's own cells).
    while (pending.get(col)) {
      const owner = pending.get(col)!;
      put(col, { text: null, style: owner.style });
      if (owner.rows > 1)
        pending.set(col, { rows: owner.rows - 1, style: owner.style });
      else pending.delete(col);
      col++;
    }
    width = Math.max(width, line.length);
    grid.push(line);
  }
  for (const line of grid)
    while (line.length < width) line.push({ text: null });
  return grid;
}
