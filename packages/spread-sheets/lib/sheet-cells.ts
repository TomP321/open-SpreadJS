/**
 * Cell content plumbing for `Worksheet`: text get/set, formulas, array
 * formulas, the recalculation queue, data binding, hyperlinks, table
 * auto-expansion, sheet naming/protection, custom names, dirty bookkeeping
 * and the CellChanged/RowChanged/ColumnChanged emitters. Bodies moved out of
 * `worksheet.ts` unchanged (`this` renamed to the `sheet` parameter; methods
 * whose API returns `this` return the sheet and the class-side delegator
 * casts). `getValue`/`setValue` live here too as `_getValue`/`_setValue`;
 * the class-side methods stay tiny delegators and the cell stores
 * (`sheet.areas` / `CellStore`) are untouched.
 */
import { CellBindingSource, getPath, setPath } from './features/binding.ts';
import { applyMask, type MaskOptions } from './features/input-mask.ts';
import { storedAutoFormatter } from './auto-format.ts';
import { CellStore } from './structures.ts';
import { assertCustomFunction } from './calc/functions-api.ts';
import { INVALID_CUSTOM_NAME, assertCustomName, assertNameFormula, normalizeNameFormula } from './calc/custom-names.ts';
import { formulaToExpression } from './calc/api.ts';
import { CellRange, adjustFormula } from './range.ts';

import { GC } from './generated/enums.ts';
import { clone, NameInfo, Range, Style } from './primitives.ts';
import { Events, type EventInfo } from './events.ts';
import { applyFormatter, parseWithFormatter } from './formatter.ts';
import { list, object, type JsonRecord } from './serialization.ts';
import { RowFilterBase } from './features/filters.ts';
import { captureBoundOriginal } from './sheet-state.ts';
import { columnLabel } from './rendering-geometry.ts';
import { hashSheetPassword, isRealPasswordVerifier, verifySheetPassword } from './protection.ts';
import type { WorkbookHost, Worksheet } from './worksheet.ts';
import type { ICalcEngine } from './calc.ts';
import type { CellsInfo, FormulaInfo } from './calc/engine-introspect.ts';
import { type AreaData, type CellData, type DirtyCell, coordinate, count, outOfBounds, _deferWorksheetDataChanged } from './sheet-common.ts';

const { SheetArea, ValueType } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function getText(sheet: Worksheet, row: number, col: number, area = VIEW): string {
    if (sheet.options.showFormulas && sheet.getFormula(row, col, area))
      return '=' + sheet.getFormula(row, col, area);
    const value = sheet.getValue(row, col, area);
    if (value == null) {
      // TASK 132 (trial `t132-b1/b4b`): a header cell answers its default label —
      // the column letters / row numbers, whatever the sheet's row/column counts.
      if (area === SheetArea.colHeader) return columnLabel(Math.max(0, col));
      // TASK 132 (trial `t132-q1/q5`): the row labels answer only in column 0 of the
      // row-header area; the rest of the area reads as empty (getValue answers null).
      if (area === SheetArea.rowHeader) return col === 0 ? String(Math.max(0, row) + 1) : '';
      return '';
    }
    if (value === 0 && !sheet.options.showZeros) return '';
    if (value && typeof value === 'object' && 'richText' in value)
      return list(value.richText)
        .map((x) => String(object(x).text ?? ''))
        .join('');
    const formatter = sheet.getFormatter(row, col, area);
    // TASK 138 (`e-type-*-commit`, Windows): a typed value's cached automatic format paints the cell
    // (measured: `50%` -> `getText() === '50%'`) while `getFormatter()` keeps answering the plain
    // cascade value — so the fallback lives in the text path, not in the formatter getter.
    const auto = !formatter && area === VIEW ? storedAutoFormatter(sheet, row, col) : undefined;
    return applyFormatter(auto ?? formatter, value);
}

export function setText(sheet: Worksheet, row: number, col: number, value: string, area = VIEW): void {
    const formatter = sheet.getFormatter(row, col, area);
    const parsed = parseWithFormatter(formatter, value, true); // TASK 134 `setText_date`: setText parses like the trial (number only on General)
    sheet.setValue(row, col, parsed ?? value, area);
}

/**
 * TASK 155 item 1: read a committed cell TEXT the way the trial's editor does — mask first, then
 * the cell's formatter (a General cell parses dates, percent/currency/grouped numbers, booleans),
 * falling back to the raw text when nothing parses. Shared by the interactive editor
 * (`interaction.parseText`) and the `editCell` command's `autoFormat` path; `setText` is the
 * deliberately stricter API path (TASK 134: percent/currency/paren text stays a string there).
 */
export function parseEditText(sheet: Worksheet, row: number, col: number, text: string, area = VIEW): unknown {
    const mask = sheet.getActualStyle(row, col, area).mask as MaskOptions | undefined;
    if (mask?.pattern) return applyMask(text, mask);
    if (!text) return null;
    const format = sheet.getFormatter(row, col, area);
    return parseWithFormatter(format, text, false) ?? text;
}

export function setFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    value: string | null,
    area = VIEW,
    /**
     * `true` for internal replays that carry the STORED (canonical English) text (paste/undo
     * round trips of raw store values). The public call keeps `false` and parses with the
     * active calc language package, so user input may be localized.
     */
    canonicalParse = false,
): void {
    if (outOfBounds(sheet, row, col, area)) return; // TASK 134 `setFormula_oob`/`setFormula_neg`: trial does not throw, writes nothing
    if (sheet.options.isProtected && sheet.getActualStyle(row, col, area).locked !== false) return;
    let stored = value ? value.replace(/^=/, '') : null;
    let parsedAst: import('./calc/parser.ts').AstNode | undefined;
    let parsedR1c1: boolean | undefined;
    if (stored && sheet.calcEngine?.parseFormula && area === VIEW) {
      const original = stored;
      const canonical = canonicalParse
        ? sheet.calcEngine.parseFormulaText?.(sheet, stored, sheet.calcEngine.isR1C1?.() ?? false, undefined) ??
          sheet.calcEngine.parseFormula(sheet, row, col, stored)
        : sheet.calcEngine.parseFormula(sheet, row, col, stored);
      if (canonical !== undefined) {
        stored = canonical;
        const last = sheet.calcEngine.lastParsed;
        if (last && last.text === original && (canonicalParse ? last.language === undefined : true)) {
          parsedAst = last.ast;
          parsedR1c1 = last.r1c1;
        }
      }
    }
    const cell = sheet.ensure(row, col, area),
      old = cell.formula ?? null,
      oldValue = cell.value;
    if (old === stored) {
      // Re-setting the same text still re-creates the trial's formula model: a
      // custom function removed in the meantime is no longer bound to the cell,
      // so it answers `#NAME?` again. The stored value and the spill output stay.
      if (stored && area === VIEW) sheet.calcEngine?.rebindFormula?.(sheet, row, col);
      return;
    }
    if (stored) {
      cell.formula = stored;
      delete cell.value;
    } else {
      delete cell.formula;
    }
    sheet.prune(row, col, area);
    if (area === VIEW) sheet.markDirty(row, col, oldValue, cell.value ?? null);
    sheet.queueCalc({
      kind: 'formula',
      row,
      col,
      formula: cell.formula ?? null,
      ast: parsedAst,
      r1c1: parsedR1c1,
      fresh: old === null,
    });
    sheet.changed(row, col, area, 'formula', old, value);
}

export function setArrayFormula(sheet: Worksheet,
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    value: string,
    area = VIEW,
  ): void {
    coordinate(row);
    coordinate(col);
    count(rowCount);
    count(colCount);
    if (!rowCount || !colCount) throw new RangeError('Array formula range must be non-empty');
    sheet.suspendCalcService();
    try {
      sheet.setFormula(row, col, value, area);
      if (area === VIEW) {
        const cell = sheet.ensure(row, col, area);
        cell.arrayFormula = { rowCount, colCount };
        // TASK 134 probe `p.arraydelete2`: the trial protects array-formula ranges from
        // structural cuts (`_intersectsArray` in sheet-shifts).
        sheet._hasArrayFormulas = true;
        sheet.calcEngine?.formulaChanged?.(sheet, row, col, cell.formula ?? null);
      }
    } finally {
      sheet.resumeCalcService();
    }
}

export function _setCalculatedValue(sheet: Worksheet, row: number, col: number, value: unknown, area = VIEW): void {
    const data = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache : sheet.area(area);
    // A computed value replaces the stored cell value, so in the plain
    // (unbound, no data-range overlay) case the store already holds exactly
    // what `getValue` would return; reading it directly skips the full public
    // read path per recalculated cell.
    const direct = area === VIEW && !sheet.hasBoundValues && !sheet._dataRangesActive && !sheet.extraJSON.dataRanges;
    const oldValue = direct ? data.cells.getValue(row, col) ?? null : sheet.getValue(row, col, area);
    let target = data.cells.get(row, col);
    if (!target) data.cells.set(row, col, (target = {}));
    target.value = value;
    if (area === VIEW) sheet.dirty.update(row, col, value);
    if (!Object.is(oldValue, value)) {
      sheet.parent?._renderer()?.invalidateCell(row, col);
      // TASK 134 battery 6 (`batt6.setFormula`, `batt6b.setArray`): recalculated cells announce
      // themselves on the trial as `RangeChanged` with `evaluateFormula` (action 6), grouped
      // per column run and flushed with the calculation batch — not as `ValueChanged`.
      if (area === VIEW && (sheet._hasAnyListener(Events.RangeChanged) || sheet.parent?._hasEvent(Events.RangeChanged)))
        (sheet._calcRangeChanges ??= []).push({ row, col });
      sheet.batch.invalidate();
    }
}

export function queueCalc(sheet: Worksheet, change: {
    kind: 'formula' | 'value';
    row: number;
    col: number;
    formula?: string | null;
    value?: unknown;
    ast?: import('./calc/parser.ts').AstNode;
    r1c1?: boolean;
  }): void {
    if (!sheet.calcEngine) return;
    if (change.kind !== 'formula' && (sheet.batch.calc > 0 || sheet.parent?._isCalcSuspended())) {
      const batch = sheet.batch;
      if (batch.calcBulk) {
        // Past the bulk threshold, plain-value notifications are dropped (the
        // flush recomputes every formula instead); cells that still carry a
        // formula must keep their notification so a value write over a
        // formula cell can remove the registration on the flush.
        const existing = cell(sheet, change.row, change.col);
        if (!existing?.formula && !existing?.arrayFormula) {
          sheet.calcEngine.detachSpillCell?.(sheet, change.row, change.col, true);
          return;
        }
      } else if (++batch.calcBulkCount > CALC_QUEUE_BULK_THRESHOLD) batch.calcBulk = true;
    }
    sheet.calcQueue.set(`${change.row}:${change.col}`, change);
    if (!sheet.batch.calc && !sheet.parent?._isCalcSuspended()) sheet.flushCalc();
}

export const CALC_QUEUE_BULK_THRESHOLD = 8192;

export function flushCalc(sheet: Worksheet, all = false): void {
    if (sheet.batch.calc || sheet.parent?._isCalcSuspended()) return;
    const bulk = sheet.batch.calcBulk;
    sheet.batch.calcBulk = false;
    sheet.batch.calcBulkCount = 0;
    const queue = [...sheet.calcQueue.values()];
    sheet.calcQueue.clear();
    if (!sheet.calcEngine) return;
    for (const change of queue)
      if (change.kind === 'formula') {
        // Keep the plain 4-argument call shape when there is no write-side
        // hint to hand over (a mock engine in the unit suite pins it).
        if (change.ast && change.r1c1 !== undefined)
          sheet.calcEngine.formulaChanged(
            sheet,
            change.row,
            change.col,
            change.formula ?? null,
            change.ast,
            change.r1c1,
            change.fresh === true,
          );
        else if (change.fresh)
          sheet.calcEngine.formulaChanged(sheet, change.row, change.col, change.formula ?? null, undefined, undefined, true);
        else sheet.calcEngine.formulaChanged(sheet, change.row, change.col, change.formula ?? null);
      } else sheet.calcEngine.valueChanged?.(sheet, change.row, change.col, change.value);
    // Work the calculation service queued while it was suspended - a changed
    // external-workbook value pushes cells straight into the engine queue - runs
    // on the resume, like the trial (probe item `ext-suspend`).
    if (queue.length || all || bulk || sheet.calcEngine.hasPendingWork?.()) sheet.calcEngine.recalculate(sheet, all || bulk);
    _emitCalcRangeChanges(sheet);
}

/**
 * TASK 134 battery 6 (`batt6b.setArray`, `batt6.setFormula`): the trial announces a
 * recalculation burst as one `RangeChanged` per contiguous column run
 * (`evaluateFormula` action), not per cell and not as `ValueChanged`.
 */
export function _emitCalcRangeChanges(sheet: Worksheet): void {
    const changes = sheet._calcRangeChanges;
    if (!changes || !changes.length) {
      if (changes) changes.length = 0;
      return;
    }
    sheet._calcRangeChanges = [];
    changes.sort((a, b) => a.col - b.col || a.row - b.row);
    const action = GC.Spread.Sheets.RangeChangedAction.evaluateFormula;
    for (let i = 0; i < changes.length;) {
      const col = changes[i].col;
      let rowCount = 1;
      while (i + rowCount < changes.length && changes[i + rowCount].col === col && changes[i + rowCount].row === changes[i].row + rowCount) rowCount++;
      const changedCells = changes.slice(i, i + rowCount).map((c) => ({ row: c.row, col: c.col, sheetArea: VIEW }));
      sheet._emit(Events.RangeChanged, {
        sheet: sheet,
        sheetName: sheet.sheetName,
        row: changes[i].row,
        col,
        rowCount,
        colCount: 1,
        changedCells,
        action,
        isUndo: sheet.parent?._isUndoing() ?? false,
      });
      i += rowCount;
    }
}

export function getArray(sheet: Worksheet, row: number, col: number, rowCount: number, colCount: number, getFormula = false): unknown[][] {
    count(rowCount);
    count(colCount);
    // TASK 134 (`B.ga_neg`, `B.ga_oob_rows`, `B.ga_oob_cols`): the trial CLAMPS to the
    // sheet's row/column count (never throws for out-of-sheet coordinates; a negative
    // start answers an empty array).
    if (!Number.isSafeInteger(row) || !Number.isSafeInteger(col) || row < 0 || col < 0) return [];
    const rows = Math.max(0, Math.min(rowCount, sheet.getRowCount() - row));
    const cols = Math.max(0, Math.min(colCount, sheet.getColumnCount() - col));
    return Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) =>
        getFormula ? sheet.getFormula(row + r, col + c) : sheet.getValue(row + r, col + c),
      ),
    );
}

export function setArray(sheet: Worksheet, row: number, col: number, array: unknown[], setFormula = false): void {
    sheet.suspendCalcService();
    sheet.suspendPaint();
    try {
      // TASK 107: the trial also accepts a FLAT array — every element becomes a row of one cell
      // written downward (`setArray(14, 1, ['one','two','three'])` fills 15B, 16B and 17B).
      // Ours threw `values?.forEach is not a function` on that input.
      const rows: unknown[][] = Array.isArray(array) && array.length > 0 && !array.some((entry) => Array.isArray(entry))
        ? array.map((value) => [value])
        : (array as unknown[][]);
      rows.forEach((values, r) =>
        values?.forEach((value, c) => {
          if (setFormula) sheet.setFormula(row + r, col + c, value == null ? null : String(value));
          else sheet.setValue(row + r, col + c, value);
        }),
      );
    } finally {
      sheet.resumeCalcService();
      sheet.resumePaint();
    }
}

export function setDataSource(sheet: Worksheet, data: Record<string, unknown>[] | CellBindingSource | null, reset?: boolean): void {
    // TASK 134 (`batt6.setDataSource`): the trial reports the composite rebind as one
    // `WorksheetDataChanged` of type `count`; the internal row/column resizes are folded in.
    _deferWorksheetDataChanged(sheet, true);
    try {
    setDataSourceInner(sheet, data, reset);
    } finally {
      _deferWorksheetDataChanged(sheet, false);
    }
}

function setDataSourceInner(sheet: Worksheet, data: Record<string, unknown>[] | CellBindingSource | null, reset?: boolean): void {
    if (data) sheet.hasBoundValues = true;
    sheet.cellSource = data instanceof CellBindingSource ? data : undefined;
    if (sheet.cellSource) { sheet.source = null; sheet.tables.all().forEach(t => t._refreshBinding()); sheet.batch.invalidate(); sheet.recalcAll(); return; }
    if (data !== null && !Array.isArray(data) && !(data instanceof CellBindingSource)) {
      // TASK 132 (trial `t132-q3`) + TASK 140 RE-MEASUREMENT (probe `.probe/t140/dsobj3.mjs`,
      // matrix A1-A5/B1-B8/C1-C5/D1-D3 both sides; battery keys `t132-batt3.q3.badPath`,
      // `t132-batt.cbErr2`): the trial's object-source state machine is purely identity based —
      // the FIRST bind of a plain object STORES it and throws `The data source is not supported!`
      // whatever the second argument is (unknown path, valid path, empty string, array);
      // re-binding the SAME object afterwards is a silent no-op whatever the path (`A2_badPath`,
      // `C3_obj2again` answer `ok`), and a bind that installs an ARRAY source or `null` drops the
      // stored object, so the same object throws again (`B5_fifthSameObj`, `D3_objagain`).
      // `getDataSource()` answers the object in every case; nothing is generated (values null,
      // letter headers, rowCount untouched) and only cell-level setBindingPath resolves.
      // Residual (not reproduced, `.probe/t140/dsobj4.mjs` A2): over an existing ARRAY source the
      // trial keeps the bound column headers ('id','nm') while the values are dropped; ours falls
      // back to 'A','B','C'. Error-path only, and the trial is inconsistent there (its row count
      // resets to the 200 default only when an object was stored before the array bind).
      if (sheet.objectSource === data) return;
      sheet.objectSource = data as object;
      // The trial's `B5_fifthSameObj`/`C4_ds`: a rejected object bind clears the array source that
      // a previous bind had installed (getDataSource answers the object).
      sheet.source = null;
      throw new Error('The data source is not supported!');
    }
    // TASK 132 (trial probes `t132-x1/x2/y1/y3/y4`): the row count follows the data
    // length whatever `reset` says. Default/`true` clears the bindings and regenerates
    // them from the data keys when autoGenerateColumns is on; an explicit `true` forces
    // regeneration even with the flag off and flips it back on. `false` keeps bindings.
    sheet.source = data as Record<string, unknown>[] | null;
    // TASK 140 (probe `.probe/t140/dsobj3.mjs` B4→B5, D2→D3): a bind that installs an array
    // source — or `null` — leaves the "already bound" state, so binding the previously rejected
    // object again throws once more.
    sheet.objectSource = undefined;
    if (Array.isArray(data)) {
      sheet.setRowCount(data.length);
      const keys = Object.keys(data[0] ?? {}).map((name) => ({ name }));
      if (reset === false) {
        if (sheet.autoGenerateColumns && !sheet.boundColumns.size) sheet.bindColumns(keys);
      } else if (sheet.autoGenerateColumns || reset === true) {
        sheet.bindColumns(keys);
        if (reset === true) sheet.autoGenerateColumns = true;
      } else {
        // autoGenerateColumns off and `reset` omitted: columns bound earlier with bindColumns are KEPT
        // (supervisor probe on the trial: autoGenerateColumns = false; bindColumns([b, a]); setDataSource(data)
        // shows [[2, 1], [5, 4]] under the headers "B!", "a" — the pattern most apps use).
        sheet.loadBinding();
      }
    } else {
      // Trial `t132-r3`: unbinding drops the bindings (headers fall back to their
      // default labels) but keeps the row/column counts.
      sheet.objectSource = undefined;
      sheet.boundColumns.clear();
      sheet.loadBinding();
    }
    // TASK 132: bound cell values are virtual (trial `t132-g4`: a bound sheet's
    // toJSON carries no cell data, not even for edited cells), so unbinding has no
    // stored cells to take with it.
}

/** IColumn binding record (`IColumn`/`IColumnBindingInfo` in the contract). */
export interface SheetColumnBinding {
  name: string;
  displayName?: string;
  formatter?: string;
  cellType?: unknown;
  visible?: boolean;
  size?: number | string;
  value?: (item: unknown) => unknown;
}

/** The value a bound column shows for a record (TASK 132 trial `t132-b5`). */
export function boundValue(sheet: Worksheet, row: number, column: SheetColumnBinding): unknown {
    const record = sheet.source?.[row];
    if (record === undefined) return null;
    if (typeof column.value === 'function') return column.value(record) ?? null;
    return getPath(record, column.name) ?? null;
}

export function bindColumns(sheet: Worksheet, columns: SheetColumnBinding[]): void {
    sheet.boundColumns.clear(); columns.forEach((column, index) => sheet.boundColumns.set(index, column));
    sheet.setColumnCount(columns.length); sheet.loadBinding();
}

export function loadBinding(sheet: Worksheet): void {
    sheet.suspendPaint(); sheet.suspendDirty();
    try {
      for (const [col, column] of sheet.boundColumns) {
        if (col >= sheet.getColumnCount()) continue;
        // Trial `t132-s2b`: a hidden bound column takes width 0 (its binding `size`
        // is kept for serialization); string sizes (`'1*'`, `'auto'`) are ignored.
        if (column.visible === false) {
          // The layout keeps the binding size; a hidden column only reports width 0
          // (`AxisLayout.size`), like the trial (probe `t132-s1`: json `size: 150`, live width 0).
          sheet.setColumnVisible(col, false);
        } else {
          if (typeof column.size === 'number') sheet.setColumnWidth(col, column.size);
          if (column.visible === true) sheet.setColumnVisible(col, true);
        }
        // Trial `t132-j1`: the binding formatter materializes as the column's style
        // (the trial serializes it as `data.columnDataArray`), so every row of the
        // column — with or without data — resolves it (probe `t132-b8`).
        if (column.formatter !== undefined) sheet._setStyleProperty(-1, col, 'formatter', column.formatter, VIEW);
      }
      sheet.batch.invalidate(true);
    } finally { sheet.resumeDirty(); sheet.resumePaint(); }
}

export function getHyperlink(sheet: Worksheet, row: number, col: number, area = VIEW): unknown {
    const hyperlink = sheet.cell(row, col, area)?.hyperlink;
    if (!hyperlink) return null;
    const fresh = Object.prototype.hasOwnProperty.call(hyperlink, '_fresh');
    const record = clone(hyperlink as JsonRecord);
    delete record._fresh;
    if (fresh) return { command: '', drawUnderline: true, isVisited: false, target: 0, tooltip: '', url: '', ...record };
    return { command: '', drawUnderline: true, target: 0, tooltip: '', url: '', ...record };
}

export function setHyperlink(sheet: Worksheet, row: number, col: number, value: JsonRecord | null, area = VIEW): void {
    const cell = sheet.ensure(row, col, area);
    if (!value) delete cell.hyperlink;
    else {
      // TASK 136 (battery key ui-rich-copy, `.probe/t136/batt3-official.json`): the trial keeps only
      // the canonical IHyperlink members in the cell record — extra members of the input object are
      // dropped (measured: `setHyperlink(0,1,{text:'hp',link:'…',tooltip:'tt'})` serialises as
      // {url:"",tooltip:"tt",target:0,drawUnderline:true,command:""}).
      const stored = {
        command: '',
        drawUnderline: true,
        target: 0,
        tooltip: '',
        url: '',
      } as JsonRecord;
      for (const key of ['url', 'tooltip', 'linkColor', 'visitedLinkColor', 'target', 'drawUnderline', 'command'])
        if (value[key] !== undefined) stored[key] = clone(value[key]);
      Object.defineProperty(stored, '_fresh', { value: true, enumerable: false, configurable: true });
      cell.hyperlink = stored;
    }
    sheet.prune(row, col, area);
    // TASK 134 battery 6 (`batt6.setHyperlink`/`batt6.removeHyperlink`, probe `hyperlink600`):
    // the trial fires no event at all for hyperlink writes/removals.
    sheet.parent?._renderer()?.invalidateCell(row, col);
    sheet.batch.invalidate();
}

export function _autoExpandTables(sheet: Worksheet, row: number, col: number, previousValue?: unknown): void {
    void previousValue;
    for (const table of sheet.tables.all()) {
      if (!table.allowAutoExpand()) continue;
      const data = table.dataRange();
      const insideColumns = col >= data.col && col < data.col + data.colCount;
      const insideRows = row >= data.row && row < data.row + data.rowCount;
      if (insideColumns && row === data.row + data.rowCount) {
        table._grow(1, 0);
        const info = { sheet: sheet, sheetName: sheet.name(), table };
        sheet._emit(Events.TableRowsChanged, info);
      }
      if (insideRows && col === data.col + data.colCount) {
        const lastColumn = table.columns.length;
        table._grow(0, 1);
        table.setColumnName(lastColumn, `Column${lastColumn + 1}`);
        const info = { sheet: sheet, sheetName: sheet.name(), table };
        sheet._emit(Events.TableColumnsChanged, info);
      }
    }
}

export function changed(sheet: Worksheet,
    row: number,
    col: number,
    sheetArea: number,
    propertyName: string,
    oldValue: unknown,
    newValue: unknown,
  ): void {
    sheet.parent?._renderer()?.invalidateCell(row, col);
    const type = row < 0 ? Events.ColumnChanged : col < 0 ? Events.RowChanged : Events.CellChanged;
    if (sheet.events.has(type) || sheet.parent?._hasEvent(type)) sheet._emit(type, {
      sheet: sheet,
      sheetName: sheet.sheetName,
      row,
      col,
      sheetArea,
      propertyName,
      oldValue,
      newValue,
      isUndo: sheet.parent?._isUndoing() ?? false,
    });
    sheet.slicers._onCellChanged(row, col);
    sheet.batch.invalidate();
}

export function axisInfo(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    sheetArea: number,
    propertyName: string,
    oldValue: unknown,
    newValue: unknown,
    amount?: number,
    changing = false,
  ): EventInfo {
    // TASK 134 battery 6 (`batt6.addRows`, `batt6.setRowVisible`): the trial's Changing args
    // carry `newValue` before `oldValue`, then `cancel`, then `count` — and no `isUndo`; the
    // Changed args carry `isUndo` (visibility: after `oldValue`; rows/columns: after `oldValue`,
    // before `count`).
    const info: EventInfo = {
      sheet: sheet,
      sheetName: sheet.sheetName,
      [axis]: index,
      sheetArea,
      propertyName,
      newValue,
      oldValue,
    };
    if (changing) info.cancel = false;
    else info.isUndo = sheet.parent?._isUndoing() ?? false;
    if (amount !== undefined) info.count = amount;
    return info;
}

export function axisChanged(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    area: number,
    property: string,
    old: unknown,
    value: unknown,
    amount?: number,
  ): void {
    sheet._emit(
      axis === 'row' ? Events.RowChanged : Events.ColumnChanged,
      sheet.axisInfo(axis, index, area, property, old, value, amount),
    );
    sheet.invalidateLayout();
}

export function name(sheet: Worksheet, value?: string): string | Worksheet {
    if (value === undefined) return sheet.sheetName;
    // TASK 110 (trial inline rename probe): a 35-character name APPLIES — the trial enforces only
    // "not blank, no : [ ] * ? \ /" and uniqueness, not the Excel 31-char limit.
    if (!value || /[\[\]:*?\\/]/.test(value)) throw new Error('Invalid worksheet name');
    const existing = sheet.parent?.getSheetFromName(value);
    if (existing && existing !== sheet) throw new Error('Worksheet name already exists');
    const old = sheet.sheetName;
    if (old === value) return sheet;
    // TASK 134 battery 6 (`batt6.renameSheet`, `batt6b.renameSheet`, probe `renamesheet600`):
    // the trial fires NO event for a programmatic rename — `SheetNameChanging`/
    // `SheetNameChanged` are only raised by its own UI paths (not modeled here).
    sheet.sheetName = value;
    sheet.calcEngine?.sheetRenamed?.(sheet, old, value);
    sheet.batch.invalidate();
    return sheet;
}

export function protect(sheet: Worksheet, password?: string): void {
    // Trial probe: `protect('pw')` does NOT write into the live
    // `options.protectionOptions` (it stays `{}`); the verifier only surfaces in
    // `toJSON().protectionOptions` (`algorithmName/hashValue/saltValue/spinCount`).
    if (password) {
      sheet._passwordVerifier = { algorithmName: 'SHA-512', ...hashSheetPassword(password), spinCount: 100000 };
    } else {
      sheet._passwordVerifier = undefined;
      const options: JsonRecord = { ...(sheet.options.protectionOptions as JsonRecord | undefined) };
      delete options.hashValue; delete options.saltValue; delete options.algorithmName;
      sheet.options.protectionOptions = options;
    }
    sheet._passwordRequired = !!password;
    sheet.options.isProtected = true;
}

export function unprotect(sheet: Worksheet, password?: string): boolean {
    if (!sheet.options.isProtected) return true;
    const verifier = sheet._passwordVerifier
      ?? (isRealPasswordVerifier(sheet.options.protectionOptions as JsonRecord | undefined)
        ? sheet.options.protectionOptions as JsonRecord : undefined);
    if (sheet._passwordRequired && !verifySheetPassword(password ?? '', String(verifier?.saltValue ?? ''), String(verifier?.hashValue ?? '')))
      return false;
    sheet.options.isProtected = false;
    sheet._passwordRequired = false;
    return true;
}

export function hasPassword(sheet: Worksheet, ): boolean {
    return !!sheet.options.isProtected && sheet._passwordRequired;
}

export function _isEditableCell(sheet: Worksheet, row: number, col: number, area = VIEW): boolean {
    if (!sheet.options.isProtected) return true;
    return sheet.getActualStyle(row, col, area).locked === false;
}

export function _isSelectableCell(sheet: Worksheet, row: number, col: number): boolean {
    if (!sheet.options.isProtected) return true;
    const options = (sheet.options.protectionOptions ?? {}) as JsonRecord;
    const locked = sheet.getActualStyle(row, col).locked !== false;
    return locked ? options.allowSelectLockedCells !== false : options.allowSelectUnlockedCells !== false;
}

export function addCustomName(sheet: Worksheet,
    name: string,
    formula: string,
    baseRow: number,
    baseCol: number,
    comment?: string,
    isReadOnly?: boolean,
  ): void {
    assertCustomName(name, formula);
    const r1c1 = sheet.calcEngine?.isR1C1?.() ?? false;
    assertNameFormula(formula.replace(/^=/, ''), r1c1);
    const key = name.toLowerCase();
    // The trial refuses a second name that collides with one it already holds,
    // ignoring case: adding `MYA` and then `mya` throws `invalid custom name`.
    const taken = sheet.names.get(key);
    if (taken) throw new Error(INVALID_CUSTOM_NAME);
    // TASK 134 (battery 2 `st.names`): the trial STORES the name's formula without its own sheet
    // prefix but writes the prefix into JSON, so a `Sheet1!…` text coming back from `fromJSON`
    // must not be prefixed twice.
    let stored = formula.replace(/^=/, '');
    const own = sheet.name();
    if (own && stored.toLowerCase().startsWith(`${own.toLowerCase()}!`)) stored = stored.slice(own.length + 1);
    const info = new NameInfo(name, normalizeNameFormula(stored, r1c1, () => sheet.parent?.sheets.map((x) => x.name()) ?? []), baseRow, baseCol, comment, isReadOnly);
    info._sheetNames = () => sheet.parent?.sheets.map((x) => x.name()) ?? [];
    // TASK 105 (trial probe): the name's expression object comes from the calc
    // engine, materialized on `getExpression()`.
    info._parse = (f: string) => formulaToExpression(sheet, f);
    info._onRename = (previous, next) => {
      const existing = sheet.names.get(next.toLowerCase());
      if (existing && existing !== info) throw new Error('Name already exists');
      sheet.names.delete(previous.toLowerCase());
      sheet.names.set(next.toLowerCase(), info);
    };
    sheet.names.set(key, info);
    info._onChange = () => sheet.calcEngine?.namesChanged?.();
    sheet.calcEngine?.namesChanged?.();
    // TASK 134 battery 6 (`batt6.addCustomName`): the trial announces sheet-scoped name changes
    // through its internal `CustomNameChangedInternal` (workbook-scoped ones stay silent).
    sheet._emit('CustomNameChangedInternal', { sheet: sheet });
}

export function getCustomName(sheet: Worksheet, name: string): NameInfo {
    return sheet.names.get(name.toLowerCase())!;
}

export function removeCustomName(sheet: Worksheet, name: string): void {
    sheet.names.delete(name.toLowerCase());
    sheet.calcEngine?.namesChanged?.();
    sheet._emit('CustomNameChangedInternal', { sheet: sheet }); // TASK 134 `batt6.removeCustomName`
}

export function clearCustomNames(sheet: Worksheet, ): void {
    sheet.names.clear();
    sheet.calcEngine?.namesChanged?.();
}

export function clearPendingChanges(sheet: Worksheet,
    info: { row?: number; col?: number; rowCount?: number; colCount?: number; clearType?: number } = {},
  ): void {
    // TASK 132 (trial `t132-cpc`, ClearPendingChangeType dirty=1/insert=2/delete=4):
    // the mask selects which pending-change lists are cleared; default is dirty only,
    // a no-argument call clears everything.
    const mask = info.clearType ?? (info.row === undefined && info.col === undefined && info.rowCount === undefined && info.colCount === undefined ? 7 : 1);
    const range = new Range(
      info.row ?? 0,
      info.col ?? 0,
      info.rowCount ?? sheet.rows.count,
      info.colCount ?? sheet.cols.count,
    );
    if (mask & 1) {
      for (const [r, c] of sheet.dirty.entries()) if (range.contains(r, c)) sheet.dirty.set(r, c, undefined);
      if (info.row === undefined && info.col === undefined && info.rowCount === undefined && info.colCount === undefined) sheet.boundOriginals.clear();
    }
    if (mask & 2) sheet.insertedRows.remove(range.row, Math.max(1, range.rowCount));
    if (mask & 4) {
      sheet.deletedRows.remove(range.row, Math.max(1, range.rowCount));
      for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++) sheet.deletedItems.delete(r);
    }
}

export function rowFilter(sheet: Worksheet, value?: RowFilterBase | null): RowFilterBase | null {
    if (value === undefined) return sheet.rowFilterValue;
    sheet.rowFilterValue = value ?? null;
    if (sheet.rowFilterValue) sheet.rowFilterValue._attach(sheet);
    sheet.batch.invalidate(true);
    return sheet.rowFilterValue;
}

export function addNamedStyle(sheet: Worksheet, style: Style): void {
    if (typeof style.name !== 'string' || !style.name) throw new Error('Named style requires a name');
    sheet.namedStyles.set(style.name.toLowerCase(), style);
    sheet._formatterEpoch++;
}

export function getNamedStyle(sheet: Worksheet, name: string): Style {
    return sheet.namedStyles.get(name.toLowerCase())!;
}

export function getNamedStyles(sheet: Worksheet, ): Style[] {
    return [...sheet.namedStyles.values()];
}

export function removeNamedStyle(sheet: Worksheet, name: string): void {
    sheet.namedStyles.delete(name.toLowerCase());
    sheet._formatterEpoch++;
}

export function _fastValue(sheet: Worksheet, row: number, col: number): unknown {
    if (sheet.hasBoundValues || sheet.tables._hasAny()) return sheet.getValue(row, col);
    return sheet.viewCellStore ? (sheet.viewCellStore.getValue(row, col) ?? null) : null;
}

export function _getValue(sheet: Worksheet, row: number, col: number, area = VIEW, valueType = ValueType.normal): unknown {
    [row, col] = a1Cell(sheet, row, col, undefined);
    if (outOfBounds(sheet, row, col, area)) return null; // TASK 134 `B.getval_oob`
    if (valueType !== ValueType.normal) return null; // TASK 134 probe `get_bad_4th`: the trial answers null for a value type it has no data for
    if (area === SheetArea.rowHeader) {
      // TASK 132 (trial `t132-q5` / `t132-q16`): an empty row-header cell answers its
      // row number as a value — but only in column 0; every other cell answers null.
      // A real empty-string cell stays empty (trial `storedEmpty`).
      const stored = sheet.areas.get(area)?.cells.peek(row, col)?.value;
      if (stored === undefined || stored === null) return col === 0 ? row + 1 : null;
    }
    if (area === SheetArea.colHeader && row === 0) {
      // TASK 132 (trial `t132-b4b` / `t132-q11` / `t132-q11b` / `t132-q12` / `t132-q16`):
      // the header row answers a VALUE: a sheet-bound column's display name (virtual,
      // held even beyond the sheet's column count), otherwise the column letter —
      // unsetting the cell does not suppress it; only a stored cell (even '') wins.
      // A table's header labels live in the DATA area; the header area keeps letters.
      const stored = sheet.areas.get(SheetArea.colHeader)?.cells.peek(0, col)?.value;
      if (stored === undefined || stored === null) {
        if (Array.isArray(sheet.source)) {
          const binding = sheet.boundColumns.get(col);
          if (binding) return binding.displayName ?? binding.name;
        }
        return columnLabel(Math.max(0, col));
      }
    }
    if (area === VIEW) {
      if (sheet.hasBoundValues && sheet.cellSource) { const path = sheet.getBindingPath(row, col); if (path) return sheet.cellSource.getValue(path) ?? null; }
      // TASK 132 (trial `t132-q3`): a stored object source answers its cell binding paths.
      if (sheet.hasBoundValues && sheet.objectSource && !sheet.cellSource) { const path = sheet.getBindingPath(row, col); if (path) return getPath(sheet.objectSource, path) ?? null; }
      // Table cells resolve through the table even on a sheet without an array data
      // source: the trial keeps headers virtual for every table (`t132-unbound`).
      const tableValue = sheet.tables._hasAny() ? sheet.tables.find(row, col)?._bindingValue(row, col) : undefined;
      if (tableValue) return tableValue.value ?? null;
      if (sheet.hasBoundValues) {
        // TASK 132 (trial `t132-b4b`): a bound column beyond the sheet's column count
        // reads as null — bound values are virtual and gated by the column count.
        const column = col < sheet.getColumnCount() ? sheet.boundColumns.get(col) : undefined;
        if (sheet.source && row < sheet.source.length && column) return boundValue(sheet, row, column);
      }
    }
    if (area === VIEW && (sheet._dataRangesActive || sheet.extraJSON.dataRanges)) {
      const shadow = sheet.dataRanges._valueAt(row, col);
      if (shadow.found) return shadow.value ?? null;
    }
    // TASK 134 (probes `get_bad_area`, `get_neg_area`): an unknown `area` crashes the trial
    // exactly like its own missing area record lookup.
    return sheet.area(area).cells.getValue(row, col) ?? null;
}

export function _setValue(sheet: Worksheet, row: number, col: number, value: unknown, area = VIEW, ignoreRecalc = false): void {
    [row, col, value] = a1Cell(sheet, row, col, value);
    // TASK 155 (`battery-u.invalid_values`): an Invalid Date has no OADate serial, so the trial
    // stores the same `/OADate(NaN)/` marker its formula engine produces for DATE() overflow and
    // answers it as TEXT from getValue/getText, whatever the formatter says. A valid Date is kept
    // as a Date (both sides return D:2024-1-2 for `new Date(2024,0,2)`).
    if (value instanceof Date && Number.isNaN(value.getTime())) value = '/OADate(NaN)/';
    if (outOfBounds(sheet, row, col, area)) return; // TASK 134 `B.setval_oob`: the trial drops out-of-sheet writes
    if (area === VIEW && sheet._dataRangesActive && sheet.dataRanges._blocksWrite(row, col)) {
      // The trial drops direct model writes that land inside a data range and
      // re-reads the provider on the next access (probe f40dr1b-map).
      sheet.dataRanges._invalidate(row, col);
      return;
    }
    const scenarioCapture = area === VIEW && sheet.parent?._scenariosCapturing === true && sheet._scenarioCaptureStart(row, col);
    const data = sheet.area(area);
    // TASK 132 (trial `t132-g4`): bound cell values live in the data source, not in
    // the cell store — the trial's toJSON of a bound (even edited) sheet stays empty.
    let boundKind: false | 'table' | 'sheet' | 'header' = false;
    let boundHeader: { _setHeaderColumn(index: number, value: unknown): void; col: number } | undefined;
    if (area === VIEW && !sheet.cellSource) {
      const table = sheet.tables._hasAny() ? sheet.tables.find(row, col) : undefined;
      const headerColumn = table?.headerColumnAt(row, col);
      if (headerColumn) {
        boundKind = 'header';
        boundHeader = table ?? undefined;
      } else if (sheet.hasBoundValues && table && table._isBoundDataCell(row, col)) boundKind = 'table';
      else if (sheet.hasBoundValues && sheet.source && row < sheet.source.length && col < sheet.getColumnCount() && sheet.boundColumns.has(col)) boundKind = 'sheet';
    }
    const oldValue = boundKind ? sheet.getValue(row, col) ?? null : data.cells.getValue(row, col) ?? null;
    if (area === VIEW) sheet.calcEngine?.cellWriting?.(sheet, row, col);
    const cell = data.cells.peek(row, col), oldFormula = cell?.formula;
    if (boundKind === false) data.cells.setValue(row, col, value);
    else if (boundKind === 'header') {
      // The trial keeps the header cell in the store (it survives table removal —
      // probe `t101-remove`) *and* renames the column (probe `t132-afterWrite`).
      data.cells.setValue(row, col, value);
      boundHeader?._setHeaderColumn(col - boundHeader.col, value);
      sheet._tablesChanged();
    }
    if (area === VIEW && sheet.hasBoundValues) {
      if (boundKind === 'sheet') {
        captureBoundOriginal(sheet, row);
        setPath(sheet.source![row], sheet.boundColumns.get(col)!.name, value);
      }
      if (sheet.cellSource && sheet.getBindingPath(row, col)) sheet.cellSource.setValue(sheet.getBindingPath(row, col), value);
      // TASK 132 (trial `t132-q3`): cell binding paths on a stored object source write
      // through the object itself.
      else if (sheet.objectSource && sheet.getBindingPath(row, col)) setPath(sheet.objectSource, sheet.getBindingPath(row, col)!, value);
      if (sheet.tables._hasAny()) sheet.tables.find(row, col)?._setBindingValue(row, col, value);
    }
    if (cell) sheet.prune(row, col, area);
    if (!Object.is(oldValue, value ?? null) || oldFormula !== undefined) {
      if (area === VIEW) markDirty(sheet, row, col, oldValue, value ?? null);
      // TASK 134 battery 6 (`batt6b.setValue`): the trial reports the write (CellChanged)
      // first and the dependent recalculation (RangeChanged) after it.
      changed(sheet, row, col, area, 'value', oldValue, value ?? null);
      if (!ignoreRecalc && area === VIEW && sheet.calcEngine) queueCalc(sheet, { kind: 'value', row, col, value });
    }
    if (scenarioCapture) sheet._scenarioCaptureEnd(row, col);
}

export function markDirty(sheet: Worksheet, row: number, col: number, oldValue: unknown, newValue: unknown): void {
    if (sheet.dirtyDepth) return;
    sheet.dirty.record(row, col, oldValue, newValue);
}

export function _getFormula(sheet: Worksheet, row: number, col: number, area = VIEW): string | null {
    if (outOfBounds(sheet, row, col, area)) return null; // TASK 134 `getText_oob`: getFormula answers null outside the sheet
    return sheet.areas.get(area)?.cells.peek(row, col)?.formula ?? null;
}

export function _tag(sheet: Worksheet, argc: number, value?: unknown): unknown {
    if (!argc) return sheet.area().tag;
    sheet.area().tag = value;
    return sheet;
}

export function _usedRange(sheet: Worksheet): { row: number; col: number } {
    let row = 0, col = 0;
    for (const [r, c, cell] of sheet.area().cells.entries()) if (cell.value != null || cell.formula) { row = Math.max(row, r); col = Math.max(col, c); }
    return { row, col };
}

export function suspendPaint(sheet: Worksheet): void {
    sheet.batch.paint++;
}

export function resumePaint(sheet: Worksheet): void {
    sheet.batch.paint = Math.max(0, sheet.batch.paint - 1);
    if (!sheet.batch.paint && !sheet.parent?.isPaintSuspended()) { sheet.batch.flush(); sheet.parent?._renderer()?.schedule(); }
}

export function isPaintSuspended(sheet: Worksheet): boolean {
    return sheet.batch.paint > 0 || !!sheet.parent?.isPaintSuspended();
}

export function suspendCalcService(sheet: Worksheet, _ignoreDirty = false): void {
    sheet.batch.calc++;
}

export function resumeCalcService(sheet: Worksheet, recalcAll = false): void {
    sheet.batch.calc = Math.max(0, sheet.batch.calc - 1);
    sheet.flushCalc(recalcAll);
}

/** Options Proxy used by the `Worksheet` constructor: any set repaints. */
export function _invalidatingProxy<T extends object>(sheet: Worksheet, target: T): T {
    return new Proxy(target, {
      set: (t, key, value) => { Reflect.set(t, key, value); sheet.invalidateLayout(); return true; },
    });
}

/** `defaults` Proxy used by the `Worksheet` constructor: mirrors the size onto the axis. */
export function _defaultsProxy(sheet: Worksheet, target: Worksheet['dimensions']): Worksheet['dimensions'] {
    // TASK 134 (battery 3 `defaults`): the trial's `defaults` is a plain writable bag — a string
    // like `defaults.font = '18px Arial'` is accepted (it does not throw), and reading an unset
    // member answers undefined. Only the numeric *dimension* keys drive the layout.
    const DIMENSIONS = new Set(['rowHeight', 'colWidth', 'colHeaderRowHeight', 'rowHeaderColumnWidth']);
    return new Proxy(target, {
      set: (t, key, value) => {
        if (typeof key !== 'string') return Reflect.set(t, key, value);
        if (DIMENSIONS.has(key) && (typeof value !== 'number' || !Number.isFinite(value) || value < 0))
          throw new RangeError('Invalid default dimension');
        Reflect.set(t, key, value);
        const axis =
          key === 'rowHeight'
            ? sheet.rows
            : key === 'colWidth'
              ? sheet.cols
              : key === 'colHeaderRowHeight'
                ? sheet.headerRows
                : key === 'rowHeaderColumnWidth'
                  ? sheet.headerCols
                  : undefined;
        if (axis) {
          axis.defaultSize = value;
          sheet.invalidateLayout();
        }
        return true;
      },
    });
}

/** Default `settings` record for a fresh `Worksheet`. */
export function _defaultSheetSettings(): JsonRecord {
    return {
      visible: 1,
      zoomFactor: 1,
      frozenRowCount: 0,
      frozenColCount: 0,
      frozenTrailingRowCount: 0,
      frozenTrailingColCount: 0,
      showRowOutline: true,
      showColumnOutline: true,
      topCellIndex: 0,
      leftCellIndex: 0,
    };
}

export function area(sheet: Worksheet, area = VIEW): AreaData {
    // TASK 134 (probes `set_bad_area`, `get_bad_area`, `gettext_bad_area`, `setstyle_bad_area`):
    // the trial has exactly the four sheet areas; any other `area` argument crashes it with a
    // TypeError on the missing internal area record.
    if (!Number.isInteger(area) || area < 0 || area > 3)
      throw new TypeError('Cannot read properties of undefined (reading cells)');
    let data = sheet.areas.get(area);
    if (area === VIEW && data) {
      sheet.viewCellStore = data.cells;
      sheet.viewAreaCache = data;
    }
    if (!data) {
      const defaultStyle = new Style();
      defaultStyle.themeFont = 'Body';
      sheet.areas.set(
        area,
        (data = {
          cells: new CellStore(),
          rowStyles: new Map(),
          colStyles: new Map(),
          defaultStyle,
          spans: [],
        }),
      );
      if (area === VIEW) {
        sheet.viewCellStore = data.cells;
        sheet.viewAreaCache = data;
      }
    }
    return data;
}

export function cell(sheet: Worksheet, row: number, col: number, area = VIEW): CellData | undefined {
    if (area === VIEW && sheet.viewAreaCache) return sheet.viewAreaCache.cells.peek(row, col);
    return sheet.areas.get(area)?.cells.peek(row, col);
}

export function ensure(sheet: Worksheet, row: number, col: number, area = VIEW): CellData {
    const data = area === VIEW && sheet.viewAreaCache ? sheet.viewAreaCache : sheet.area(area);
    let cell = data.cells.get(row, col);
    if (!cell) data.cells.set(row, col, (cell = {}));
    return cell;
}

export function prune(sheet: Worksheet, row: number, col: number, area = VIEW): void {
    const cell = sheet.areas.get(area)?.cells.peek(row, col);
    if (cell && !Object.keys(cell).length) sheet.area(area).cells.set(row, col, undefined);
}

export function a1Cell(sheet: Worksheet, row: unknown, col: unknown, value: unknown): [number, number, unknown] {
    if (typeof row === 'string') {
      const m = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/.exec(row.trim());
      if (m) {
        let c = 0;
        for (const ch of m[1].toUpperCase()) c = c * 26 + (ch.charCodeAt(0) - 64);
        return [Number(m[2]) - 1, c - 1, col];
      }
    }
    return [row as number, col as number, value];
}

export function getCell(sheet: Worksheet, row: number, col: number, area = VIEW): CellRange {
    return new CellRange(sheet, row, col, 1, 1, area);
}

export function getRange(sheet: Worksheet, row: number | string, col = 0, rowCount = 1, colCount = 1, area = VIEW): CellRange {
    if (typeof row === 'string') {
      const address = row.replace(/^.*!/, '').replace(/\$/g, '');
      const [start, end = start] = address.split(':');
      const parse = (part: string): [number, number] => {
        const match = part.match(/^([A-Za-z]*)(\d*)$/);
        if (!match || !part) throw new Error('Invalid range address');
        let c = 0;
        for (const ch of match[1].toUpperCase()) c = c * 26 + ch.charCodeAt(0) - 64;
        return [match[2] ? Number(match[2]) - 1 : -1, match[1] ? c - 1 : -1];
      };
      const [r, c] = parse(start),
        [er, ec] = parse(end);
      return new CellRange(sheet, r, c, r < 0 ? -1 : er - r + 1, c < 0 ? -1 : ec - c + 1, col || VIEW);
    }
    return new CellRange(sheet, row, col, rowCount, colCount, area);
}

export function _viewCellStore(sheet: Worksheet, ): CellStore<CellData> | undefined {
    return sheet.viewCellStore;
}

export function _arrayFormula(sheet: Worksheet, row: number, col: number): { rowCount: number; colCount: number } | undefined {
    return sheet.areas.get(VIEW)?.cells.peek(row, col)?.arrayFormula;
}

export function getSpan(sheet: Worksheet, row: number, col: number, area = VIEW): Range | null {
    return sheet.area(area).spans.find((s) => s.contains(row, col)) ?? null;
}

export function getSpans(sheet: Worksheet, range?: Range, area = VIEW): Range[] {
    return sheet.area(area)
      .spans.filter((s) => !range || s.intersect(range.row, range.col, range.rowCount, range.colCount))
      .map((s) => new Range(s.row, s.col, s.rowCount, s.colCount));
}

export function isDirty(sheet: Worksheet, ): boolean {
    return sheet.dirty.size > 0;
}

export function hasPendingChanges(sheet: Worksheet, ): boolean {
    return sheet.isDirty();
}

export function getDirtyCells(sheet: Worksheet, row = 0, col = 0, rowCount = sheet.rows.count, colCount = sheet.cols.count): DirtyCell[] {
    const range = new Range(row, col, rowCount, colCount);
    return [...sheet.dirty.entries()].filter(([r, c]) => range.contains(r, c)).map(([, , v]) => ({ ...v }));
}

export function suspendDirty(sheet: Worksheet, ): void {
    sheet.dirtyDepth++;
}

export function resumeDirty(sheet: Worksheet, ): void {
    sheet.dirtyDepth = Math.max(0, sheet.dirtyDepth - 1);
}

export function isDirtySuspended(sheet: Worksheet, ): boolean {
    return sheet.dirtyDepth > 0;
}

export function _flushPaint(sheet: Worksheet, ): void {
    sheet.batch.flush();
}

export function _onInvalidate(sheet: Worksheet, callback: (layout: boolean) => void): void {
    sheet.batch.onInvalidate = callback;
}

export function _resumeWorkbookCalc(sheet: Worksheet, recalcAll = false): void {
    sheet.flushCalc(recalcAll);
}

export function recalcAll(sheet: Worksheet, _refreshAll = false): void {
    sheet.calcEngine?.recalcAll?.();
}

export function addCustomFunction(sheet: Worksheet, fn: import('./calc/functions-api.ts').CalcFunction): void {
    assertCustomFunction(fn);
    sheet.calcEngine?.addFunction?.(fn, sheet);
}

export function getCustomFunction(sheet: Worksheet, name: string): unknown {
    // The trial's public getter only sees the functions registered on this
    // sheet; workbook-scope functions stay invisible here.
    return sheet.calcEngine?.getSheetFunction?.(sheet, name);
}

export function removeCustomFunction(sheet: Worksheet, name: string): void {
    sheet.calcEngine?.removeCustomFunction?.(name, sheet);
}

export function clearCustomFunctions(sheet: Worksheet): void {
    sheet.calcEngine?.clearFunctions?.(sheet);
}

export function getPrecedents(sheet: Worksheet, row: number, col: number): CellsInfo[] {
    return sheet.calcEngine?.precedentsOf?.(sheet, row, col) ?? [];
}

export function getDependents(sheet: Worksheet, row: number, col: number): CellsInfo[] {
    return sheet.calcEngine?.dependentsOfCell?.(sheet, row, col) ?? [];
}

export function getFormulaInformation(sheet: Worksheet, row: number, col: number): FormulaInfo {
    const stored = row >= 0 && col >= 0 ? _getFormula(sheet, row, col) : null;
    return sheet.calcEngine?.formulaInformationOf?.(sheet, row, col, stored) ?? {};
}

export function invalidateLayout(sheet: Worksheet, ): void {
    sheet.batch.invalidate(true);
}

export function repaint(sheet: Worksheet, _clipRect?: unknown): void {
    sheet.batch.invalidate();
}

export function _isFreshHyperlink(sheet: Worksheet, row: number, col: number): boolean {
    const hyperlink = sheet.cell(row, col, VIEW)?.hyperlink;
    return !!hyperlink && Object.prototype.hasOwnProperty.call(hyperlink, '_fresh');
}

export function _setCalcEngine(sheet: Worksheet, engine?: ICalcEngine): void {
    sheet.calcEngine = engine;
}

export function _translateFormula(sheet: Worksheet, formula: string, rows: number, columns: number): string {
    return sheet.calcEngine?.translateFormula
      ? sheet.calcEngine.translateFormula(formula, rows, columns)
      : adjustFormula(formula, rows, columns);
}

export function _setFormulaText(sheet: Worksheet, row: number, col: number, formula: string): void {
    const cell = sheet.areas.get(VIEW)?.cells.peek(row, col);
    if (cell) cell.formula = formula;
}

export function getParent(sheet: Worksheet, ): WorkbookHost {
    return sheet.parent!;
}

export function _attach(sheet: Worksheet, parent?: WorkbookHost): void {
    sheet.parent = parent;
    sheet.calcEngine = parent?._calcEngine() as ICalcEngine | undefined;
}
