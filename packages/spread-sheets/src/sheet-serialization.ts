/**
 * SSJSON serialization for `Worksheet`: the bodies of
 * `Worksheet.toJSON()` / `Worksheet.fromJSON()`, moved out of
 * `worksheet.ts` unchanged (`this` renamed to the `sheet` parameter).
 */
import { GC } from './generated/enums.js';
import { Sparkline, SparklineGroup, SparklineSetting } from './features/sparklines.js';
import { AxisLayout } from './structures.js';
import { clone, Range, Style } from './primitives.js';
import { autoMergeInfosFromJSON, autoMergeInfosToJSON } from './auto-merge.js';
import { coalesceSharedFormulas, expandSharedFormula } from './sheet-shared-formulas.js';
import { designerSerializationMode } from './serialization-mode.js';
import { Comment } from './comments.js';
import { rangeToAddress, validatorFromJSON } from './features/data-validation.js';
import { filterFromJSON } from './features/filters.js';
import { cellTypeFromJSON } from './features/cell-types.js';
import { isSlicerShapeJson } from './features/slicers/shapes-section.js';
import { isRealPasswordVerifier } from './protection.js';
import {
  deserializeValue,
  list,
  mergeOptions,
  object,
  optionDifferences,
  recordStyleInterner,
  serializeValue,
  serializeValueShared,
  styleFromJSON,
  styleToJSON,
  type JsonRecord,
} from './serialization.js';
import worksheetDefaults from './worksheet-defaults.json';
import {
  type CellData,
  type SerializationOptions,
} from './sheet-common.js';
import type { Worksheet } from './worksheet.js';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/**
 * TASK 144 (battery `insertSheetColumns` + official-*.json fixtures): the trial's `rows`,
 * `columns`, `rowDataArray` and `columnDataArray` JSON arrays carry `null` MEMBERS for the
 * indices its store holds empty at load time — and re-serialises exactly those as `null`,
 * while a slot the RUNTIME left unfilled (an inserted row/column) stays a HOLE (the trial's
 * `toJSON()` answers `undefined` there). Plain Maps/AxisLayouts cannot keep that difference,
 * so the loader records the loaded null indices per container object and the array builders
 * re-emit them (a real record that lands later simply wins, like the trial's array member).
 */
const loadedNullSlots = new WeakMap<object, Map<object, Set<number>>>();
function markLoadedNull(sheet: Worksheet, container: object, index: number): void {
  let byContainer = loadedNullSlots.get(sheet);
  if (!byContainer) loadedNullSlots.set(sheet, (byContainer = new Map()));
  let set = byContainer.get(container);
  if (!set) byContainer.set(container, (set = new Set()));
  set.add(index);
}
function fillLoadedNulls(sheet: Worksheet, container: object, array: unknown[]): void {
  const set = loadedNullSlots.get(sheet)?.get(container);
  if (!set) return;
  for (const i of set) if (i < array.length && !Object.hasOwn(array, i)) array[i] = null;
}

export function worksheetToJSON(sheet: Worksheet, options: SerializationOptions = {}): JsonRecord {
    const result: JsonRecord = {
      ...clone(sheet.extraJSON),
      name: sheet.sheetName,
      isSelected: sheet.settings.isSelected ?? (!sheet.parent || sheet.parent.getActiveSheet() === sheet),
      visible: sheet.settings.visible,
      theme: sheet.settings.theme ?? 'Office',
    };
    const put = (key: string, value: unknown, defaultValue: unknown) => {
      if (JSON.stringify(value) !== JSON.stringify(defaultValue)) result[key] = value;
    };
    put('rowCount', sheet.rows.count, 200);
    put('columnCount', sheet.cols.count, 20);
    put('rowHeaderColCount', sheet.headerCols.count, 1);
    put('colHeaderRowCount', sheet.headerRows.count, 1);
    // TASK 149 (ex/sort-headersel full-*-ok, official): a cleared active cell (`setActiveRow(-1)`)
    // serializes like the trial — the key is omitted, not written as -1.
    put('activeRow', sheet.activeRow >= 0 ? sheet.activeRow : 0, 0);
    put('activeCol', sheet.activeCol >= 0 ? sheet.activeCol : 0, 0);
    for (const key of [
      'zoomFactor',
      'frozenRowCount',
      'frozenColCount',
      'frozenTrailingRowCount',
      'frozenTrailingColCount',
      'showRowOutline',
      'showColumnOutline',
    ])
      put(key, sheet.settings[key], key === 'zoomFactor' ? 1 : key.startsWith('show') ? true : 0);
    // Stick-to-edge is the second argument of the public frozen-trailing setters.
    // Like the trial, it is only serialised once it differs from the default `true`.
    put('frozenTrailingRowStickToEdge', sheet.settings.frozenTrailingRowStickToEdge ?? true, true);
    put('frozenTrailingColumnStickToEdge', sheet.settings.frozenTrailingColumnStickToEdge ?? true, true);
    let sharedFormulas: JsonRecord | undefined;
    // TASK 119: cell styles repeat millions of times in a big sheet; the serialised record of
    // each distinct source Style object is built once and handed out shared (toJSON consumers
    // treat it as read-only) — the export profile showed 11% re-serialising the same styles.
    const styleCache = new WeakMap<object, Record<string, unknown>>();
    // TASK 119: cell tables are built already serialised; the final tree pass stops at them.
    const doneTables = new Set<object>();
    for (const [area, key] of [
      [VIEW, 'data'],
      [SheetArea.rowHeader, 'rowHeaderData'],
      [SheetArea.colHeader, 'colHeaderData'],
    ] as const) {
      const data = sheet.area(area),
        serialized: JsonRecord = {},
        table: JsonRecord = {};
      // TASK 119: per-area serialised-style memo (see `styleCache` above).
      // TASK 145: the cell walk uses the raw streams instead of `cells.entries()` — the generic
      // stream wrapped every plain numeric cell in a fresh `{ value }` object (≈1M allocations
      // per big export) that the node loop then unpacked again; numeric-only cells (the store
      // guarantees no other members) build their `{ value }` node directly, and the metadata
      // stream hands out the stored cell objects unchanged. Stream order equals `entries()`;
      // `Object.entries(cell)` became `Object.keys` + index (no per-cell pair arrays).
      const emitCell = (r: number, c: number, cell: CellData): void => {
        const node: JsonRecord = {};
        for (const property of Object.keys(cell)) {
          const value = (cell as Record<string, unknown>)[property];
          if (property === 'style') {
            // TASK 119: `styleCache` shares one record per source `Style` object (and `undefined`
            // members are dropped, exactly like the final tree pass used to drop them).
            if (!options.ignoreStyle) {
              const sj = styleToJSON(cell.style, styleCache);
              if (sj !== undefined) node.style = sj;
            }
          } else if (property === 'formula') {
            if (!options.ignoreFormula && value !== undefined) node.formula = value;
          } else if (property === 'validator') {
            // Validators are serialised once per range in sheet.validations.
          } else if (property === 'tag' && value === null) {
            /* TASK 144 (battery `clear`/`clearAll`: `tag` official=(missing) ours=null): a
             * cleared cell ANSWERS null from getTag() (TASK 134 `A.clear_tag`) but the trial
             * never serialises the null tag — the key stays absent. */
          } else {
            const sv = serializeValue(value);
            if (sv !== undefined) node[property] = sv;
          }
        }
        if (options._ioArrayInfo && node.formula && !node.arrayInfo) {
          const spill = sheet.calcEngine?.getSpillRange?.(sheet, r, c);
          if (cell.arrayFormula) node.arrayInfo = { row: r, col: c, ...cell.arrayFormula };
          else if (spill) node.arrayInfo = { row: r, col: c, rowCount: spill.r2 - r + 1, colCount: spill.c2 - c + 1, isDynamicArray: true };
        }
        if (Object.keys(node).length) {
          const row = object(table[r]);
          // TASK 119: the node is fully serialised (style via the cache, every other member via
          // `serializeValue`) — the row goes into `doneTables` below so the tree pass ends here.
          row[c] = node;
          table[r] = row;
        }
      };
      data.cells.forEachNumericValue((r, c, value) => {
        const row = object(table[r]);
        row[c] = { value };
        table[r] = row;
      });
      data.cells.forEachCell(emitCell);
      if (Object.keys(table).length) {
        serialized.dataTable = table;
        doneTables.add(table);
        // Trial parity (TASK 75): equal relative formula patterns coalesce into
        // sheet-level `sharedFormulas` groups, members serialise as `{si: n}`.
        if (area === VIEW && !options.ignoreFormula && designerSerializationMode()) {
          sharedFormulas = coalesceSharedFormulas(table);
        }
      }
      if (!options.ignoreStyle) {
        for (const [styles, name] of [
          [data.rowStyles, 'rowDataArray'],
          [data.colStyles, 'columnDataArray'],
        ] as const)
          if (styles.size) {
            const array: unknown[] = [];
            for (const [index, style] of styles) array[index] = { style: styleToJSON(style, styleCache) };
            // TASK 144: loaded `null` members stay `null` (see `markLoadedNull`).
            fillLoadedNulls(sheet, styles, array);
            serialized[name] = array;
          }
      }
      const defaultNode: JsonRecord = {};
      // TASK 139 (battery `g4.fromJSON_api`): a `fromJSON` data block without `defaultDataNode`
      // suppresses the serialised node (see the loader in `worksheetFromJSON`).
      if (!data.omitDefaultNode) {
        if (!options.ignoreStyle) {
          /* TASK 138 (battery `n-ctrl-page-down`, Windows): the trial serializes the area DEFAULT
           * style (`defaultDataNode.style`) only once the sheet's view has rendered — the built-in
           * `{themeFont:'Body'}` is invisible in `toJSON()` until the sheet is first activated
           * (Ctrl+PageDown makes all three records appear). A default style the user actually WROTE
           * (via `setStyle(-1,-1,…)` or a loaded JSON) is content that round-trips regardless. Once
           * the record is emitted it keeps the style serializer's `name`/`fontForColumnWidth`
           * members — the tree pass below must not prune them (they are value-less, like a cell
           * style's, and the trial's records carry them the same way). */
          const ds = styleToJSON(data.defaultStyle, styleCache);
          const builtin =
            ds !== null && typeof ds === 'object' && (ds as JsonRecord).themeFont === 'Body' &&
            Object.keys(ds as JsonRecord).every((k) => k === 'themeFont' || (ds as JsonRecord)[k] === undefined);
          if (ds !== undefined && (!builtin || sheet._defaultNodeRealized)) {
            if (ds !== null && typeof ds === 'object') doneTables.add(ds as object);
            defaultNode.style = ds;
          }
        }
        if (data.tag !== undefined) defaultNode.tag = serializeValue(data.tag);
      }
      if (Object.keys(defaultNode).length) serialized.defaultDataNode = defaultNode;
      result[key] = serialized;
    }
    for (const [axis, key] of [
      [sheet.rows, 'rows'],
      [sheet.cols, 'columns'],
      [sheet.headerCols, 'rowHeaderColInfos'],
      [sheet.headerRows, 'colHeaderRowInfos'],
    ] as const) {
      const entries = new Map<number, JsonRecord>(axis.entries()),
        meta = sheet.metadata.get(axis);
      if (meta) for (const [i, value] of meta) entries.set(i, { ...entries.get(i), ...value });
      /* Trial (TASK 75 r3 probe): rows/columns hidden by an outline collapse are NOT
       * serialised as `visible: false` — the outline entry's `viewCollapsed` restores the
       * hidden state on load (see Outline.fromJSON). */
      if (key === 'rows' || key === 'columns') {
        const outline = key === 'rows' ? sheet.rowOutlines : sheet.columnOutlines;
        for (const [i, v] of [...entries]) {
          if (v.visible === false && outline.isCollapsed(i)) {
            delete v.visible;
            if (!Object.keys(v).length) entries.delete(i);
          }
        }
      }
      // TASK 132 (trial `t132-j1/s3`): data bindings serialize into the `columns`
      // entries as `{name, displayName, formatter, visible, cellType}` — never the
      // data itself.
      if (key === 'columns' && sheet.boundColumns.size) {
        for (const [i, column] of sheet.boundColumns) {
          const entry: JsonRecord = { ...(entries.get(i) ?? {}) };
          entry.name = column.name;
          if (column.displayName !== undefined) entry.displayName = column.displayName;
          if (column.formatter !== undefined) entry.formatter = column.formatter;
          if (column.visible !== undefined) entry.visible = column.visible;
          if (typeof column.size === 'number' && entry.size === undefined) entry.size = column.size;
          if (column.cellType) {
            const type = column.cellType as { typeName?: string; toJSON?(): unknown };
            entry.cellType = type.toJSON ? type.toJSON() : { typeName: type.typeName };
          }
          entries.set(i, entry);
        }
      }
      if (entries.size) {
        const array: unknown[] = [];
        /* TASK 144 (battery `insertSheetColumns`: `columns.0` official=(missing) ours=null):
         * the trial's array keeps real HOLES for the shifted, property-less columns —
         * norm()'s `map` SKIPS holes, so its snapshot reports `undefined` there while an
         * explicit null (or an own `undefined` property) reports null. Extend the length
         * but never assign the empty slots — EXCEPT at the indices a LOADED file spelled
         * as `null` (`official-model.json` writes `rows: [null, {size:28}, …]`), which the
         * trial keeps as real null members and re-serialises as null (see `loadedNullSlotSet`). */
        for (const [i, v] of entries) {
          if (v === null || v === undefined) {
            if (array.length <= i) array.length = i + 1;
            continue;
          }
          array[i] = v;
        }
        fillLoadedNulls(sheet, axis, array);
        result[key] = array;
      }
    }
    // TASK 139 (battery `g1.fill_series_down`, official `defaultData.2..4 = {}`): the trial keeps
    // a per-row default-data node once the fill command has written series cells into the row;
    // empty nodes serialize as `{}` and survive the fill's undo.
    const rowDefaults = sheet.areas.get(VIEW)?.rowDefaults;
    const defaultData: Record<string, unknown> = {};
    if (rowDefaults) for (const [row, node] of rowDefaults) defaultData[row] = node.tag !== undefined ? { tag: serializeValue(node.tag) } : {};
    result.defaultData = defaultData;
    result.leftCellIndex = sheet.settings.leftCellIndex;
    result.topCellIndex = sheet.settings.topCellIndex;
    for (const [area, key] of [
      [VIEW, 'spans'],
      [SheetArea.rowHeader, 'rowHeaderSpan'],
      [SheetArea.colHeader, 'colHeaderSpan'],
    ] as const) {
      const spans = sheet.area(area).spans;
      if (spans.length)
        result[key] = spans.map((s) => ({
          row: s.row,
          col: s.col,
          rowCount: s.rowCount,
          colCount: s.colCount,
        }));
    }
    result.selections = {
      ...Object.fromEntries(
        sheet.selections.map((s, i) => [
          i,
          { row: s.row, col: s.col, rowCount: s.rowCount, colCount: s.colCount },
        ]),
      ),
      length: sheet.selections.length,
      // TASK 139 (batteries `g3.shape_resize_cmd`/`g3.shape_dragCopy_named` official u1
      // `selections.length = 0` + `activeSelectedRangeIndex = -1 (added)`): the trial's selection
      // record names the active range index once the list is empty; a non-empty list omits it.
      ...(sheet.selections.length ? {} : { activeSelectedRangeIndex: -1 }),
    };
    result.rowOutlines = sheet.rowOutlines.toJSON();
    result.columnOutlines = sheet.columnOutlines.toJSON();
    // TASK 139 (battery `g2.outlineRow_cmd`, official normalized items `[,,item,item,item]`):
    // the outline records are plain JSON already — hand them to the shared-tree pass untouched so
    // the sparse `items` holes survive (the generic walker would materialize `undefined` as null,
    // which the trial does not show in its normalized JSON).
    doneTables.add(result.rowOutlines as object);
    doneTables.add(result.columnOutlines as object);
    if (sheet.validationRecords.length)
      result.validations = sheet.validationRecords.map((record) => {
        record.validator._ranges(record.ranges);
        const json = record.validator.toJSON();
        json.ranges = record.ranges.map(rangeToAddress).join(', ');
        return json;
      });
    const conditionalJSON = sheet.conditionalFormats.toJSON();
    if (conditionalJSON.rules) result.conditionalFormats = conditionalJSON;
    if (sheet.tables._hasAny())
      /* TASK 146 battery (table-chart/insertTable, official probe): the trial's table record carries
       * the `reservedElement` member as an OWN key whose value stays undefined when unset (the tree
       * pass must not prune it, same shape as the style records' `name`/`fontForColumnWidth`
       * fillers); the record's VALUES are pre-serialised (Dates -> OADate) and the record object
       * joins `doneTables` so the shared walk stops at it. */
      result.tables = sheet.tables.all().map((table) => {
        const record = table.toJSON();
        const json: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(record)) json[key] = value === undefined ? undefined : serializeValue(value);
        doneTables.add(json);
        return json;
      });
    if (sheet.pivotTables._hasAny()) result.pivotTables = sheet.pivotTables._list().map((table: { _toJSON(): Record<string, unknown> }) => table._toJSON());
    if (sheet.sparklineCells.size) result.sparklineGroups = [...new Set([...sheet.sparklineCells.values()].map(s => s.group() as SparklineGroup))].map(g => g.toJSON());
    if (sheet.rowFilterValue) result.rowFilter = sheet.rowFilterValue.toJSON();
    if (!sheet.sparklineCells.size) delete result.sparklineGroups;
    const objects = [...sheet.floatingObjects.all(), ...sheet.pictures.all()];
    if (objects.length) result.floatingObjects = objects.map(o => o.toJSON()); else delete result.floatingObjects;
    const slicerShapes = sheet.slicers._count() ? sheet.slicers._toShapesJSON() : [];
    const chartShapes = sheet.charts._toShapesJSON();
    const dataChartShapes = sheet.dataCharts._toShapesJSON();
    if (sheet.shapes.all().length || slicerShapes.length || chartShapes.length || dataChartShapes.length)
      result.shapes = [...sheet.shapes.toJSON(), ...slicerShapes, ...chartShapes, ...dataChartShapes];
    else delete result.shapes;
    if (sheet.charts._hasFlag()) result.preserveUnsupportedChartFlag = sheet.charts.preserveUnsupportedChart() ?? false;
    else delete result.preserveUnsupportedChartFlag;
    if (sheet.slicers.all().length) result.slicers = sheet.slicers.toJSON(); else delete result.slicers;
    result.cellStates = sheet.cellStates._toJSON();
    result.states ??= {};
    result.outlineColumnOptions ??= {};
    result.autoMergeRangeInfos = autoMergeInfosToJSON(sheet);
    if (sheet.comments.all().length) result.comments = sheet.comments.all().map((c) => c.toJSON());
    const commentStyles = sheet.comments._toSheetJSON();
    if (Object.keys(commentStyles).length) result.c = commentStyles;
    if (sheet.threadedComments.size()) result.threadedComments = sheet.threadedComments.toJSON();
    if (sheet.names.size) result.names = sheet.getCustomNames().map((n) => n.toJSON(sheet.name()));
    // (TASK 134: sheet-scoped names are qualified with the owning sheet, see `NameInfo.toJSON`.)
    Object.assign(result, optionDifferences(sheet.options, worksheetDefaults));
    // The password verifier serialises inside `protectionOptions` (trial probe:
    // `{ algorithmName: 'SHA-512', hashValue, saltValue, spinCount }`) while the
    // live options keep only user-configured keys.
    if (sheet._passwordVerifier)
      result.protectionOptions = { ...(result.protectionOptions as JsonRecord | undefined), ...sheet._passwordVerifier };
    if (!options.ignoreStyle && sheet.namedStyles.size)
      result.namedStyles = sheet.getNamedStyles().map((style) => styleToJSON(style));
    const defaults = optionDifferences(sheet.dimensions, {
      rowHeight: 20,
      colWidth: 62,
      colHeaderRowHeight: 20,
      rowHeaderColWidth: 40,
    });
    // TASK 146 battery (row-col/defaultRowHeight, official probe): once ANY dimension default is
    // customized the trial serialises the whole defaults object — the untouched values included —
    // plus its `_isExcelDefaultColumnWidth` marker.
    if (Object.keys(defaults).length) {
      result.defaults = {
        _isExcelDefaultColumnWidth: (sheet as { _isExcelDefaultColumnWidth?: boolean })._isExcelDefaultColumnWidth === true,
        colHeaderRowHeight: sheet.dimensions.colHeaderRowHeight as number,
        colWidth: sheet.dimensions.colWidth as number,
        rowHeaderColWidth: sheet.dimensions.rowHeaderColWidth as number,
        rowHeight: sheet.dimensions.rowHeight as number,
      };
    }
    // Designer-build parity (TASK 75): the Designer core always serialises print
    // settings with the default paper size; the plain build stays lazy.
    if (sheet._printInfo !== undefined || sheet._printInfoJSON !== undefined || designerSerializationMode())
      result.printInfo = sheet.printInfo()._toJSON();
    const backgroundImage = sheet._backgroundImageJSON();
    if (backgroundImage) result.backgroundImage = backgroundImage;
    else if (designerSerializationMode()) result.backgroundImage = null;
    /* TASK 144 (battery `insertSheet` + every key's whole-blob capture): the Designer-build
     * trial serialises `backgroundImage: null` for EVERY sheet (the member exists from the
     * first `toJSON()`), and the `null` shows up on freshly inserted sheets too. */
    // Trial (TASK 75 sweep): only the sheet option `printLineVisible` persists (through
    // the options diff above); the runtime `isPrintLineVisible()` toggle (the ribbon
    // command) is view-only and must not appear in the JSON.
    if (sheet.sortStateValue) result.sortState = { ...sheet.sortStateValue };
    if (sharedFormulas) result.sharedFormulas = sharedFormulas;
    // TASK 119: `doneTables` lets `workbook.toJSON`'s own tree pass stop at the cell tables
    // instead of walking a sheet's whole 1M-node table a second time.
    return serializeValueShared(serializeValueShared(result, doneTables), doneTables) as JsonRecord;
}

/**
 * TASK 145: `Workbook.fromJSON` defensive copy of one sheet's JSON. The old code deep-cloned the
 * whole sheet tree; for a big workbook that cloned the entire per-cell table (150 MB of JSON) only
 * to have `worksheetFromJSON` re-materialise every node from it anyway — the single biggest
 * fromJSON cost in the profile — and, worse, the clone DISSOLVED the shared style records that
 * `worksheetToJSON` interns, handing the per-object style caches hundreds of thousands of
 * identical-but-distinct records. The three cell-area subtrees are the only huge ones, and the
 * load path provably neither mutates nor retains them (cell nodes are rebuilt as `copy`, styles
 * are rebuilt as fresh `Style` instances), so a shallow copy of those suffices; every smaller
 * section keeps the full clone. With `ignoreStyle`/`ignoreFormula` the load path DOES delete
 * members inside the area subtrees, so those cases keep cloning them.
 */
export function ownedSheetJSON(raw: unknown, options: SerializationOptions): JsonRecord {
  const json = object(raw);
  const copy: JsonRecord = { ...json };
  const areas = options.ignoreStyle || options.ignoreFormula;
  for (const key of Object.keys(json)) {
    const value = json[key];
    if (value === null || typeof value !== 'object') continue;
    if (!areas && (key === 'data' || key === 'rowHeaderData' || key === 'colHeaderData'))
      copy[key] = Array.isArray(value) ? (value as unknown[]).slice() : { ...(value as JsonRecord) };
    else copy[key] = clone(value);
  }
  return copy;
}

export function worksheetFromJSON(sheet: Worksheet, settings: object): void {
    const json = object(settings);
    sheet._ioThemeColors = undefined;
    sheet._printInfo = undefined;
    sheet._printInfoJSON = json.printInfo ? { ...(json.printInfo as Record<string, unknown>) } : undefined;
    autoMergeInfosFromJSON(sheet, json.autoMergeRangeInfos);
    const background = json.backgroundImage;
    sheet._backgroundImage =
      background && typeof background === 'object'
        ? {
          src: (background as Record<string, unknown>).src ? String((background as Record<string, unknown>).src) : null,
          layout: (background as Record<string, unknown>).layout === 'repeat' ? 'repeat' : (background as Record<string, unknown>).layout === 'none' ? 'none' : undefined,
          paintOrder: (background as Record<string, unknown>).paintOrder === 'over-content' ? 'over-content' : (background as Record<string, unknown>).paintOrder === 'normal' ? 'normal' : undefined,
        }
        : { src: typeof background === 'string' && background ? background : null };
    sheet.areas.clear();
    sheet.viewCellStore = undefined;
    sheet.viewAreaCache = undefined;
    sheet.namedStyles.clear();
    sheet.names.clear();
    sheet.comments.clear();
    sheet.threadedComments.clear();
    sheet.dirty.clear();
    sheet.calcQueue.clear();
    sheet.metadata.clear();
    sheet.sheetName = String(json.name ?? sheet.sheetName);
    sheet.rows = new AxisLayout(Number(json.rowCount ?? 200), 20);
    sheet.cols = new AxisLayout(Number(json.columnCount ?? 20), 62);
    sheet.headerRows = new AxisLayout(Number(json.colHeaderRowCount ?? 1), 20);
    sheet.headerCols = new AxisLayout(Number(json.rowHeaderColCount ?? 1), 40);
    Object.assign(sheet.dimensions, {
      rowHeight: 20,
      colWidth: 62,
      colHeaderRowHeight: 20,
      rowHeaderColWidth: 40,
    });
    for (const [key, value] of Object.entries(object(json.defaults))) {
      // TASK 146 (defaultRowHeight battery): the boolean marker rides along for a faithful re-serialisation.
      if (key === '_isExcelDefaultColumnWidth' && typeof value === 'boolean') (sheet as { _isExcelDefaultColumnWidth?: boolean })._isExcelDefaultColumnWidth = value;
      else if (key in sheet.dimensions && typeof value === 'number') Reflect.set(sheet.defaults, key, value);
    }
    sheet.activeRow = Number(json.activeRow ?? 0);
    sheet.activeCol = Number(json.activeCol ?? 0);
    if (json.sortState) sheet.sortStateValue = { ...(json.sortState as Record<string, unknown>) } as never;
    sheet.settings = {
      visible: 1,
      zoomFactor: 1,
      frozenRowCount: 0,
      frozenColCount: 0,
      frozenTrailingRowCount: 0,
      frozenTrailingColCount: 0,
      frozenTrailingRowStickToEdge: true,
      frozenTrailingColumnStickToEdge: true,
      showRowOutline: true,
      showColumnOutline: true,
      leftCellIndex: 0,
      topCellIndex: 0,
    };
    for (const key of [...Object.keys(sheet.settings), 'theme'])
      if (json[key] !== undefined) sheet.settings[key] = json[key];
    if (!sheet.parent && json.isSelected !== undefined) sheet.settings.isSelected = json.isSelected;
    for (const key of Object.keys(sheet.options)) delete sheet.options[key];
    Object.assign(sheet.options, clone(worksheetDefaults));
    for (const key of [
      ...Object.keys(worksheetDefaults),
      'sheetTabColor',
      'selectionBackColor',
      'selectionBorderColor',
    ])
      if (json[key] !== undefined) mergeOptions(sheet.options, { [key]: json[key] });
    /* Trial (TASK 75 sweep): the serialized flag corresponds to the sheet OPTION; load
     * it AFTER the options rebuild above (the round-2 placement was wiped by the reset). */
    if (json.printLineVisible === true) sheet.options.printLineVisible = true;
    const storedProtection = sheet.options.protectionOptions as JsonRecord | undefined;
    if (storedProtection && (storedProtection.hashValue !== undefined || storedProtection.saltValue !== undefined || storedProtection.algorithmName !== undefined)) {
      const verifier: JsonRecord = {};
      for (const key of ['algorithmName', 'hashValue', 'saltValue', 'spinCount'])
        if (storedProtection[key] !== undefined) verifier[key] = storedProtection[key];
      for (const key of ['algorithmName', 'hashValue', 'saltValue', 'spinCount']) delete storedProtection[key];
      sheet._passwordVerifier = verifier;
    }
    sheet._passwordRequired = !!sheet.options.isProtected
      && isRealPasswordVerifier(sheet._passwordVerifier ?? storedProtection);
    const sharedRecord = object(json.sharedFormulas);
    const sharedGroups = new Map<string, { text: string; baseRow: number; baseColumn: number }>();
    for (const [si, raw] of Object.entries(sharedRecord)) {
      if (si === 'nextIndex') continue;
      const g = object(raw);
      if (typeof g.formula === 'string')
        sharedGroups.set(si, { text: g.formula, baseRow: Number(g.baseRow ?? 0), baseColumn: Number(g.baseColumn ?? 0) });
    }
    for (const [area, key] of [
      [VIEW, 'data'],
      [SheetArea.rowHeader, 'rowHeaderData'],
      [SheetArea.colHeader, 'colHeaderData'],
    ] as const) {
      const raw = object(json[key]),
        data = sheet.area(area);
      const styleInstanceCache = new WeakMap<object, ReturnType<typeof styleFromJSON>>();
      /* TASK 145: a tree that went through JSON.parse (the normal save→server→load round trip)
       * has one style record OBJECT per cell even when the contents are a handful of variants —
       * the identity WeakMap above misses every one of them and `styleFromJSON` ran ~1M times per
       * big load (profile: styleFromJSON + the Style prototype stub setters ≈ half the load time).
       * `styleFromRecord` keys the materialised Style by a CONTENT fingerprint (numeric hash +
       * canonical slot vector, same scheme the save-side style interner uses): equal records share
       * one instance. Sharing is invisible — every in-model style mutation goes through
       * copy-on-write (`_setStyleProperty` clones first), exactly like the per-record sharing this
       * loop already did since TASK 119. Identity hits stay free (toJSON's own shared records). */
      const styleFromRecord = recordStyleInterner(styleInstanceCache);
      /* TASK 119: 1M times per big import, the per-key loop below asks the generic value
       * deserialiser about `value`/`formula` — a plain string that is not a `/OADate(…)` marker
       * needs none of it, so it is copied straight over (the same fast path
       * `deserializeValue` grew in TASK 119). */
      const plainText = (v: unknown): v is string =>
        typeof v === 'string' && (v.charCodeAt(0) !== 47 || v.charCodeAt(1) !== 79);
      for (const [r, row] of Object.entries(object(raw.dataTable)))
        for (const [c, node] of Object.entries(object(row))) {
          // TASK 119: the `style` subtree is re-materialised by `styleFromJSON` below — running the
          // generic (deep-cloning) value deserialiser over it too doubled the per-cell import work.
          const src = object(node);
          let cell: CellData;
          if (src.typeName === 'SparklineExValue') cell = deserializeValue(node) as CellData;
          else {
            // TASK 119: a cell node is a handful of keys; the plain-text ones (99 % of the values
            // of a text-heavy sheet) are copied over without touching the deep deserialiser.
            // TASK 145: for-in instead of `Object.keys(src)` — the parsed nodes are plain objects,
            // so no key array is allocated per cell (≈1M per big load, GC pressure in the profile).
            const copy: Record<string, unknown> = {};
            for (const key in src) {
              if (key === 'style') continue;
              const v = src[key];
              copy[key] = plainText(v) ? v : deserializeValue(v);
            }
            cell = copy as CellData;
          }
          const srcStyle = src.style as unknown;
          if (srcStyle !== undefined) {
            if (typeof srcStyle === 'object' && srcStyle !== null) {
              // TASK 119: materialise ONE Style instance per source style record. In-workbook
              // mutation goes through copy-on-write (_setStyleProperty clones first), so sharing is
              // invisible — but it collapses the 1M styleFromJSON+font-parse calls of a big import
              // into one per distinct format and lets the renderer's style caches hit.
              // TASK 145: equality now also extends across content-equal but distinct record
              // objects (see `styleContentCache` above).
              cell.style = styleFromRecord(srcStyle as object);
            } else cell.style = styleFromJSON(srcStyle);
          }
          if (cell.formula !== undefined && typeof cell.formula === 'object') {
            const group = sharedGroups.get(String((cell.formula as JsonRecord).si));
            const text = group && expandSharedFormula(group.text, group.baseRow, group.baseColumn, +r, +c);
            if (text) cell.formula = text;
            else delete cell.formula;
          }
          data.cells.setFresh(+r, +c, cell);
        }
      for (const [map, name] of [
        [data.rowStyles, 'rowDataArray'],
        [data.colStyles, 'columnDataArray'],
      ] as const)
        for (const [i, node] of Object.entries(object(raw[name]))) {
          // TASK 144: a loaded `null` style member re-serialises as `null` (see `markLoadedNull`).
          if (node === null) markLoadedNull(sheet, map, +i);
          else if (node && object(node).style !== undefined) {
            // TASK 145: object records go through the interning fast path.
            const rowStyle = object(node).style;
            map.set(+i, typeof rowStyle === 'object' && rowStyle !== null ? styleFromRecord(rowStyle as object) : styleFromJSON(rowStyle));
          }
        }
      const node = object(raw.defaultDataNode);
      if (node.style !== undefined) {
        const style = styleFromJSON(node.style);
        data.defaultStyle =
          typeof style === 'string' ? Object.assign(new Style(), { parentName: style }) : style;
        // TASK 138 (`n-ctrl-page-down` + the `official-blank/model` round-trip fixtures): a
        // `defaultDataNode` that arrives from source JSON is EXPLICIT content the trial keeps on
        // re-serialize, so mark it realized here (a headless round-trip must still emit it).
        sheet._defaultNodeRealized = true;
      }
      data.tag = deserializeValue(node.tag);
      // TASK 139 (battery `g4.fromJSON_api`, official `data.defaultDataNode (missing)` after
      // `fromJSON({data:{dataTable:…}})`): a supplied data block REPLACES the area's data node —
      // without `defaultDataNode` in the input the serialised node disappears (the runtime default
      // style keeps rendering the sheet like the trial does).
      if (Object.keys(raw).length && raw.defaultDataNode === undefined) data.omitDefaultNode = true;
      else if (raw.defaultDataNode !== undefined) delete data.omitDefaultNode;
    }
    for (const [axis, key] of [
      [sheet.rows, 'rows'],
      [sheet.cols, 'columns'],
      [sheet.headerCols, 'rowHeaderColInfos'],
      [sheet.headerRows, 'colHeaderRowInfos'],
    ] as const)
      for (const [i, raw] of Object.entries(object(json[key]))) {
        if (!raw) {
          /* TASK 144: keep the loaded `null` member (the trial re-serialises it as `null`;
           * see `markLoadedNull`). */
          if (raw === null) markLoadedNull(sheet, axis, +i);
          continue;
        }
        const node = object(raw);
        if (typeof node.size === 'number') axis.setSize(+i, node.size);
        if (node.visible === false) axis.setVisible(+i, false);
        // Trial (TASK 75): an explicit `visible: true` record survives a load/save round-trip.
        else if (node.visible === true) axis.setVisible(+i, true);
        const metadata = { ...node };
        delete metadata.size;
        delete metadata.visible;
        // TASK 132 (trial `t132-s2`): `columns` entries that carry a binding `name`
        // restore the binding — its formatter/cellType/size/visible apply again even
        // though no data is (or can be) serialized.
        if (key === 'columns' && typeof node.name === 'string') {
          for (const bindingKey of ['name', 'displayName', 'formatter', 'cellType']) delete metadata[bindingKey];
          const binding: import('./sheet-cells.js').SheetColumnBinding = { name: node.name };
          if (typeof node.displayName === 'string') binding.displayName = node.displayName;
          if (typeof node.formatter === 'string') binding.formatter = node.formatter;
          if (typeof node.visible === 'boolean') binding.visible = node.visible;
          if (typeof node.size === 'number') binding.size = node.size;
          if (node.cellType) {
            const type = cellTypeFromJSON(node.cellType);
            if (type) binding.cellType = type;
          }
          sheet.boundColumns.set(+i, binding);
          sheet.hasBoundValues = true;
        }
        if (Object.keys(metadata).length) {
          let map = sheet.metadata.get(axis);
          if (!map) sheet.metadata.set(axis, (map = new Map()));
          map.set(+i, metadata);
        }
      }
    for (const [area, key] of [
      [VIEW, 'spans'],
      [SheetArea.rowHeader, 'rowHeaderSpan'],
      [SheetArea.colHeader, 'colHeaderSpan'],
    ] as const)
      for (const raw of list(json[key])) {
        const s = object(raw);
        sheet.area(area).spans.push(
          new Range(Number(s.row), Number(s.col), Number(s.rowCount), Number(s.colCount)),
        );
      }
    const selections = object(json.selections);
    sheet.selections =
      json.selections === undefined
        ? [new Range(0, 0, 1, 1)]
        : Object.entries(selections)
            .filter(([key]) => key !== 'length' && key !== 'activeSelectedRangeIndex')
            .map(([, raw]) => {
              const s = object(raw);
              return new Range(Number(s.row), Number(s.col), Number(s.rowCount), Number(s.colCount));
            });
    for (const raw of list(json.namedStyles)) {
      const style = styleFromJSON(raw);
      if (typeof style !== 'string') sheet.addNamedStyle(style);
    }
    for (const raw of list(json.names)) {
      const n = object(raw);
      sheet.addCustomName(
        String(n.name),
        String(n.formula),
        Number(n.row ?? 0),
        Number(n.col ?? 0),
        n.comment as string | undefined,
        Boolean(n.isReadOnly),
      );
    }
    for (const raw of list(json.comments)) {
      const c = new Comment();
      c.fromJSON(object(raw));
      sheet.comments.set(c.rowIndex(), c.colIndex(), c);
    }
    if (json.c && typeof json.c === 'object') sheet.comments._fromSheetJSON(json.c as JsonRecord);
    if (json.threadedComments && typeof json.threadedComments === 'object')
      sheet.threadedComments.fromJSON(json.threadedComments as JsonRecord);
    sheet.validationRecords = [];
    for (const raw of list(json.validations)) {
      const record = validatorFromJSON(raw);
      sheet.validationRecords.push(record.record);
      for (const rect of record.record.ranges)
        for (let r = rect.row; r < rect.row + rect.rowCount; r++)
          for (let c = rect.col; c < rect.col + rect.colCount; c++)
            sheet.ensure(r, c).validator = record.validator;
    }
    sheet.floatingObjects._fromJSON(list(json.floatingObjects).map(object));
    sheet.pictures._fromJSON(list(json.floatingObjects).map(object));
    sheet.shapes._fromJSON(list(json.shapes).map(object).filter(o => !isSlicerShapeJson(o) && Number(o.shapeType) !== 8 && Number(o.shapeType) !== 9));
    sheet.charts._fromShapesJSON(list(json.shapes).map(object).filter(o => Number(o.shapeType) === 8));
    sheet.dataCharts._fromShapesJSON(list(json.shapes).map(object).filter(o => Number(o.shapeType) === 9));
    sheet.sparklineCells.clear();
    for (const raw of list(json.sparklineGroups)) {
      const g = object(raw), setting = new SparklineSetting(object(g.setting) as Record<string, string | number | boolean>), group = new SparklineGroup(Number(g.sparklineType), setting);
      for (const data of list(g.sparklines)) { const spark = Sparkline.fromJSON(object(data), group.sparklineType, setting); spark._sheet = sheet; group.add(spark); sheet.sparklineCells.set(`${spark.row}:${spark.column}`, spark); }
    }
    sheet.conditionalFormats.fromJSON(json.conditionalFormats ?? {});
    sheet.cellStates._fromJSON(json.cellStates);
    sheet.tables._clear();
    sheet.tables._fromJSON(json.tables);
    sheet.slicers.fromJSON(json.slicers);
    sheet.rowOutlines.fromJSON(json.rowOutlines ?? { items: [] });
    sheet.columnOutlines.fromJSON(json.columnOutlines ?? { items: [] });
    if (json.rowFilter) {
      const filter = filterFromJSON(json.rowFilter);
      sheet.rowFilterValue = filter;
      filter._attach(sheet);
      for (const row of ((json.rowFilter as JsonRecord).filteredOutRows as number[] | undefined) ?? [])
        sheet.setRowVisible(row, false);
    } else sheet.rowFilterValue = null;
    const known = new Set([
      'name',
      'rowCount',
      'columnCount',
      'rowHeaderColCount',
      'colHeaderRowCount',
      'activeRow',
      'activeCol',
      'data',
      'rowHeaderData',
      'colHeaderData',
      'rows',
      'columns',
      'rowHeaderColInfos',
      'colHeaderRowInfos',
      'defaultData',
      'spans',
      'rowHeaderSpan',
      'colHeaderSpan',
      'selections',
      'comments',
      'c',
      'threadedComments',
      'validations',
      'conditionalFormats',
      'cellStates',
      'tables',
      'pivotTables',
      'slicers',
      'rowFilter',
      'rowOutlines',
      'columnOutlines',
      'namedStyles',
      'names',
      'defaults',
      'index',
      'order',
      'isSelected',
      'printInfo',
      'sharedFormulas',
      'sortState',
      'backgroundImage',
      'gantt',
      ...Object.keys(sheet.settings),
      ...Object.keys(sheet.options),
    ]);
    sheet.extraJSON = Object.fromEntries(
      Object.entries(json)
        .filter(([key]) => !known.has(key))
        .map(([key, value]) => [key, clone(value)]),
    );
    sheet.invalidateLayout();
}
