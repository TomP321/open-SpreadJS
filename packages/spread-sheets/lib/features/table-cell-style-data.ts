import { Style, type Range } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { Table } from './tables.ts';
import type { ThemeJSON } from './table-theme-data.ts';
import { cloneBorder, mergeStyle } from './table-style.ts';

export function applyDataRowStyle(table: Table, result: Style, row: number, c: number, data: Range, palette: Record<string, string> | undefined, role: (key: keyof ThemeJSON) => Style | undefined): void {
      const whole = table.tableStyle._style('wholeTableStyle', palette);
      if (whole) {
        const backgrounds = Object.assign(new Style(), whole);
        delete backgrounds.borderLeft;
        delete backgrounds.borderTop;
        delete backgrounds.borderRight;
        delete backgrounds.borderBottom;
        delete backgrounds.borderHorizontal;
        delete backgrounds.borderVertical;
        mergeStyle(result, backgrounds);
      }
      const r = row - data.row;
      const isFirstRow = r === 0, isLastRow = r === data.rowCount - 1;
      if (table.options.bandRows)
        mergeStyle(result, role(r % 2 === 0 ? 'firstRowStripStyle' : 'secondRowStripStyle'));
      if (table.options.bandColumns)
        mergeStyle(result, role(c % 2 === 0 ? 'firstColumnStripStyle' : 'secondColumnStripStyle'));
      if (table.options.highlightFirstColumn && c === 0) mergeStyle(result, role('highlightFirstColumnStyle'));
      if (table.options.highlightLastColumn && c === table.colCount - 1) mergeStyle(result, role('highlightLastColumnStyle'));
      const borders = result as JsonRecord;
      const horizontal = whole?.borderHorizontal;
      if (horizontal) {
        borders.borderTop = cloneBorder(horizontal);
        borders.borderBottom = cloneBorder(horizontal);
      }
      // TASK 111 (trial probes): wholeTable borderTop/borderBottom bound the *visible* table.
      // With the header shown the header row already carries the top border (header branch), and
      // with the footer shown the footer row carries the bottom — the first data row gets no top
      // and the last data row no bottom (official: Light3 + header → row1 top null; headerless →
      // row1 top #ED7D31; footer shown → last data bottom null).
      if (isFirstRow && !table.options.showHeader && whole?.borderTop) borders.borderTop = cloneBorder(whole.borderTop);
      if (isLastRow && !table.options.showFooter && whole?.borderBottom) borders.borderBottom = cloneBorder(whole.borderBottom);
      if (c === 0 && whole?.borderLeft) borders.borderLeft = cloneBorder(whole.borderLeft);
      if (c === table.colCount - 1 && whole?.borderRight) borders.borderRight = cloneBorder(whole.borderRight);
}
