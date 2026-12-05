import type {
  IDataPosition,
  IPivotArea,
  IPivotStyle,
  IPivotTableOption,
  PivotSource,
} from './types.ts';
import type { PivotSheet } from './pivot-table-sheet.ts';
import { DataPosition, PivotTableLayoutType } from './types.ts';
import { PivotTableTheme } from './theme.ts';
import type { ResolvedSource } from './source.ts';
import { PivotCache } from './engine.ts';
import type { PivotFieldModel } from './engine.ts';
import { ConditionRuleBase } from '../features/cf-base.ts';
import type { PivotLayoutModel } from './layout.ts';
import { PivotTableViewManager } from './views.ts';
import type { DerivedColumn } from './grouping.ts';
import { DEFAULT_OPTIONS } from './pivot-table-defaults.ts';
import { resolveTheme, themeKeyOf } from './pivot-table-style-utils.ts';
import type { PivotTablePrivateMethods } from './pivot-table-private-methods.ts';
import { installPivotTableMethods } from './pivot-table-methods.ts';
import { instanceProperties } from '../not-implemented.ts';
import './pivot-table-api.ts';
/**
 * GC.Spread.Pivot.PivotTable (TASK 41 items 1-4).
 * Owns the field model, builds the virtual grid (layout.ts) and writes it
 * into worksheet cells; the public API follows the v19.2.5 contract.
 */
export type { PivotSheet, SlicerLike } from './pivot-table-sheet.ts';
export {
  resolveTheme,
  themeKeyOf,
  getBuiltInTheme,
} from './pivot-table-style-utils.ts';
let cacheIdCounter = 100000000;

/**
 * Riepiloga i record sorgente raggruppando i campi e aggregando i valori nelle
 * celle del foglio. Crea una pivot associata ai dati tramite il gestore delle tabelle pivot del foglio;
 * aggiornare la pivot o modificarne il layout riscrive il suo intervallo di output.
 * @example
 * const pivot = sheet.pivotTables.add('SalesSummary', 'Data!A1:C10', 0, 5);
 * pivot.refresh();
 */
export class PivotTable {
  /** Impostazioni di comportamento del layout; usa refresh per applicare le modifiche dirette alle opzioni. */
  options: IPivotTableOption;

  private sheet: PivotSheet;
  private row: number;
  private col: number;
  private pivotName: string;
  private layout: PivotTableLayoutType;
  private themeObject: PivotTableTheme | undefined;
  private themeKey: string;
  private sourceInput: PivotSource;
  private resolved: ResolvedSource | undefined;
  private cache = new PivotCache();
  private models: PivotFieldModel[] = [];
  private collapsed = new Map<string, Set<string>>();
  /** Items that were collapsed once and expanded again (trial keeps `false` entries). */
  private expanded = new Map<string, Set<string>>();
  /** Rows surviving the axis label filters (undefined = all rows). */
  private filteredRows: Set<number> | undefined;
  private overwrite = new Map<string, number>();
  private customStyles: IPivotStyle[] = [];
  /** TASK 46: pivot conditional format rules registered via addConditionalRule. */
  private conditionalRules: { areas: IPivotArea[]; rule: ConditionRuleBase }[] =
    [];
  private valuePos: IDataPosition = {
    positionType: DataPosition.col,
    positionIndex: 0,
    display: false,
  };
  private layoutModel: PivotLayoutModel | undefined;
  /** Axis geometry remembered for the trial JSON (`firstDataRow` etc.). */
  private axis = {
    headerRows: 1,
    labelCols: 1,
    valuesOuter: false,
    colFields: 0,
    valueFields: 0,
    contentTop: 0,
  };
  private written: { row: number; col: number }[] = [];
  private suspendCount = 0;
  private cacheId = String(++cacheIdCounter);
  /** workbook-level pivot cache record (trial JSON shape, `pivotCaches`). */
  _autoRefresh = false;
  _showDataAsList: { valueFieldName: string; showDataAsInfo: unknown }[] = [];
  /** Cells the value formatter was written to (so removing it can reset them). */
  private _formatterWritten = new Set<string>();
  /** Attached PivotPanel instances; re-rendered after every model change (TASK 47). */
  _panelInstances = new Set<{ _onModelChanged(): void }>();
  _showNoData = new Map<string, boolean>();
  // ---- TASK 42 state
  /** Saved pivot views (`pivotTable.views`, trial `pivotTables[].views` JSON). */
  readonly views: PivotTableViewManager;
  /** Field groups in cache order (date/text add fields, number regroups). */
  private groups: {
    name: string;
    kind: 'date' | 'number' | 'text';
    origin: string;
    spec: Record<string, unknown>;
  }[] = [];
  /** Calculated value fields (`name -> formula`). */
  private calcFields = new Map<string, string>();
  /** Derived cache data from the last build (labels + `fieldGroup` JSON). */
  private derived = new Map<
    string,
    DerivedColumn & { kind: string; origin: string }
  >();

  constructor(
    name: string,
    sheet?: unknown,
    row?: number,
    col?: number,
    layout?: PivotTableLayoutType,
    style?: string | PivotTableTheme,
    options?: IPivotTableOption,
    _layoutModel?: unknown,
  ) {
    this.pivotName = String(name ?? '');
    // The public constructor accepts an opaque sheet; internally only the structural pivot surface is used.
    this.sheet = sheet as PivotSheet;
    this.row = row ?? 0;
    this.col = col ?? 0;
    /* TASK 116 (measured on the trial): `pivotTables.add(name, source, row, col)` without a
     * layout type yields layoutType() === PivotTableLayoutType.outline (the JSON carries
     * compact:false, outline:true). Compact is only selected explicitly (or on JSON restore
     * without the trial's flags). */
    this.layout = layout ?? PivotTableLayoutType.outline;
    this.options = { ...DEFAULT_OPTIONS, ...(options ?? {}) };
    this.themeKey = 'light0';
    this.themeObject = resolveTheme(style, this.sheet);
    if (this.themeObject) this.themeKey = themeKeyOf(this.themeObject);
    this.sourceInput = '';
    this.views = new PivotTableViewManager(
      (config) => this.deserialize(config),
      () => this.serialize(),
    );
  }

  private _stale = false;
  private _lastEmitted = 0;

  declare private _buildCache: PivotTablePrivateMethods['_buildCache'];
  declare private _applyGroupsToCache: PivotTablePrivateMethods['_applyGroupsToCache'];
  declare private _materialiseCalcItems: PivotTablePrivateMethods['_materialiseCalcItems'];
  declare private areaFields: PivotTablePrivateMethods['areaFields'];
  declare private fieldInfo: PivotTablePrivateMethods['fieldInfo'];
  declare private cacheType: PivotTablePrivateMethods['cacheType'];
  declare private _cacheItemCount: PivotTablePrivateMethods['_cacheItemCount'];
  declare private _sheetSlicer: PivotTablePrivateMethods['_sheetSlicer'];
  declare private _connectedPivots: PivotTablePrivateMethods['_connectedPivots'];
  declare private _ensureFieldModel: PivotTablePrivateMethods['_ensureFieldModel'];
  declare private _slicerRowFilter: PivotTablePrivateMethods['_slicerRowFilter'];
  declare private fieldFor: PivotTablePrivateMethods['fieldFor'];
  declare private formatterForValue: PivotTablePrivateMethods['formatterForValue'];
  declare private formatterForLabel: PivotTablePrivateMethods['formatterForLabel'];
  declare private nodeKey: PivotTablePrivateMethods['nodeKey'];
  declare private findValueCell: PivotTablePrivateMethods['findValueCell'];
  declare private cellAt: PivotTablePrivateMethods['cellAt'];
  declare private _matchesDataCaption: PivotTablePrivateMethods['_matchesDataCaption'];
  declare private matchesArea: PivotTablePrivateMethods['matchesArea'];
  declare private headerFieldOf: PivotTablePrivateMethods['headerFieldOf'];
  declare private stylesFor: PivotTablePrivateMethods['stylesFor'];
  declare private restoreGroupingAndCalc: PivotTablePrivateMethods['restoreGroupingAndCalc'];
  declare private allItemsOrdered: PivotTablePrivateMethods['allItemsOrdered'];
  declare private pivotFilterJson: PivotTablePrivateMethods['pivotFilterJson'];
  declare private serialiseItems: PivotTablePrivateMethods['serialiseItems'];
  declare private restorePivotFilters: PivotTablePrivateMethods['restorePivotFilters'];
  declare private _markStale: PivotTablePrivateMethods['_markStale'];
  declare private serializeField: PivotTablePrivateMethods['serializeField'];
  declare private rowItemsJson: PivotTablePrivateMethods['rowItemsJson'];
  declare private columnItemsJson: PivotTablePrivateMethods['columnItemsJson'];
  declare private axisItemIndex: PivotTablePrivateMethods['axisItemIndex'];
  declare private _refreshSheetSlicers: PivotTablePrivateMethods['_refreshSheetSlicers'];
  declare private _emitChanged: PivotTablePrivateMethods['_emitChanged'];
  declare private clearWritten: PivotTablePrivateMethods['clearWritten'];
  declare private writeCell: PivotTablePrivateMethods['writeCell'];
  declare private visibleItems: PivotTablePrivateMethods['visibleItems'];
  declare private filteredItemSet: PivotTablePrivateMethods['filteredItemSet'];
  declare private valuesRowShown: PivotTablePrivateMethods['valuesRowShown'];
  declare private subtotalShown: PivotTablePrivateMethods['subtotalShown'];
  declare private isCollapsedItem: PivotTablePrivateMethods['isCollapsedItem'];
  declare private pageSelection: PivotTablePrivateMethods['pageSelection'];
  declare private rowsFor: PivotTablePrivateMethods['rowsFor'];
  declare private computeFilteredRows: PivotTablePrivateMethods['computeFilteredRows'];
  declare private buildLayout: PivotTablePrivateMethods['buildLayout'];
  declare private cellValueFor: PivotTablePrivateMethods['cellValueFor'];
  declare private evalCalcItem: PivotTablePrivateMethods['evalCalcItem'];
  declare private rawAggregate: PivotTablePrivateMethods['rawAggregate'];
  declare private rawAggregateValue: PivotTablePrivateMethods['rawAggregateValue'];
  declare private valueModelNamed: PivotTablePrivateMethods['valueModelNamed'];
  declare private labelIndent: PivotTablePrivateMethods['labelIndent'];
  declare private nodeFields: PivotTablePrivateMethods['nodeFields'];
  declare private _typedItem: PivotTablePrivateMethods['_typedItem'];
}

installPivotTableMethods(PivotTable.prototype);

// TASK 102: declared data properties; the constructor stores the options bag and the
// view manager on every instance.
instanceProperties(PivotTable, 'options', 'views');
