import type { InteractionState } from './interaction-state.ts';
import type { Worksheet } from './worksheet.ts';
import { Range, Style } from './primitives.ts';
import type { PastedCell } from './features/paste-excel.ts';
import type { PasteCellsSnapshot } from './interaction-paste-snapshot.ts';
import { detectPastedText } from './features/paste-excel.ts';
export function preparePasteCells(
  this: InteractionState,
  s: Worksheet,
  range: Range,
  rowCount: number,
  colCount: number,
  values: string[][],
  allowExcelStyle: boolean,
  cells?: PastedCell[][],
): PasteCellsSnapshot {
  // Merged cells travel with the paste (`colspan`/`rowspan`), and the trial re-creates them:
  // measured `[8,0,1,2]` for a `<td colspan=2>` header, `[13,0,2,1]` for a `<td rowspan=2>`.
  const spans: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  }[] = [];
  for (let r = 0; r < rowCount; r++)
    for (let c = 0; c < colCount; c++) {
      const span = cells?.[r]?.[c]?.span;
      if (span)
        spans.push({
          row: range.row + r,
          col: range.col + c,
          rowCount: Math.min(span.rowCount, rowCount - r),
          colCount: Math.min(span.colCount, colCount - c),
        });
    }
  const beforeSpans = s.getSpans(range).map((span) => ({
    row: span.row,
    col: span.col,
    rowCount: span.rowCount,
    colCount: span.colCount,
  }));
  const before: {
    value: unknown;
    formula: unknown;
    style: Style | null | undefined;
  }[][] = [];
  const next: {
    write: boolean;
    value: unknown;
    style: Style | null | undefined;
  }[][] = [];
  for (let r = 0; r < rowCount; r++) {
    const oldRow: (typeof before)[number] = [],
      newRow: (typeof next)[number] = [];
    for (let c = 0; c < colCount; c++) {
      const row = range.row + r,
        col = range.col + c;
      const style = s.getStyle(row, col);
      oldRow.push({
        value: s.getValue(row, col),
        formula: s.getFormula(row, col),
        style: style instanceof Style ? style : (style ?? undefined),
      });
      const cell = cells?.[r]?.[c];
      const text = cell ? (cell.text ?? '') : (values[r]?.[c] ?? '');
      let detected;
      if (!cell) detected = detectPastedText(text);
      else if (cell.text !== null) detected = detectPastedText(cell.text);
      const draft: {
        write: boolean;
        value: unknown;
        style: Style | null | undefined;
      } = {
        write: cell ? cell.text !== null : true,
        value: null,
        style: undefined,
      };
      if (draft.write) {
        if (detected?.formula)
          draft.value = `=${detected.formula}`; // setFormula strips `=`; the trial stores the raw text
        else if (detected) draft.value = detected.value ?? null;
        else draft.value = this.parseText(text, row, col);
      }
      const specRaw = cell?.style;
      const spec = allowExcelStyle ? specRaw : undefined;
      const explicitFormat = spec?.formatter;
      const autoFormat = explicitFormat ? undefined : detected?.formatter;
      const format = explicitFormat ?? detected?.formatter;
      if (spec || format) {
        let carried;
        if (style instanceof Style) carried = style.clone();
        else if (style) carried = Object.assign(new Style(), style);
        else carried = new Style();
        if (spec) {
          // Excel's HTML replaces the cell style the way the trial's does (explicit font, wrap, vAlign).
          const replaced = new Style();
          replaced.font = spec.font ?? '';
          if (spec.fontWeight) replaced.fontWeight = spec.fontWeight;
          if (spec.fontStyle) replaced.fontStyle = spec.fontStyle;
          if (spec.foreColor) replaced.foreColor = spec.foreColor;
          if (spec.backColor) replaced.backColor = spec.backColor;
          if (spec.hAlign !== undefined) replaced.hAlign = spec.hAlign;
          if (spec.textDecoration)
            replaced.textDecoration = spec.textDecoration;
          replaced.vAlign = spec.vAlign ?? 1;
          // TASK 136 (battery keys ui-comment-date-copy vs ui-excel-paste): in the trial's own
          // clipboard flavour a declared `white-space` produces NO wordWrap in the record;
          // an HTML cell without the declaration gets wordWrap true.
          if (spec.wordWrap !== undefined) replaced.wordWrap = spec.wordWrap;
          else if (!spec.wrapDeclared) replaced.wordWrap = true;
          // TASK 136 (battery key ui-comment-date-copy): an explicit mso format fills the
          // formatter slot (no autoFormatter); an auto-detected format lives ONLY in the
          // AutoFormatter slot — the trial's getStyle reports no `formatter` for it, the
          // cascade resolves the effective format from `autoFormatter.formatCached`.
          if (explicitFormat) {
            replaced.formatter = explicitFormat;
            draft.style = replaced;
          } else {
            draft.style = Object.assign(
              replaced,
              autoFormat
                ? { autoFormatter: { formatCached: autoFormat } }
                : { autoFormatter: {} },
            );
          }
        } else {
          if (format) carried.formatter = format;
          // TASK 136 (battery keys ui-excel-paste / ui-excel-style-off): the trial records the
          // AutoFormatter cell type on EVERY externally pasted value cell — `style.autoFormatter: {}`
          // appears in the official JSON even when the HTML styles are switched off.
          carried.autoFormatter = carried.autoFormatter ?? {};
          draft.style = carried;
        }
      } else if (draft.write) {
        const bare = new Style();
        bare.autoFormatter = {};
        draft.style = bare;
      }
      newRow.push(draft);
    }
    before.push(oldRow);
    next.push(newRow);
  }
  return { spans, beforeSpans, before, next };
}
