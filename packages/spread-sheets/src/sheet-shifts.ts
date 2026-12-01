/**
 * Row/column structure for `Worksheet`: axis resize, full-axis and band
 * shifts, `clear` and `copyTo`/`moveTo` transfer and the sparse undo
 * snapshots. Bodies moved out of `worksheet.ts` unchanged (`this` renamed to
 * the `sheet` parameter); the class keeps thin delegating methods.
 */
import { GC } from './generated/enums.js';
import { clone, Range, Style } from './primitives.js';
import { adjustFormula } from './range.js';
import { Events } from './events.js';
import { notImplemented } from './not-implemented.js';
import { noteRowChange } from './sheet-state.js';
import { Comment } from './comments.js';
import { shiftRangeOnAxis } from './features/cf-base.js';
import { adjustRefsForStructure, astToText, parseFormula } from './calc/parser.js';
import { _setValidatorRecord } from './sheet-styles.js';
import {
  type CellData,
  coordinate,
  count,
  _worksheetDataChanged,
} from './sheet-common.js';
import { announceSelectionPresence } from './sheet-selection.js';
import type { JsonRecord } from './serialization.js';
import type { Worksheet } from './worksheet.js';

const { SheetArea, StorageType, CopyToOptions } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/**
 * TASK 134 (battery 2 `setRowCountShrink.st`/`setColCountShrink.st`, battery 5 `rowShiftCF`):
 * moving rows/columns relocates rule ranges, validator ranges and custom-name references;
 * shrinking the sheet by `setRowCount`/`setColumnCount` leaves all of them untouched on the
 * trial (a rule may extend past the new edge, and a table keeps its full width).
 */
function shiftSheetReferences(sheet: Worksheet, axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
    sheet.conditionalFormats._shift(axis, index, amount, remove);
    for (const record of sheet.validationRecords) {
      record.ranges = record.ranges
        .map((range: Range) => shiftRangeOnAxis(range, axis, index, amount, remove))
        .filter((range: Range | null): range is Range => range !== null);
      if (typeof record.validator._ranges === 'function') record.validator._ranges(record.ranges);
    }
    for (const info of sheet.getCustomNames()) {
      const text = info._formulaText();
      if (!text) continue;
      try {
        const ast = adjustRefsForStructure(parseFormula(text), axis, index, amount, remove, sheet.name(), true);
        const next = astToText(ast);
        if (next !== text) info.set(undefined, next);
      } catch {
        /* an unparseable stored expression keeps its text, like the trial's defensive path */
      }
    }
}

export function resizeAxis(sheet: Worksheet, axis: 'row' | 'col', value: number, area: number, guardContent?: number): void {
    count(value);
    if (guardContent) notImplemented('Worksheet.setCount(guardContent)');
    const layout = axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area),
      old = layout.count;
    if (value < old) {
      sheet._resizeShifting = true;
      try {
        sheet.shift(axis, value, old - value, area, true, false, false);
      } finally {
        sheet._resizeShifting = false;
      }
    } else layout.resize(value);
    // The trial rebuilds the row/column collections on any resize whose count
    // changes (viewport areas and the header areas alike) and drops the
    // pending-change bookkeeping (dirty cells and inserted/deleted rows)
    // instead of shifting it - see .probe/report-item3o.json `resizedirty3`.
    if (value !== old) {
      sheet.dirty.clear();
      sheet.insertedRows.clear();
      sheet.deletedRows.clear();
      // TASK 134 (`batt6.setRowCountGrow/Shrink`, probe `setcolcount`): the trial announces a
      // count resize only as `WorksheetDataChanged` of type `count` — no Row/Column events.
      _worksheetDataChanged(sheet, 'count');
      // TASK 134 (probe `setRowCountShrink`, `batt6.setDataSource`): shrinking the row count
      // clamps the selections into the new grid — the trial announces the move through the
      // presence pair and, when the active cell moves, an `EnterCellInternal`.
      if (axis === 'row' && area === VIEW && value > 0) _clampSelectionsAfterResize(sheet);
    }
    sheet.invalidateLayout();
}

function _clampSelectionsAfterResize(sheet: Worksheet): void {
    const rows = sheet.getRowCount(),
      cols = sheet.getColumnCount(),
      oldSelections = sheet.getSelections(),
      clamped: Range[] = [];
    for (const selection of oldSelections) {
      const row = Math.min(selection.row, rows - 1);
      const rowCount = Math.min(selection.rowCount, rows - row);
      const col = Math.min(selection.col, cols - 1);
      const colCount = Math.min(selection.colCount, cols - col);
      if (rowCount > 0 && colCount > 0) clamped.push(new Range(row, col, rowCount, colCount));
    }
    const same =
      clamped.length === oldSelections.length &&
      clamped.every((range, index) => {
        const previous = oldSelections[index];
        return range.row === previous.row && range.col === previous.col && range.rowCount === previous.rowCount && range.colCount === previous.colCount;
      });
    if (same) return;
    sheet.selections = clamped;
    announceSelectionPresence(sheet, oldSelections, clamped);
    const activeRow = Math.min(sheet.activeRow, rows - 1),
      activeCol = Math.min(sheet.activeCol, cols - 1);
    if (activeRow !== sheet.activeRow || activeCol !== sheet.activeCol) {
      sheet.activeRow = activeRow;
      sheet.activeCol = activeCol;
      sheet._emit(Events.EnterCellInternal, { sheet: sheet, sheetArea: VIEW, sheetName: sheet.name(), row: activeRow, col: activeCol });
    }
}

/** True when [index, index+amount) on the axis cuts through an array-formula range. */
function _intersectsArray(sheet: Worksheet, axis: 'row' | 'col', index: number, amount: number): boolean {
    if (!sheet._hasArrayFormulas) return false;
    for (const [r, c, cell] of sheet.area(VIEW).cells.entries()) {
      const array = cell.arrayFormula;
      if (!array) continue;
      const from = axis === 'row' ? r : c;
      const size = axis === 'row' ? array.rowCount || 1 : array.colCount || 1;
      if (from < index + amount && index < from + size) return true;
    }
    return false;
}

export function shiftAxisBand(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    amount: number,
    crossStart: number,
    crossEnd: number,
    remove: boolean,
  ): void {
    coordinate(index);
    count(amount);
    if (!amount) return;
    if (crossEnd < crossStart) return;
    for (const [, data] of sheet.areas) {
      data.cells.shift(axis, index, amount, remove, crossStart, crossEnd);
      data.spans = data.spans.flatMap((span) => {
        const crossSize = axis === 'row' ? span.colCount : span.rowCount;
        const crossStartOfSpan = axis === 'row' ? span.col : span.row;
        if (crossStartOfSpan < crossStart || crossStartOfSpan + crossSize - 1 > crossEnd) return [span];
        const start = axis === 'row' ? span.row : span.col;
        const size = axis === 'row' ? span.rowCount : span.colCount;
        let nextStart = start,
          nextSize = size;
        if (remove) {
          const end = start + size,
            removed = Math.max(0, Math.min(end, index + amount) - Math.max(start, index));
          nextSize -= removed;
          nextStart = start >= index + amount ? start - amount : start >= index ? index : start;
        } else if (index <= start) nextStart += amount;
        else if (index < start + size) nextSize += amount;
        if (nextSize <= 0) return [];
        return [
          new Range(
            axis === 'row' ? nextStart : span.row,
            axis === 'col' ? nextStart : span.col,
            axis === 'row' ? nextSize : span.rowCount,
            axis === 'col' ? nextSize : span.colCount,
          ),
        ];
      });
    }
    if (axis === 'row') sheet.comments._shift('row', index, amount, remove, crossStart, crossEnd);
    else sheet.comments._shift('col', index, amount, remove, crossStart, crossEnd);
    if (sheet.calcEngine) sheet.calcEngine.adjustStructure?.(sheet, axis, index, amount, remove, crossStart, crossEnd);
    sheet._view()?.schedule();
}

export function shiftAxis(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    amount: number,
    area: number,
    remove: boolean,
    emit = true,
    trackChanges = true,
  ): void {
    coordinate(index);
    count(amount);
    const layout = axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area),
      old = layout.count;
    if (index > old || (remove && index + amount > old)) throw new RangeError('Invalid structural change');
    if (!amount) return;
    // TASK 134 probe `p.arraydelete2`: the trial refuses to cut a range that intersects a
    // dynamic-array formula (anchor or spill) — the operation stays a silent no-op and only
    // an `InvalidOperation` event with this exact message is reported.
    if (remove && area === VIEW && _intersectsArray(sheet, axis, index, amount)) {
      sheet._emit(Events.InvalidOperation, { message: 'Cannot change part of an array.' });
      return;
    }
    // Array-spill outputs are derived values; drop them before the shift so the
    // anchors re-spill instead of colliding with their own moved output.
    if (area === VIEW) sheet.calcEngine?.clearSpills?.(sheet);
    const property = `${remove ? 'delete' : 'add'}${axis === 'row' ? 'Rows' : 'Columns'}`;
    if (emit) {
      const changing = sheet.axisInfo(axis, index, area, property, old, amount, amount, true);
      sheet._emit(axis === 'row' ? Events.RowChanging : Events.ColumnChanging, changing);
      if (changing.cancel) return;
      // TASK 134 battery 6 (`batt6.addRows`/`deleteRows`/`addColumns`/`deleteColumns`) and probe
      // `ThreadedCommentChangedInternal`: every row/column shift also announces the trial's
      // internal threaded-comment re-position pass (args: `sheet` and `sheetName` only).
      sheet._emit(Events.ThreadedCommentChangedInternal, { sheet: sheet, sheetName: sheet.sheetName });
    }
    const translate = (i: number) =>
      remove && i >= index && i < index + amount
        ? -1
        : i >= index + (remove ? amount : 0)
          ? i + (remove ? -amount : amount)
          : i;
    for (const [id, data] of sheet.areas) {
      if ((axis === 'row' ? sheet._rowLayout(id) : sheet._columnLayout(id)) !== layout) continue;
      data.cells.shift(axis, index, amount, remove);
      const styles = axis === 'row' ? data.rowStyles : data.colStyles;
      const next = new Map([...styles].map(([i, s]) => [translate(i), s] as const).filter(([i]) => i >= 0));
      if (axis === 'row') data.rowStyles = next;
      else data.colStyles = next;
      data.spans = data.spans.flatMap((span) => {
        const start = axis === 'row' ? span.row : span.col,
          size = axis === 'row' ? span.rowCount : span.colCount;
        let nextStart = start,
          nextSize = size;
        if (remove) {
          const end = start + size,
            removed = Math.max(0, Math.min(end, index + amount) - Math.max(start, index));
          nextSize -= removed;
          nextStart = start >= index + amount ? start - amount : start >= index ? index : start;
        } else if (index <= start) nextStart += amount;
        else if (index < start + size) nextSize += amount;
        if (nextSize <= 0) return [];
        return [
          new Range(
            axis === 'row' ? nextStart : span.row,
            axis === 'col' ? nextStart : span.col,
            axis === 'row' ? nextSize : span.rowCount,
            axis === 'col' ? nextSize : span.colCount,
          ),
        ];
      });
    }
    const meta = sheet.metadata.get(layout);
    if (meta)
      sheet.metadata.set(
        layout,
        new Map([...meta].map(([i, v]) => [translate(i), v] as const).filter(([i]) => i >= 0)),
      );
    layout.shift(index, amount, remove);
    if (layout === (axis === 'row' ? sheet.rows : sheet.cols)) {
      sheet.dirty.shift(axis, index, amount, remove);
      if (axis === 'row' && area === VIEW && trackChanges) {
        // TASK 132 (trial `t132-c1/c3`): a data-bound sheet splices the source array
        // with the row operation — inserting adds an empty record, deleting removes
        // the records, and `getDeletedRows` keeps reporting the removed live items.
        let removedRecords: Record<string, unknown>[] | undefined;
        if (Array.isArray(sheet.source)) {
          if (remove) removedRecords = sheet.source.splice(index, amount);
          else if (index <= sheet.source.length)
            sheet.source.splice(index, 0, ...Array.from({ length: amount }, () => ({} as Record<string, unknown>)));
        }
        noteRowChange(sheet, index, amount, remove);
        if (removedRecords) removedRecords.forEach((item, i) => sheet.deletedItems.set(index + i, item));
      }
      sheet.comments._shift(axis, index, amount, remove);
      sheet.threadedComments._shift(axis, index, amount, remove);
      if (axis === 'row') sheet.rowOutlines._shift(index, amount, remove);
      else sheet.columnOutlines._shift(index, amount, remove);
    }
    if (area === VIEW) sheet.tables._shift(axis, index, amount, remove, sheet._resizeShifting === true);
    if (emit) sheet.axisChanged(axis, index, area, property, old, amount, amount);
    else sheet.invalidateLayout();
    if (area === VIEW && !sheet._resizeShifting) shiftSheetReferences(sheet, axis, index, amount, remove);
    if (area === VIEW && sheet.calcEngine) sheet.calcEngine.adjustStructure?.(sheet, axis, index, amount, remove);
}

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
    if (storageType & StorageType.style) {
      if (col === -1)
        for (const r of data.rowStyles.keys()) if (range.contains(r, 0)) data.rowStyles.delete(r);
      if (row === -1)
        for (const c of data.colStyles.keys()) if (range.contains(0, c)) data.colStyles.delete(c);
      if (row === -1 && col === -1) data.defaultStyle = Object.assign(new Style(), { themeFont: 'Body' });
    }
    if (area === VIEW && storageType & StorageType.style && sheet.validationRecords.length)
      sheet._removeValidatorRanges(range);
    if (area === VIEW && storageType & StorageType.comment) {
      for (const comment of sheet.comments.all())
        if (range.contains(comment.rowIndex(), comment.colIndex()))
          sheet.comments.remove(comment.rowIndex(), comment.colIndex());
      sheet.threadedComments.clear(range);
    }
    if (storageType & StorageType.axis) {
      if (col === -1) {
        sheet._rowLayout(area).reset(range.row, range.rowCount);
        for (const r of sheet.axisMetadata('row', area).keys())
          if (r >= range.row && r < range.row + range.rowCount) sheet.axisMetadata('row', area).delete(r);
      }
      if (row === -1) {
        sheet._columnLayout(area).reset(range.col, range.colCount);
        for (const c of sheet.axisMetadata('col', area).keys())
          if (c >= range.col && c < range.col + range.colCount) sheet.axisMetadata('col', area).delete(c);
      }
    }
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

/**
 * TASK 136 (battery key copyTo-all / moveTo-all, `.probe/t136/batt2-official.json`): when the style
 * bit is set, the official writes the SOURCE CELL'S FULL cell style onto the target, including the
 * cell-level defaults it materialises for every copied cell: hAlign 3 (general), vAlign 0 (top),
 * themeFont "Body", imeMode 1. Cells copied with other bits keep no style record.
 */
function materializeCopyStyle(style: unknown): Style {
  const base = typeof style === 'string' ? Object.assign(new Style(), { parentName: style }) : style;
  const source = base instanceof Style ? base.clone() : Object.assign(new Style(), (base ?? {}) as object);
  if (source.hAlign === undefined || source.hAlign === null) source.hAlign = 3;
  if (source.vAlign === undefined || source.vAlign === null) source.vAlign = 0;
  if (source.themeFont === undefined || source.themeFont === null) source.themeFont = 'Body';
  if (source.imeMode === undefined || source.imeMode === null) source.imeMode = 1;
  return source;
}

/**
 * TASK 136 (battery key ui-paste-over-table, `.probe/t136/batt3-official.json`): when a transferred
 * value lands on a TABLE-BOUND data cell, the official writes it through the binding (the bound
 * array item changes) and the cell store keeps no literal value — only the materialised style.
 * Mirrors the bound-cell detection of `setCell`/setValue (TASK 132).
 */
function isBoundDataCell(sheet: Worksheet, row: number, col: number): boolean {
  const anySheet = sheet as unknown as {
    cellSource?: unknown; hasBoundValues?: boolean; source?: unknown[] | null;
    boundColumns?: Map<number, unknown>;
    tables: { _hasAny(): boolean; find(row: number, col: number): { _isBoundDataCell(row: number, col: number): boolean } | undefined };
  };
  if (anySheet.cellSource) return false;
  const table = anySheet.tables._hasAny() ? anySheet.tables.find(row, col) : undefined;
  if (table && anySheet.hasBoundValues && table._isBoundDataCell(row, col)) return true;
  if (anySheet.hasBoundValues && anySheet.source && row < anySheet.source.length && anySheet.boundColumns?.has(col)) return true;
  return false;
}

/**
 * TASK 136 (battery keys copyTo-cf-dv, ui-cross-sheet-paste, `.probe/t136/batt4-official.json`
 * `moveToDv`/`subBlockCopy`/`twoValidators`/`styleOnlyCopy`): data validation travels with the
 * STYLE bit. A validator-range portion inside the source block is added to the SAME validator
 * record shifted (copy) or cut out and re-added shifted (move); a shifted copy already covered by
 * the record's own ranges is skipped.
 */
function transferValidations(source: Worksheet, target: Worksheet, from: Range, deltaR: number, deltaC: number, move: boolean): void {
  type Hit = { validator: unknown; portions: Range[]; shifted: Range[] };
  const hits: Hit[] = [];
  for (const record of source.validationRecords) {
    let hit: Hit | undefined;
    for (const range of record.ranges) {
      const r1 = Math.max(range.row, from.row), c1 = Math.max(range.col, from.col);
      const r2 = Math.min(range.row + range.rowCount, from.row + from.rowCount), c2 = Math.min(range.col + range.colCount, from.col + from.colCount);
      if (r1 >= r2 || c1 >= c2) continue;
      const portion = new Range(r1, c1, r2 - r1, c2 - c1);
      const shifted = new Range(portion.row + deltaR, portion.col + deltaC, portion.rowCount, portion.colCount);
      if (!move && source === target && record.ranges.some((existing) => existing.contains(shifted.row, shifted.col, shifted.rowCount, shifted.colCount))) continue;
      hit = hit ?? { validator: record.validator, portions: [], shifted: [] };
      hit.portions.push(portion);
      hit.shifted.push(shifted);
    }
    if (hit) hits.push(hit);
  }
  if (!hits.length) return;
  if (move) for (const hit of hits) for (const portion of hit.portions) _setValidatorRecord(source, portion, null);
  for (const hit of hits) for (const shifted of hit.shifted) _setValidatorRecord(target, shifted, hit.validator as never);
}

export function transferRange(sheet: Worksheet, 
    fr: number,
    fc: number,
    tr: number,
    tc: number,
    rc: number,
    cc: number,
    option: number,
    move: boolean,
    // TASK 136 (battery keys ui-cut-styled vs copyTo-all): the PUBLIC copyTo/moveTo materialise the
    // cell style on the target; the official's internal CUT+paste path does NOT — it moves the raw
    // source style record as-is.
    materialize = true,
  ): void {
    // TASK 134 (trial probes `B.copyto_torow`, `B.copyto_topast`, `B.copyto_frompast`,
    // `B.copyto_colpast`, `copyTo_bothbad`, `to_rc0`): the trial validates the arguments
    // first — indexes (from row, to row, from column, to column) each in `[-1, count-1]`,
    // then the counts against what still fits from the farther start position; a
    // `from = -1` means the whole row/column run of the sheet (probe `to_fromneg1`).
    const sheetRows = sheet.getRowCount(),
      sheetCols = sheet.getColumnCount();
    const checkIndex = (label: string, value: number, limit: number): void => {
      if (!Number.isSafeInteger(value) || value < -1 || value >= limit)
        throw new Error(`Invalid ${label} index: ${value} (must be between -1 and ${limit - 1}).`);
    };
    checkIndex('from row', fr, sheetRows);
    checkIndex('to row', tr, sheetRows);
    checkIndex('from column', fc, sheetCols);
    checkIndex('to column', tc, sheetCols);
    const wholeColumns0 = fr === -1,
      wholeRows0 = fc === -1;
    const fitRc = wholeColumns0 ? sheetRows : rc,
      fitCc = wholeRows0 ? sheetCols : cc;
    const fitRowsMax = sheetRows - Math.max(fr === -1 ? 0 : fr, tr === -1 ? 0 : tr);
    if (!Number.isSafeInteger(fitRc) || fitRc < 1 || fitRc > fitRowsMax)
      throw new Error(`Invalid row count: ${fitRc} (must be between 1 and ${fitRowsMax}).`);
    const fitColsMax = sheetCols - Math.max(fc === -1 ? 0 : fc, tc === -1 ? 0 : tc);
    if (!Number.isSafeInteger(fitCc) || fitCc < 1 || fitCc > fitColsMax)
      throw new Error(`Invalid column count: ${fitCc} (must be between 1 and ${fitColsMax}).`);
    const wholeColumns = fr === -1,
      wholeRows = fc === -1;
    tr = Math.max(0, tr);
    tc = Math.max(0, tc);
    const from = new Range(fr, fc, rc, cc).normalized(sheet.rows.count, sheet.cols.count),
      target = new Range(tr, tc, from.rowCount, from.colCount),
      data = sheet.area();
    const flags: [keyof CellData, number][] = [
      ['value', CopyToOptions.value],
      ['formula', CopyToOptions.formula],
      ['style', CopyToOptions.style],
      ['validator', CopyToOptions.style],
      ['tag', CopyToOptions.tag],
      ['bindingPath', CopyToOptions.bindingPath],
      ['defaultValue', CopyToOptions.defaultValue],
      ['altText', CopyToOptions.altText],
      ['hyperlink', CopyToOptions.hyperlink],
    ];
    // TASK 134 (`boundCopy`): on a data-bound sheet the trial's value flag copies the
    // VIRTUAL value and writes it through the binding into the record — a physical cell
    // clone would silently keep the bound value.
    const boundWrite = (option & CopyToOptions.value) !== 0 && sheet.hasBoundValues === true;
    const oldValues = new Map<string, { r: number; c: number; value: unknown; formula: string | null }>();
    const remember = (r: number, c: number) => {
      const key = `${r}:${c}`;
      if (!oldValues.has(key))
        oldValues.set(key, { r, c, value: sheet.getValue(r, c), formula: sheet.getFormula(r, c) });
    };
    if (option & (CopyToOptions.value | CopyToOptions.formula))
      for (const [r, c] of data.cells.entries()) {
        if (target.contains(r, c) || (move && from.contains(r, c))) remember(r, c);
        if (from.contains(r, c)) remember(r - from.row + tr, c - from.col + tc);
      }
    const cells = [...data.cells.entries()]
      .filter(([r, c]) => from.contains(r, c))
      .map(([r, c, v]) => {
        const copy = clone(v);
        const source = v.hyperlink as JsonRecord | undefined;
        if (copy.hyperlink && source && Object.prototype.hasOwnProperty.call(source, '_fresh'))
          Object.defineProperty(copy.hyperlink, '_fresh', { value: true, enumerable: false, configurable: true });
        return [r, c, copy] as const;
      });
    // TASK 134 (`A.copy_span`): the trial copies every span that OVERLAPS the source
    // rectangle (the whole span, offset to the target), not only fully contained ones.
    const spans = data.spans.filter((s) => from.intersect(s.row, s.col, s.rowCount, s.colCount)).map(clone);
    const comments = sheet.comments
      .all()
      .filter((c) => from.contains(c.rowIndex(), c.colIndex()))
      .map((c) => c.toJSON());
    const threads = sheet.threadedComments
      .all()
      .filter((t) => from.contains(t.row(), t.col()))
      .map((t) => ({ row: t.row(), col: t.col(), json: t.toJSON() }));
    for (const [r, c, cell] of [...data.cells.entries()])
      if (target.contains(r, c) || (move && from.contains(r, c))) {
        for (const [key, flag] of flags)
          if (option & flag) delete cell[key];
        if (option & CopyToOptions.value) delete cell.formula;
        data.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
      }
    const boundWrites: [number, number, { value?: unknown }][] = [];
    for (const [r, c, cell] of cells) {
      const nr = r - from.row + tr,
        nc = c - from.col + tc;
      const dest = sheet.ensure(nr, nc);
      if (option & CopyToOptions.formula && cell.formula) delete dest.value;
      const sourceHyperlink = cell.hyperlink as JsonRecord | undefined;
      // TASK 136 (battery key ui-paste-over-table): bound target cells take the value through the
      // data source (via setValue), never as a cell-store literal.
      const bound = (option & CopyToOptions.value) !== 0 && isBoundDataCell(sheet, nr, nc);
      if (bound) boundWrites.push([nr, nc, cell]);
      // TASK 136b (probe `.probe/t136b/probe1.mjs` P1, P2 and `probe2.mjs` ui-cut-hl/ui-copy-hl):
      // the hyperlink flag MOVES the hyperlink on a move (the source loses it through the clearing
      // pass above) and keeps the source on a copy — also on the internal cut+paste path.
      for (const [key, flag] of flags)
        if (option & flag && cell[key] !== undefined && !(bound && (key === 'value' || key === 'formula')) && !(boundWrite && key === 'value'))
          Object.assign(dest, {
            [key]:
              key === 'formula' && !move
                ? sheet.calcEngine?.translateFormula
                  ? sheet.calcEngine.translateFormula(String(cell[key]), nr - r, nc - c)
                  : adjustFormula(String(cell[key]), nr - r, nc - c)
                : key === 'style' && materialize
                  ? materializeCopyStyle(cell[key])
                  : cell[key],
          });
      if (sourceHyperlink && dest.hyperlink && Object.prototype.hasOwnProperty.call(sourceHyperlink, '_fresh'))
        Object.defineProperty(dest.hyperlink, '_fresh', { value: true, enumerable: false, configurable: true });
      // TASK 136 / 136b (probe P5/P7 in `.probe/t136b/probe1.mjs`): with the style bit EVERY
      // target position of the block gets the materialised cell style — also a mapped source cell
      // that carries no style record and also when the value/formula bits are off.
      if (materialize && option & CopyToOptions.style) dest.style = materializeCopyStyle(cell.style);
      // TASK 136 (battery keys ui-cut-paste-follow/ui-cut-span): the raw CUT move gives every target
      // cell a (runtime-only) style instance — the trial's getStyle then reports an empty style; it
      // is never serialised (see styleToJSON dropping empty styles).
      if (!materialize && option & CopyToOptions.style && dest.style === undefined) {
        const bare = new Style();
        bare.font = '';
        dest.style = bare;
      }
      sheet.prune(nr, nc);
    }
    // TASK 136 (battery key ui-style-matrix, OFF dt.4.3 = style-only record): with the style bit
    // EVERY grid position of the block gets the materialised cell style, also positions whose
    // source was empty or covered by a merge.
    if (materialize && option & CopyToOptions.style) {
      const boundSet = new Set(boundWrites.map(([r, c]) => `${r}:${c}`));
      const written = new Set(cells.map(([r, c]) => `${r - from.row + tr}:${c - from.col + tc}`).filter((key) => !boundSet.has(key)));
      for (let r = 0; r < from.rowCount; r++)
        for (let c = 0; c < from.colCount; c++) {
          const nr = tr + r, nc = tc + c;
          if (written.has(`${nr}:${nc}`) || nr >= sheet.getRowCount() || nc >= sheet.getColumnCount()) continue;
          const source = data.cells.get(from.row + r, from.col + c);
          const dest = sheet.ensure(nr, nc);
          dest.style = materializeCopyStyle(source?.style ?? undefined);
          sheet.prune(nr, nc);
        }
    }
    if (option & CopyToOptions.style)
      for (const [styles, whole, start, end, destination] of [
        [data.colStyles, wholeColumns, from.col, from.col + from.colCount, tc],
        [data.rowStyles, wholeRows, from.row, from.row + from.rowCount, tr],
      ] as const)
        if (whole) {
          const source = [...styles]
            .filter(([i]) => i >= start && i < end)
            .map(([i, s]) => [i, clone(s)] as const);
          for (const i of styles.keys())
            if ((i >= destination && i < destination + end - start) || (move && i >= start && i < end))
              styles.delete(i);
          for (const [i, s] of source) styles.set(i - start + destination, s);
        }
    if (option & CopyToOptions.span) {
      data.spans = data.spans.filter(
        (s) => !target.intersect(s.row, s.col, s.rowCount, s.colCount) && !(move && from.containsRange(s)),
      );
      for (const s of spans) data.spans.push(s.offset(tc - from.col, tr - from.row));
      // TASK 136 (battery key ui-cut-span): the raw CUT move also materialises runtime cell objects
      // under the moved spans — the trial's getStyle reports the (unserialised) empty style there.
      if (!materialize)
        for (const s of spans) {
          const nr = s.row + tr - from.row, nc = s.col + tc - from.col;
          for (let i = 0; i < s.rowCount; i++)
            for (let j = 0; j < s.colCount; j++) {
              if (i || j) {
                const dest = sheet.ensure(nr + i, nc + j);
                if (dest.style === undefined) {
                  const bare = new Style();
                  bare.font = '';
                  dest.style = bare;
                }
              }
            }
        }
    }
    // TASK 136b (probes P3/P5/P6 in `.probe/t136b/probe1.mjs`): data validation travels with the
    // STYLE bit, conditional formats with the CONDITIONALFORMAT bit — a copy or move that carries
    // the style bit but not the conditional-format bit leaves every rule where it is.
    if (option & CopyToOptions.style)
      transferValidations(sheet, sheet, from, tr - from.row, tc - from.col, move);
    if (option & CopyToOptions.conditionalFormat)
      sheet.conditionalFormats._transferRules(from, tr - from.row, tc - from.col, move);
    // TASK 136b: the TASK 134 `styleMap` loop and the TASK 136 materialise loop above are the
    // same feature measured on the official twice. The fresh probe (`.probe/t136b/probe1.mjs`,
    // P7) shows the target style carries the cell-level defaults (hAlign 3 / vAlign 0 /
    // themeFont Body / imeMode 1) over a style-only copy too, so the materialise loop is the
    // correct one and the plain-clone loop is dropped (it also ran AFTER the source cells were
    // cleared on a move, which erased the raw style record on the cut+paste path).
    if (boundWrite) {
      // TASK 134 (`boundCopy`): read the VIRTUAL value of every source cell and write it
      // through the binding onto the target (the trial's copy changes the record field).
      sheet.suspendCalcService();
      try {
        for (let r = from.row; r < from.row + from.rowCount; r++)
          for (let c = from.col; c < from.col + from.colCount; c++) {
            const v = sheet.getValue(r, c);
            if (v === null || v === undefined) continue;
            sheet.setValue(tr + r - from.row, tc + c - from.col, v);
          }
      } finally {
        sheet.resumeCalcService();
      }
    }
    if (option & CopyToOptions.comment) {
      for (const c of sheet.comments.all())
        if (
          target.contains(c.rowIndex(), c.colIndex()) ||
          (move && from.contains(c.rowIndex(), c.colIndex()))
        )
          sheet.comments.remove(c.rowIndex(), c.colIndex());
      for (const raw of comments) {
        const c = new Comment();
        c.fromJSON(raw);
        sheet.comments.set(Number(raw.rowIndex) - from.row + tr, Number(raw.colIndex) - from.col + tc, c);
      }
      for (const t of sheet.threadedComments.all())
        if (target.contains(t.row(), t.col()) || (move && from.contains(t.row(), t.col())))
          sheet.threadedComments.remove(t.row(), t.col());
      for (const t of threads) {
        const thread = sheet.threadedComments.add(t.row - from.row + tr, t.col - from.col + tc);
        thread?.fromJSON(t.json);
      }
    }
    // TASK 136 (battery key ui-paste-over-table): values that landed on bound data cells go through
    // the data source (setValue owns the binding semantics: no literal is stored in the cell store).
    for (const [nr, nc, cell] of boundWrites) if (cell.value !== undefined) sheet.setValue(nr, nc, cell.value);
    sheet.suspendCalcService();
    try {
      if (move) sheet.calcEngine?.moveRange?.(sheet, from.row, from.col, tr, tc, from.rowCount, from.colCount);
      for (const { r, c, value, formula: oldFormula } of oldValues.values()) {
        const next = sheet.getValue(r, c);
        if (!Object.is(value, next) || oldFormula !== sheet.getFormula(r, c))
          sheet.markDirty(r, c, value, next);
        // TASK 114: queue the RAW stored (canonical English) formula — `getFormula` renders the
        // active language package's localized text, which the registration must never compile.
        const formula = sheet._getFormula(r, c);
        if (formula) sheet.queueCalc({ kind: 'formula', row: r, col: c, formula });
        else sheet.queueCalc({ kind: 'value', row: r, col: c, value: next });
      }
    } finally {
      sheet.resumeCalcService();
    }
    sheet.batch.invalidate();
}

/**
 * TASK 136 (battery key ui-cross-sheet-paste, `.probe/t136/batt3-official.json`): an internal
 * copy/cut pasted onto ANOTHER sheet keeps the clipboard block as a rich transfer — the official
 * carries the formulas over (`A1*3` stays a formula at the same relative offset) together with the
 * styles (materialised like copyTo), spans and comments, and the cut clears the source range.
 */
export function transferRangeCross(source: Worksheet, from: Range, target: Worksheet, tr: number, tc: number, option: number, move: boolean, materialize = true): void {
  const sdata = source.area(), tdata = target.area();
  const dr = tr - from.row, dc = tc - from.col;
  const toRange = new Range(tr, tc, from.rowCount, from.colCount);
  const flags: [keyof CellData, number][] = [
    ['value', CopyToOptions.value],
    ['formula', CopyToOptions.formula],
    ['style', CopyToOptions.style],
    ['validator', CopyToOptions.style],
    ['tag', CopyToOptions.tag],
    ['bindingPath', CopyToOptions.bindingPath],
    ['defaultValue', CopyToOptions.defaultValue],
    ['altText', CopyToOptions.altText],
    ['hyperlink', CopyToOptions.hyperlink],
  ];
  for (const [r, c, cell] of [...tdata.cells.entries()]) {
    if (!toRange.contains(r, c)) continue;
    for (const [key, flag] of flags) if (option & flag) delete cell[key];
    if (option & CopyToOptions.value) delete cell.formula;
    tdata.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
  }
  if (option & CopyToOptions.span) tdata.spans = tdata.spans.filter((sp) => !toRange.intersect(sp.row, sp.col, sp.rowCount, sp.colCount));
  if (option & CopyToOptions.comment)
    for (const cm of target.comments.all()) if (toRange.contains(cm.rowIndex(), cm.colIndex())) target.comments.remove(cm.rowIndex(), cm.colIndex());
  const touched: [number, number][] = [];
  const boundWrites: [number, number, { value?: unknown }][] = [];
  for (const [r, c, cell] of [...sdata.cells.entries()]) {
    if (!from.contains(r, c)) continue;
    const nr = r + dr, nc = c + dc;
    const dest = target.ensure(nr, nc);
    const bound = (option & CopyToOptions.value) !== 0 && isBoundDataCell(target, nr, nc);
    if (bound) boundWrites.push([nr, nc, cell]);
    for (const [key, flag] of flags)
      if (option & flag && cell[key] !== undefined && !(bound && (key === 'value' || key === 'formula')))
        Object.assign(dest, {
          [key]:
            key === 'formula'
              ? target.calcEngine?.translateFormula
                ? target.calcEngine.translateFormula(String(cell[key]), dr, dc)
                : adjustFormula(String(cell[key]), dr, dc)
              : key === 'style' && materialize
                ? materializeCopyStyle(cell[key])
                : cell[key],
        });
    if (materialize && option & CopyToOptions.style) dest.style = materializeCopyStyle(cell.style);
    target.prune(nr, nc);
    touched.push([nr, nc]);
  }
  if (materialize && option & CopyToOptions.style) {
    const boundSet = new Set(boundWrites.map(([r, c]) => `${r}:${c}`));
    const written = new Set(touched.map(([r, c]) => `${r}:${c}`).filter((key) => !boundSet.has(key)));
    for (let r = 0; r < from.rowCount; r++)
      for (let c = 0; c < from.colCount; c++) {
        const nr = tr + r, nc = tc + c;
        if (written.has(`${nr}:${nc}`) || nr >= target.getRowCount() || nc >= target.getColumnCount()) continue;
        const source = sdata.cells.get(from.row + r, from.col + c);
        const dest = target.ensure(nr, nc);
        dest.style = materializeCopyStyle(source?.style ?? undefined);
        target.prune(nr, nc);
        touched.push([nr, nc]);
      }
  }
  if (option & CopyToOptions.span)
    for (const sp of sdata.spans) if (from.intersect(sp.row, sp.col, sp.rowCount, sp.colCount)) tdata.spans.push(sp.offset(dc, dr));
  if (option & CopyToOptions.comment)
    for (const cm of source.comments.all()) {
      if (!from.contains(cm.rowIndex(), cm.colIndex())) continue;
      const raw = cm.toJSON();
      const c = new Comment();
      c.fromJSON(raw);
      target.comments.set(Number(raw.rowIndex) + dr, Number(raw.colIndex) + dc, c);
    }
  // TASK 136 / 136b (battery key ui-cross-sheet-paste, probes P3/P5/P6): validators follow the
  // style bit, conditional formats the conditionalFormat bit.
  if (option & CopyToOptions.style)
    transferValidations(source, target, from, dr, dc, move);
  if (option & CopyToOptions.conditionalFormat)
    source.conditionalFormats._transferRules(from, dr, dc, move, target.conditionalFormats);
  const cleared: [number, number][] = [];
  if (move) {
    for (const [r, c, cell] of [...sdata.cells.entries()]) {
      if (!from.contains(r, c)) continue;
      for (const [key, flag] of flags) if (option & flag) delete cell[key];
      if (option & CopyToOptions.value) delete cell.formula;
      sdata.cells.set(r, c, Object.keys(cell).length ? cell : undefined);
      cleared.push([r, c]);
    }
    if (option & CopyToOptions.span) sdata.spans = sdata.spans.filter((sp) => !from.containsRange(sp));
    if (option & CopyToOptions.comment)
      for (const cm of source.comments.all()) if (from.contains(cm.rowIndex(), cm.colIndex())) source.comments.remove(cm.rowIndex(), cm.colIndex());
  }
  // TASK 136 (battery key ui-paste-over-table): bound target values write through the data source.
  for (const [nr, nc, cell] of boundWrites) if (cell.value !== undefined) target.setValue(nr, nc, cell.value);
  target.suspendCalcService();
  try {
    for (const [r, c] of touched) {
      const formula = target._getFormula(r, c);
      if (formula) target.queueCalc({ kind: 'formula', row: r, col: c, formula });
      else target.queueCalc({ kind: 'value', row: r, col: c, value: target.getValue(r, c) });
    }
  } finally {
    target.resumeCalcService();
  }
  if (move) {
    source.suspendCalcService();
    try {
      for (const [r, c] of cleared) source.queueCalc({ kind: 'value', row: r, col: c, value: source.getValue(r, c) });
    } finally {
      source.resumeCalcService();
    }
  }
  target.batch.invalidate();
  if (move) source.batch.invalidate();
}

export function snapshotRanges(sheet: Worksheet, ranges: Range[]): () => void {    const data = sheet.area(), contains = (row: number, col: number) => ranges.some(range => range.contains(row, col));
    const cells = [...data.cells.entries()].filter(([row, col]) => contains(row, col)).map(([row, col, cell]) => [row, col, clone(cell)] as const);
    const spans = data.spans.filter(span => ranges.some(range => range.intersect(span.row, span.col, span.rowCount, span.colCount))).map(clone);
    const notes = sheet.comments.all().filter(note => contains(note.rowIndex(), note.colIndex())).map(note => note.toJSON());
    const threads = sheet.threadedComments.all().filter(thread => contains(thread.row(), thread.col())).map(thread => ({ row: thread.row(), col: thread.col(), json: thread.toJSON() }));
    return () => {
      const old = new Map<string, { row: number; col: number; value: unknown }>();
      for (const [row, col, cell] of data.cells.entries()) if (contains(row, col)) {
        old.set(`${row}:${col}`, { row, col, value: cell.value }); data.cells.set(row, col, undefined);
      }
      for (const [row, col, cell] of cells) {
        if (!old.has(`${row}:${col}`)) old.set(`${row}:${col}`, { row, col, value: undefined });
        data.cells.set(row, col, clone(cell));
      }
      data.spans = data.spans.filter(span => !ranges.some(range => range.intersect(span.row, span.col, span.rowCount, span.colCount))).concat(spans.map(clone));
      for (const note of sheet.comments.all()) if (contains(note.rowIndex(), note.colIndex())) sheet.comments.remove(note.rowIndex(), note.colIndex());
      for (const raw of notes) { const note = new Comment(); note.fromJSON(raw); sheet.comments.set(note.rowIndex(), note.colIndex(), note); }
      for (const thread of sheet.threadedComments.all()) if (contains(thread.row(), thread.col())) sheet.threadedComments.remove(thread.row(), thread.col());
      for (const t of threads) { const thread = sheet.threadedComments.add(t.row, t.col); thread?.fromJSON(t.json); }
      for (const { row, col, value } of old.values()) {
        const next = sheet.getValue(row, col);
        if (!Object.is(value ?? null, next)) { sheet.markDirty(row, col, value, next); sheet._emit(Events.ValueChanged, { sheet: sheet, sheetName: sheet.name(), row, col, oldValue: value ?? null, newValue: next }); }
        const formula = sheet._getFormula(row, col); // TASK 114: raw canonical text (see transferRange)
        if (formula) sheet.queueCalc({ kind: 'formula', row, col, formula }); else sheet.queueCalc({ kind: 'value', row, col, value: next });
      }
      sheet.invalidateLayout();
    };
}
