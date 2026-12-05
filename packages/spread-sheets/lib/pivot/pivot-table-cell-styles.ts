import type { LayoutCell } from './layout.ts';
import type { PivotFieldModel } from './engine.ts';
import { PivotTableFieldType } from './types.ts';
import { PivotTableStyle } from './theme.ts';
import { getBuiltInTheme, mergePivotStyle } from './pivot-table-style-utils.ts';
import { asRecord } from '../object-access.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCellStylesMethods = {
  headerFieldOf(cell: LayoutCell): PivotFieldModel | undefined {
    if (!this.layoutModel) return undefined;
    const isCornerRow =
      cell.row >= this.layoutModel.contentTop &&
      cell.row === this.layoutModel.contentTop;
    if (!isCornerRow) return undefined;
    const rowFields = this.areaFields(PivotTableFieldType.rowField);
    return rowFields[cell.col];
  },
  // ---------------------------------------------------------------- style

  stylesFor(cell: LayoutCell): {
    style?: PivotTableStyle;
    slot: string;
    formatter?: string;
  } {
    const theme = this.themeObject ?? getBuiltInTheme(this.themeKey);
    let style: PivotTableStyle | undefined;
    let formatter: string | undefined;
    if (theme) {
      // Excel style taxonomy: wholeTable underlies every pivot cell, the header
      // block adds the header-row fill and the first-header font.
      const base = theme._style('wholeTableStyle');
      const slot = theme._style(cell.slot);
      const header = cell.kind === 'corner' || cell.kind === 'colHeader';
      style = header
        ? mergePivotStyle(
            mergePivotStyle(
              mergePivotStyle(base, theme._style('headerRowStyle')),
              theme._style('firstHeaderCellStyle'),
            ),
            slot,
          )
        : mergePivotStyle(base, slot);
    }
    for (const entry of this.customStyles)
      if (
        entry.style &&
        entry.pivotArea &&
        this.matchesArea(cell, entry.pivotArea)
      ) {
        style = style ?? new PivotTableStyle();
        const source = asRecord(entry.style);
        const target = asRecord(style);
        for (const key of Object.keys(source))
          if (source[key] !== undefined) target[key] = source[key];
        // TASK 116: a `formatter` on a pivot-area style is a NUMBER FORMAT, not a paint
        // property: it lands on the cell's own formatter (the trial writes it there too).
        if (typeof source.formatter === 'string' && source.formatter)
          formatter = source.formatter;
      }
    // TASK 46: pivot conditional rules paint the rule style over matching cells.
    for (const entry of this.conditionalRules) {
      if (!entry.areas.some((area) => this.matchesArea(cell, area))) continue;
      const cellRow = this.row + cell.row;
      const cellCol = this.col + cell.col;
      const ruleStyle = entry.rule.evaluate(
        this.sheet,
        cellRow,
        cellCol,
        this.sheet.getValue(cellRow, cellCol),
      );
      if (!ruleStyle) continue;
      style = style ?? new PivotTableStyle();
      const source = asRecord(ruleStyle);
      const target = asRecord(style);
      for (const key of [
        'backColor',
        'foreColor',
        'borderLeft',
        'borderTop',
        'borderRight',
        'borderBottom',
        'borderHorizontal',
        'borderVertical',
        'textDecoration',
        'font',
        'fontStyle',
        'fontWeight',
        'fontSize',
        'fontFamily',
      ])
        if (source[key] !== undefined) target[key] = source[key];
    }
    return { style, slot: cell.slot, formatter };
  },
} satisfies ThisType<PivotTableState>;
