import { asRecord } from '../../object-access.ts';
import { Slicer } from './slicer.ts';
import {
  pivotConnectionNames,
  pivotConnectionTargets,
  connectPivotSlicer,
  disconnectPivotSlicer,
  connectPivotObject,
} from './pivot-slicer-connections.ts';
import type { PivotSlicerTarget } from './pivot-slicer-target.ts';
import type { Worksheet } from '../../worksheet.ts';
import {
  resyncPivotSlicer,
  restorePivotSelection,
} from './pivot-slicer-restore.ts';
import { PivotTableStyle } from '../../pivot/theme.ts';
import type { JsonRecord } from '../../serialization.ts';
import {
  pivotConnectionToJson,
  pivotConnectionFromJson,
} from './pivot-connection-json.ts';

/** Common pivot-connection behaviour implemented over the host slicer. */
export abstract class PivotBoundSlicer extends Slicer {
  /** Selection saved by fromJSON while the pivot table was not loaded yet. */
  protected abstract fieldName(): string;
  protected abstract pushSelection(): void;
  protected abstract resetSelection(): void;

  protected names(): string[] {
    return pivotConnectionNames(this);
  }

  protected pivots(): PivotSlicerTarget[] {
    return pivotConnectionTargets(this);
  }

  /** Collega una pivot esistente per nome e applica la selezione corrente; lancia un errore se non la trova. */
  connectPivotTable(ptName: string): void {
    connectPivotSlicer(this, ptName);
  }

  /** Interrompe gli aggiornamenti successivi della selezione senza cancellare il filtro corrente del report. */
  disconnectPivotTable(ptName: string): void {
    disconnectPivotSlicer(this, ptName);
  }

  isConnectedPivotTable(ptName: string): boolean {
    return this.names().includes(String(ptName));
  }
  getConnectedPivotTableNameList(): string[] {
    return [...this.names()];
  }
  getAllConnectedPivotTables(): unknown[] {
    return this.pivots();
  }
  getAllPivotTables(): unknown[] {
    // Structural hosts may not have the pivot table manager installed.
    const holder = this._sheet as unknown as {
      pivotTables?: { all(): unknown[] };
    };
    return holder.pivotTables?.all() ?? [];
  }
  override sheet(): Worksheet | undefined {
    return this._sheet;
  }

  /** @internal PivotTable.connectSlicer() entry points (duck-typed contract). */
  _connectPivot(pivot: object): void {
    connectPivotObject(this, pivot);
  }

  // PivotTable.connectSlicer passes a structural object whose name getter is required.
  _disconnectPivot(pivot: object): void {
    this.disconnectPivotTable((pivot as { name(): string }).name());
  }
  _connectedPivots(): object[] {
    return this.pivots();
  }
  _connectedPivotNames(): string[] {
    return [...this.names()];
  }

  /** Pivot relayout: adopt new/removed items without touching the selection. */
  _refreshFromPivot(): void {
    this._refreshData();
    this._sheet?._view()?.schedule();
  }

  /** @internal The pivot was restored after this slicer (JSON load): re-apply the selection. */
  _resyncFromPivot(): void {
    resyncPivotSlicer(this);
  }

  /** Exclusive-index selection saved by fromJSON while the pivot table was
   *  not loaded yet. Accessor-backed (no class field): subclass field
   *  initialisers must not clobber a selection restored before the resync. */
  protected get pendingIndexes(): number[] | null {
    return this._pending ?? null;
  }
  protected _pending?: number[] | null;

  /** @internal Restore path: apply the selection saved from `slicerCaches`. */
  _restoreSelection(exclusiveIndexes: number[] | null): void {
    restorePivotSelection(this, exclusiveIndexes);
  }

  protected _dataKeys(): readonly string[] {
    return [];
  }

  protected _applySelectionIndexes(indexes: readonly number[]): void {
    void indexes;
  }

  protected abstract _refreshData(): void;

  /** Pivot-style slots: getter/setter pairs over a private store. These mirror
   *  the trial's API state; the visible drawing is driven by `style()`. */
  protected pivotStyle(name: string, value?: unknown): unknown {
    const store = asRecord((this.customProps.pivotStyles ??= {}));
    if (value === undefined) return store[name];
    // Public style slots accept unknown; forward the raw constructor argument unchanged.
    store[name] =
      value instanceof PivotTableStyle
        ? value
        : new PivotTableStyle(value as never);
    return this;
  }

  protected stripSize(name: string, value?: number): unknown {
    // Strip sizes share a raw JSON store; the existing getter returns its number verbatim.
    const store = (this.customProps.pivotStrips ??= {}) as Record<
      string,
      number
    >;
    if (value === undefined) return store[name] ?? 1;
    store[name] = Number(value) || 0;
    return this;
  }

  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  blankRowStyle(value?: unknown): unknown {
    return this.pivotStyle('blankRowStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  columnSubheading1Style(value?: unknown): unknown {
    return this.pivotStyle('columnSubheading1Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  columnSubheading2Style(value?: unknown): unknown {
    return this.pivotStyle('columnSubheading2Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  columnSubheading3Style(value?: unknown): unknown {
    return this.pivotStyle('columnSubheading3Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  firstColumnStyle(value?: unknown): unknown {
    return this.pivotStyle('firstColumnStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  firstHeaderCellStyle(value?: unknown): unknown {
    return this.pivotStyle('firstHeaderCellStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  firstRowStripeStyle(value?: unknown): unknown {
    return this.pivotStyle('firstRowStripeStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  firstColumnStripeStyle(value?: unknown): unknown {
    return this.pivotStyle('firstColumnStripeStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  grandTotalColumnStyle(value?: unknown): unknown {
    return this.pivotStyle('grandTotalColumnStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  grandTotalRowStyle(value?: unknown): unknown {
    return this.pivotStyle('grandTotalRowStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  headerRowStyle(value?: unknown): unknown {
    return this.pivotStyle('headerRowStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  reportFilterLabelsStyle(value?: unknown): unknown {
    return this.pivotStyle('reportFilterLabelsStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  reportFilterValuesStyle(value?: unknown): unknown {
    return this.pivotStyle('reportFilterValuesStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  rowSubheading1Style(value?: unknown): unknown {
    return this.pivotStyle('rowSubheading1Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  rowSubheading2Style(value?: unknown): unknown {
    return this.pivotStyle('rowSubheading2Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  rowSubheading3Style(value?: unknown): unknown {
    return this.pivotStyle('rowSubheading3Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  secondColumnStripeStyle(value?: unknown): unknown {
    return this.pivotStyle('secondColumnStripeStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  secondRowStripeStyle(value?: unknown): unknown {
    return this.pivotStyle('secondRowStripeStyle', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  subtotalColumn1Style(value?: unknown): unknown {
    return this.pivotStyle('subtotalColumn1Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  subtotalColumn2Style(value?: unknown): unknown {
    return this.pivotStyle('subtotalColumn2Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  subtotalColumn3Style(value?: unknown): unknown {
    return this.pivotStyle('subtotalColumn3Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  subtotalRow1Style(value?: unknown): unknown {
    return this.pivotStyle('subtotalRow1Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  subtotalRow2Style(value?: unknown): unknown {
    return this.pivotStyle('subtotalRow2Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  subtotalRow3Style(value?: unknown): unknown {
    return this.pivotStyle('subtotalRow3Style', value);
  }
  /** Legge o memorizza lo stile di una regione; non viene applicato al rendering dello slicer. */
  wholeTableStyle(value?: unknown): unknown {
    return this.pivotStyle('wholeTableStyle', value);
  }
  /** Legge o memorizza la dimensione della banda; non viene applicata al rendering dello slicer. */
  firstColumnStripSize(value?: number): unknown {
    return this.stripSize('firstColumnStripSize', value);
  }
  /** Legge o memorizza la dimensione della banda; non viene applicata al rendering dello slicer. */
  firstRowStripSize(value?: number): unknown {
    return this.stripSize('firstRowStripSize', value);
  }
  /** Legge o memorizza la dimensione della banda; non viene applicata al rendering dello slicer. */
  secondColumnStripSize(value?: number): unknown {
    return this.stripSize('secondColumnStripSize', value);
  }
  /** Legge o memorizza la dimensione della banda; non viene applicata al rendering dello slicer. */
  secondRowStripSize(value?: number): unknown {
    return this.stripSize('secondRowStripSize', value);
  }

  protected connectionToJson(json: JsonRecord): JsonRecord {
    return pivotConnectionToJson(this, json);
  }

  protected connectionFromJson(json: JsonRecord): void {
    pivotConnectionFromJson(this, json);
  }
}
