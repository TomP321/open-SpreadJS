import { Range } from './primitives.ts';
import { copyHtmlStyles } from './interaction-copy-html-styles.ts';
import { columnLetters } from './interaction-clipboard-text.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCopyHtmlMethods = {
  /**
   * TASK 136 (battery keys ui-copy-paste-basic / ui-style-matrix / ui-comment-date-copy,
   * `.probe/t136/batt3-official.json`): the official `text/html` flavour is a full HTML document whose
   * per-cell styles are deduplicated into classes `.sjs1, .sjs2, …` (first-occurrence order) in a
   * `<style>` block. Declaration order: background-color, color, font (italic before bold, size in pt
   * with two decimals, family), white-space, vertical-align, text-align (only when not general),
   * mso-number-format (`#`, `,`, `.` backslash-escaped). Underlined text is wrapped in `<u>`. A merged
   * area is one `<td rowSpan=2 colSpan=2 class="…">` — covered cells are simply absent (no `same-cell`
   * filler). The table keeps `gc-sjs-clipboard="true"` and `style="min-width:1px;min-height:1px;"`.
   * Whole-row/column copies with header options prepend the header cells with a middle/center class.
   */
  copyHtml(
    range: Range,
    headers: { rowHeaders: boolean; colHeaders: boolean; texts?: string[][] },
  ): string {
    const s = this.view.sheet!;
    const styleOrder: string[] = [];
    const styleNames = new Map<string, string>();
    const classOf = (decls: string[]): string => {
      const key = decls.join(';');
      let name = styleNames.get(key);
      if (!name) {
        name = `sjs${styleNames.size + 1}`;
        styleNames.set(key, name);
        styleOrder.push(key);
      }
      return name;
    };
    const { declsOf, headerDecls } = copyHtmlStyles(s, range);
    const escape = (value: unknown) =>
      String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
    const anchors = new Map<string, { rowCount: number; colCount: number }>();
    const covered = new Set<string>();
    for (const span of s.area().spans) {
      if (!range.intersect(span.row, span.col, span.rowCount, span.colCount))
        continue;
      anchors.set(`${span.row},${span.col}`, {
        rowCount: Math.min(
          span.rowCount,
          range.row + range.rowCount - span.row,
        ),
        colCount: Math.min(
          span.colCount,
          range.col + range.colCount - span.col,
        ),
      });
      for (let i = 0; i < span.rowCount; i++)
        for (let j = 0; j < span.colCount; j++)
          if (i || j) covered.add(`${span.row + i},${span.col + j}`);
    }
    // TASK 136 (battery keys ui-header-full-row/ui-header-full-col): the class numbering registers
    // the DATA cells first (reading order) — the header class always comes after them.
    const grid: {
      row: number;
      tds: { attrs: string; cls: string; text: string }[];
    }[] = [];
    // TASK 141: one `getActualStyle` per anchor cell (the old code resolved the style twice per
    // cell — once for the text-decoration wrap and once inside `declsFor`).
    for (let r = 0; r < range.rowCount; r++) {
      const tds: { attrs: string; cls: string; text: string }[] = [];
      for (let c = 0; c < range.colCount; c++) {
        const row = range.row + r,
          col = range.col + c;
        if (covered.has(`${row},${col}`)) continue;
        const span = anchors.get(`${row},${col}`);
        let text = escape(
          headers.texts ? headers.texts[r][c] : s.getText(row, col),
        );
        const style = s.getActualStyle(row, col);
        if (Number(style.textDecoration ?? 0) & 1) text = `<u>${text}</u>`;
        if (Number(style.textDecoration ?? 0) & 2) text = `<s>${text}</s>`;
        const attrs = `${span && span.rowCount > 1 ? ` rowSpan=${span.rowCount}` : ''}${span && span.colCount > 1 ? ` colSpan=${span.colCount}` : ''}`;
        tds.push({ attrs, cls: classOf(declsOf(style)), text });
      }
      grid.push({ row: range.row + r, tds });
    }
    const headerCls =
      headers.rowHeaders || headers.colHeaders
        ? classOf(headerDecls())
        : undefined;
    const rows: string[] = [];
    if (headers.colHeaders) {
      const tds: string[] = [];
      for (let c = 0; c < range.colCount; c++)
        tds.push(
          `<td class="${headerCls}">${escape(columnLetters(range.col + c))}</td>`,
        );
      rows.push(`<tr>${tds.join('')}</tr>`);
    }
    for (const line of grid) {
      const cells = line.tds.map(
        (td) => `<td${td.attrs} class="${td.cls}">${td.text}</td>`,
      );
      if (headers.rowHeaders)
        cells.unshift(
          `<td class="${headerCls}">${escape(String(line.row + 1))}</td>`,
        );
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    const styleBlock = styleOrder
      .map(
        (key, i) => `.sjs${i + 1}{\r\n${key.split(';').join(';\r\n')}\r\n}\r\n`,
      )
      .join('');
    return `<html>\r\n<head>\r\n<style>\r\n${styleBlock}</style>\r\n</head>\r\n<body>\r\n<table gc-sjs-clipboard="true" style="min-width:1px;min-height:1px;">${rows.join('')}</table>\r\n</body>\r\n</html>`;
  },
} satisfies ThisType<InteractionState>;
