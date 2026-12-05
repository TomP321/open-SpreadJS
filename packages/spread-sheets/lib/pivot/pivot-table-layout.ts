import type { LayoutCell, PivotLayoutModel } from './layout.ts';
import {
  GrandTotalPosition,
  PivotDataType,
  PivotTableFieldType,
  PivotTableLayoutType,
} from './types.ts';
import type { PivotFieldModel } from './engine.ts';
import { usDateFromKey } from './pivot-table-json-utils.ts';
import { layoutNoValues } from './pivot-table-layout-no-values.ts';
import { layoutColumns } from './pivot-table-layout-columns.ts';
import { layoutHeaderText } from './pivot-table-layout-header-text.ts';
import { layoutRows } from './pivot-table-layout-rows.ts';
import { layoutHeaderCells } from './pivot-table-layout-header-cells.ts';
import { layoutBodyCells } from './pivot-table-layout-body-cells.ts';
import { layoutShowAs } from './pivot-table-layout-show-as.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotLayoutMethods = {
  buildLayout(): PivotLayoutModel {
    const cells: LayoutCell[] = [];
    const rowFields = this.areaFields(PivotTableFieldType.rowField);
    const colFields = this.areaFields(PivotTableFieldType.columnField);
    const valueFields = this.areaFields(PivotTableFieldType.valueField);
    const pageFields = this.areaFields(PivotTableFieldType.filterField);
    const options = this.options;
    // TASK 93: date items display as m/d/yyyy in the trial (the cache keys stay
    // the raw times for filtering/drill), so label text renders through the same
    // formatter the slicer items use. The CACHE type decides: derived group
    // fields (Years/Qtr1/Jan, '50-99') are string items even though the field
    // metadata keeps the origin's date type.
    const label = (
      field: PivotFieldModel | undefined,
      key: string | undefined,
    ): string => {
      if (key === undefined) return '';
      return field && this.cacheType(field.sourceName) === PivotDataType.date
        ? String(usDateFromKey(key))
        : String(key);
    };
    const compact = this.layout === PivotTableLayoutType.compact;
    const tabular = this.layout === PivotTableLayoutType.tabular;
    const showFilter = options.showFilter !== false;
    const showDrill = options.showDrill !== false;
    this.computeFilteredRows();

    const finish = (
      pageRows: number,
      contentTop: number,
      rowCount: number,
      colCount: number,
    ): PivotLayoutModel => {
      const maxRow = cells.reduce((max, cell) => Math.max(max, cell.row), 0);
      const maxCol = cells.reduce((max, cell) => Math.max(max, cell.col), 0);
      return {
        cells,
        pageRowCount: pageRows,
        pageColCount: pageRows ? 2 : 0,
        pageLeft: 0,
        contentTop,
        contentLeft: 0,
        contentRowCount: rowCount,
        contentColCount: colCount,
        rowCount: Math.max(maxRow, contentTop + rowCount - 1) + 1,
        colCount: Math.max(maxCol, colCount - 1) + 1,
      };
    };

    // TASK 116 (measured on the trial): with fields in the row/column areas but NO data field
    // the trial still lays out the label axis — corner header, item labels and the Grand Total
    // line — just without any value columns. The 18x3 blank placeholder belongs ONLY to a
    // pivot with no area fields at all (the "Drag text fields" area of a fresh report).
    if (!valueFields.length)
      return layoutNoValues.call(
        this,
        cells,
        rowFields,
        pageFields,
        options,
        compact,
        label,
        finish,
      );

    const grandRow =
      ((options.grandTotalPosition ?? GrandTotalPosition.both) &
        GrandTotalPosition.row) !==
        0 && rowFields.length > 0;
    const grandColumn =
      ((options.grandTotalPosition ?? GrandTotalPosition.both) &
        GrandTotalPosition.col) !==
        0 && colFields.length > 0;
    const valuesOuter = valueFields.length > 1;
    const showValuesRow =
      colFields.length > 0 && (valuesOuter || options.hideValuesRow === false);
    let headerRows = 1;
    let levelRowBase = 0;
    if (colFields.length > 0) {
      headerRows = colFields.length + 1 + (showValuesRow ? 1 : 0);
      levelRowBase = showValuesRow ? 2 : 1;
    }
    const labelCols = rowFields.length === 0 || compact ? 1 : rowFields.length;
    this.axis = {
      headerRows,
      labelCols,
      valuesOuter,
      colFields: colFields.length,
      valueFields: valueFields.length,
      contentTop: Math.max(0, pageFields.length + 1 - this.row),
    };

    const leaves = layoutColumns.call(
      this,
      colFields,
      valueFields,
      valuesOuter,
      showDrill,
      grandColumn,
    );
    const dataCols = leaves.length;

    const headerText = layoutHeaderText(
      leaves,
      colFields,
      valueFields,
      valuesOuter,
      headerRows,
      showValuesRow,
      levelRowBase,
      label,
    );

    const rows = layoutRows.call(
      this,
      rowFields,
      options,
      showDrill,
      tabular,
      grandRow,
    );

    // ---- geometry: the page area sits above the anchor, then one blank line
    const pageRows = pageFields.length;
    const contentTop = Math.max(0, pageRows + 1 - this.row);
    const pageOffset = contentTop - pageRows - 1;
    const bodyTop = contentTop + headerRows;
    const valueLeft = labelCols;

    layoutHeaderCells.call(
      this,
      cells,
      pageFields,
      rowFields,
      colFields,
      valueFields,
      leaves,
      headerText,
      options,
      compact,
      showFilter,
      showValuesRow,
      contentTop,
      pageOffset,
      headerRows,
      labelCols,
      valueLeft,
      label,
    );
    layoutBodyCells.call(
      this,
      cells,
      rows,
      leaves,
      rowFields,
      colFields,
      valueFields,
      options,
      compact,
      tabular,
      showValuesRow,
      showDrill,
      bodyTop,
      labelCols,
      valueLeft,
      dataCols,
      label,
    );
    layoutShowAs(cells, valueFields);

    return finish(
      pageRows,
      contentTop,
      headerRows + rows.length,
      labelCols + dataCols,
    );
  },
} satisfies ThisType<PivotTableState>;
