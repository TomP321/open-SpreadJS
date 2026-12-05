import type { LayoutCell, PivotLayoutModel } from './layout.ts';
import { paletteOf } from './pivot-table-style-utils.ts';
import type { Style } from '../primitives.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotWriteCellsMethods = {
  clearWritten(model: PivotLayoutModel | undefined): void {
    const keep = new Set(
      (this.layoutModel?.cells ?? []).map(
        (cell) => `${this.row + cell.row}:${this.col + cell.col}`,
      ),
    );
    for (const cell of this.written)
      if (!keep.has(`${cell.row}:${cell.col}`)) {
        this.sheet.setValue(cell.row, cell.col, null);
        this.sheet.setStyle(cell.row, cell.col, null);
      }
    void model;
    this.written = [];
  },
  writeCell(cell: LayoutCell, batched = false): void {
    const row = this.row + cell.row,
      col = this.col + cell.col;
    const over = cell.node
      ? this.overwrite.get(
          this.nodeKey(cell.node.fieldInfos, cell.node.valueInfo),
        )
      : undefined;
    const shown = over !== undefined ? over : cell.value;
    if (cell.text !== undefined) this.sheet.setValue(row, col, cell.text);
    else if (shown !== undefined && shown !== null)
      this.sheet.setValue(row, col, shown);
    else this.sheet.setValue(row, col, null);
    const { style, formatter: areaFormatter } = this.stylesFor(cell);
    if (style) {
      const written: Style & { textIndent?: number } = style._toSheetStyle(
        paletteOf(this.sheet),
      );
      if (cell.indent) written.textIndent = cell.indent;
      this.sheet.setStyle(row, col, written);
    } else this.sheet.setStyle(row, col, null);
    // Dialog number formats (TASK 47): value cells / row labels of a formatted field.
    if (this.sheet.setFormatter) {
      let fmt = areaFormatter;
      if (
        cell.kind === 'value' ||
        cell.kind === 'subtotalValue' ||
        cell.kind === 'grandValue'
      )
        fmt = this.formatterForValue(cell.node?.valueInfo) ?? areaFormatter;
      else if (cell.kind === 'rowLabel')
        fmt = this.formatterForLabel(cell.node?.fieldInfos) ?? areaFormatter;
      if (fmt) {
        this.sheet.setFormatter(row, col, fmt);
        this._formatterWritten.add(`${row},${col}`);
      } else if (this._formatterWritten.has(`${row},${col}`)) {
        this.sheet.setFormatter(row, col, 'General');
        this._formatterWritten.delete(`${row},${col}`);
      }
    }
    void batched;
  },
} satisfies ThisType<PivotTableState>;
