import type { PivotTableState } from './pivot-table-state.ts';
import type { LayoutCell } from './layout.ts';
import type { PivotFieldModel } from './engine.ts';
import type { ColLeaf, PivotLabel } from './pivot-table-layout-types.ts';
import type { IPivotTableOption } from './types.ts';
import { ROW_LABELS_CAPTION } from './pivot-table-defaults.ts';
export function layoutHeaderCells(
  this: PivotTableState,
  cells: LayoutCell[],
  pageFields: PivotFieldModel[],
  rowFields: PivotFieldModel[],
  colFields: PivotFieldModel[],
  valueFields: PivotFieldModel[],
  leaves: ColLeaf[],
  headerText: string[][],
  options: IPivotTableOption,
  compact: boolean,
  showFilter: boolean,
  showValuesRow: boolean,
  contentTop: number,
  pageOffset: number,
  headerRows: number,
  labelCols: number,
  valueLeft: number,
  label: PivotLabel,
): void {
  pageFields.forEach((model, i) => {
    cells.push({
      row: pageOffset + i,
      col: 0,
      kind: 'pageLabel',
      text: model.displayName,
      slot: 'reportFilterLabelsStyle',
    });
    cells.push({
      row: pageOffset + i,
      col: 1,
      kind: 'pageValue',
      text: label(model, this.pageSelection(model)),
      slot: 'reportFilterValuesStyle',
      filterButton: showFilter,
    });
  });

  // ---- header block: the label columns and the column header columns
  for (let r = 0; r < headerRows; r++) {
    for (let c = 0; c < labelCols; c++) {
      const lastRow = r === headerRows - 1;
      let text = '';
      if (lastRow && rowFields.length)
        text = compact
          ? (options.rowHeaderCaption ?? ROW_LABELS_CAPTION)
          : (rowFields[c]?.displayName ?? '');
      else if (
        r === 0 &&
        colFields.length > 0 &&
        !showValuesRow &&
        rowFields.length
      )
        text = valueFields[0]!.displayName;
      cells.push({
        row: contentTop + r,
        col: c,
        kind: 'corner',
        text: text === '' ? undefined : text,
        slot: 'firstHeaderCellStyle',
        filterButton: lastRow && showFilter && rowFields.length > 0,
      });
    }
  }
  leaves.forEach((leaf, index) => {
    for (let r = 0; r < headerRows; r++) {
      const text = headerText[r]![index]!;
      cells.push({
        row: contentTop + r,
        col: valueLeft + index,
        kind: 'colHeader',
        text: text === '' ? undefined : text,
        slot: 'headerRowStyle',
        filterButton:
          colFields.length > 0 && r === 0 && index === 0 && showFilter,
      });
    }
  });
}
