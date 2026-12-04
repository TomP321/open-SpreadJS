import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { _worksheetDataChanged } from '../sheet-common.ts';
import { clearRangeMetadata } from './clear-metadata.ts';
import { Events } from '../events.ts';
import { GC } from '../generated/enums.ts';
import { VIEW, StorageType } from './enums.ts';

export function clearRange(sheet: Worksheet,
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    area = VIEW,
    storageType = StorageType.data,
    // TASK 138 (`e-delete`): the keyboard `clearValues` command runs the same quiet clear but
    // announces the range itself (after the recalculation burst), so the internal emit is off.
    announce = true,
  ): { row: number; col: number }[] {
    const range = new Range(row, col, rowCount, colCount).normalized(
        sheet.getRowCount(area),
        sheet.getColumnCount(area),
      ),
      data = sheet.area(area);
    const changedCells: { row: number; col: number }[] = [];
    // TASK 134 battery 6 (`batt6.clearData`, probes `clear_style`/`clear_data_style`): the trial
    // first announces the storage type it is about to clear — the single masks data/style/
    // comment/tag answer their name, every other (combined, formula-only, all) leaves `type`
    // undefined.
    if (storageType > 0) {
      const SINGLE_MASK_NAMES = new Map<number, string>([
        [StorageType.data, 'data'],
        [StorageType.style, 'style'],
        [StorageType.comment, 'comment'],
        [StorageType.tag, 'tag'],
      ]);
      const single = (storageType & (storageType - 1)) === 0;
      _worksheetDataChanged(sheet, single ? SINGLE_MASK_NAMES.get(storageType) : undefined);
    }
    // Batch recalculation until every cleared value has actually left the store;
    // otherwise dependents observe the old precedent during an eager flush.
    if (area === VIEW) sheet.suspendCalcService();
    try {
    for (const [r, c, cell] of data.cells.entries())
      if (range.contains(r, c)) {
        if (storageType & StorageType.data) {
          const old = cell.value;
          delete cell.value;
          delete cell.formula;
          if (area === VIEW) {
            if (old !== undefined) sheet.markDirty(r, c, old, null);
            sheet.queueCalc({ kind: 'value', row: r, col: c, value: null });
          }
        }
        if (storageType & StorageType.style) {
          delete cell.style;
          delete cell.validator;
        }
        if (storageType & StorageType.tag) cell.tag = null; // TASK 134 `A.clear_tag`: the trial leaves the cell answering null
        if (storageType & StorageType.bindingPath) delete cell.bindingPath;
        if (storageType & StorageType.hyperlink) delete cell.hyperlink;
        if (storageType & StorageType.altText) cell.altText = null; // TASK 134 `A.clear_altText`
        data.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
        changedCells.push({ row: r, col: c });
      }
    clearRangeMetadata(sheet, data, range, row, col, area, storageType);
    } finally {
      // TASK 134 battery 6 (`batt6.clearData`): the trial emits the cleared range first and
      // lets the deferred recalculation (RangeChanged action 6) follow after it. Its
      // `changedCells` list is row-major and carries no per-cell `sheetArea`.
      changedCells.sort((a, b) => a.row - b.row || a.col - b.col);
      if (announce)
        sheet._emit(Events.RangeChanged, {
          sheet: sheet,
          sheetName: sheet.sheetName,
          row,
          col,
          rowCount,
          colCount,
          changedCells,
          action: GC.Spread.Sheets.RangeChangedAction.clear,
          sheetArea: area,
          isUndo: false,
        });
      if (area === VIEW) sheet.resumeCalcService();
    }
    sheet.batch.invalidate();
    return changedCells;
}
