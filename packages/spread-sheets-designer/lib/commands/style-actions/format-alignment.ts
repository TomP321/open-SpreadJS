import type { SelectionRange, Worksheet } from '../../core-internals.ts';

/** `autoFitRow` needs the canvas text measurement; headless sheets report NotImplemented. */
function fitRow(sheet: Worksheet, row: number): boolean {
  try {
    sheet.autoFitRow(row);
    return true;
  } catch (error) {
    // Headless core failures expose a message; retain the check for non-Error thrown objects too.
    if (
      /NotImplemented/.test(String((error as { message?: unknown })?.message))
    )
      return false;
    throw error;
  }
}

export function applyFormatAlignment(
  data: Record<string, unknown>,
  sheet: Worksheet,
  ranges: SelectionRange[],
  draft: Record<string, unknown> | undefined,
  set: (property: string, value: unknown) => void,
): void {
  if (data.hAlign !== undefined) set('hAlign', Number(data.hAlign));
  if (data.vAlign !== undefined) set('vAlign', Number(data.vAlign));
  if (
    data.indent !== undefined ||
    data.orientation !== undefined ||
    data.verticalText !== undefined
  ) {
    // TASK 149 (ex/fc-alignment indent-1/indent-abc-official): an invalid indent commits as the
    // default 0; the trial omits a zero `textIndent` but still writes the orientation quartet.
    if (data.indent !== undefined) {
      const indent = Math.max(0, Number(data.indent) || 0);
      set('textIndent', indent || undefined);
    }
    // The trial's Orientation editor commits with the Indent spinner: editing any of these on OK
    // writes textOrientation and isVerticalText too (e.g. an angle edit alone writes isVerticalText: false).
    set('textOrientation', Number(data.orientation ?? 0));
    set('isVerticalText', !!data.verticalText);
  }
  if (data.wrapText !== undefined) set('wordWrap', !!data.wrapText);
  if (data.shrinkToFit !== undefined) set('shrinkToFit', !!data.shrinkToFit);
  if (data.showEllipsis !== undefined) set('showEllipsis', !!data.showEllipsis);
  if (data.textDirection !== undefined && data.textDirection !== '')
    set('textDirection', Number(data.textDirection));
  /* TASK 149 (ex/fc-alignment wrap/h-justify/h-distributed/v-justify-official, probe13-rows):
   * committing word-wrap or a justified/distributed alignment re-fits every selection row — the
   * trial materialises the fitted height (default font: 20 -> 21 px). Plain alignments do not. */
  if (
    !draft &&
    (data.wrapText === true ||
      Number(data.hAlign) === 5 ||
      Number(data.hAlign) === 6 ||
      Number(data.vAlign) === 3)
  ) {
    // Headless workbooks have no text measurement (`autoFit` is NotImplemented there): the re-fit
    // is a rendering materialisation, so a measurement-less sheet keeps its row heights.
    let measure = true;
    for (const range of ranges) {
      if (range.row < 0) {
        for (let r = 0; measure && r < Math.max(1, range.rowCount); r++)
          measure = fitRow(sheet, r);
        continue;
      }
      for (
        let r = range.row;
        measure && r < range.row + Math.max(1, range.rowCount);
        r++
      )
        measure = fitRow(sheet, r);
    }
  }
}
