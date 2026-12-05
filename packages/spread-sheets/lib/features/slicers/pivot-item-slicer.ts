import { PivotBoundSlicer } from './pivot-bound-slicer.ts';
import { PivotSlicerData } from './pivot-item-data.ts';
import type { Worksheet } from '../../worksheet.ts';
import {
  bindPivotItems,
  pushPivotItems,
  applyPivotItemIndexes,
} from './pivot-item-binding.ts';
import type { JsonRecord } from '../../serialization.ts';
import { pivotItemCacheJson } from './pivot-item-cache.ts';

/**
 * Filtro interattivo degli elementi collegato a uno o più report pivot. Crealo
 * tramite la raccolta di slicer del foglio per impostare il collegamento al campo.
 * @remarks Parziale: gli accessori di stili regionali e bande specifici della pivot memorizzano metadati;
 * il controllo visibile usa invece lo stile ordinario dello slicer.
 */
export class PivotTableItemSlicer extends PivotBoundSlicer {
  private pivotData: PivotSlicerData | null = null;

  constructor(name?: string) {
    super(name ?? 'pivotSlicer1');
    this.customProps.type = 'pivot';
    this.customProps.pivotTables = [];
    this.customProps.captionName = '';
  }

  /** Bind to a worksheet pivot; the collection calls this after creation. */
  _bindPivot(sheet: Worksheet, ptName: string, field: string): void {
    bindPivotItems(this, sheet, ptName, field);
  }

  override nameInFormula(): string {
    return `SlicerCache_${this.columnNameValue}`;
  }
  sourceName(): string {
    return this.columnNameValue;
  }
  protected fieldName(): string {
    return this.columnNameValue;
  }

  protected pushSelection(): void {
    pushPivotItems(this);
  }

  protected resetSelection(): void {
    for (const pivot of this.pivots())
      pivot._setSlicerSelection(this.columnNameValue, null);
  }

  protected _refreshData(): void {
    this.pivotData?.refresh();
  }

  /** Aggiorna i dati degli elementi, riapplica la selezione ai report collegati e pianifica il ridisegno. */
  override refresh(): void {
    this.pivotData?.refresh();
    this.pushSelection();
    this._sheet?._view()?.schedule();
  }

  protected _dataKeys(): readonly string[] {
    return this.pivotData?.keys ?? [];
  }

  /** Trial: item slicers cache a `{x, s, nd}` entry per displayed item. */
  _toCacheJSON(tabId: number): JsonRecord | null {
    return pivotItemCacheJson(this, tabId);
  }

  /** @internal Re-apply a selection restored from `slicerCaches` (exclusive indexes). */
  _restoreSelection(exclusiveIndexes: number[] | null): void {
    if (exclusiveIndexes === null) {
      this._pending = null;
      return;
    }
    this._refreshData();
    if (this._dataKeys().length) this._applySelectionIndexes(exclusiveIndexes);
    else this._pending = [...exclusiveIndexes];
  }

  protected _applySelectionIndexes(indexes: readonly number[]): void {
    applyPivotItemIndexes(this, indexes);
  }

  override toJSON(): JsonRecord {
    const json = super.toJSON();
    json.type = 'pivot';
    delete json.tableName;
    return json;
  }

  override fromJSON(json: JsonRecord): void {
    super.fromJSON(json);
    // The pivot binding and the item selection live in the workbook
    // `slicerCaches` section; explicit keys are only a compatibility fallback.
    const names = (
      Array.isArray(json.pivotTableNames)
        ? json.pivotTableNames
        : [json.pivotTableName]
    )
      .map(String)
      .filter((name) => name && name !== 'undefined');
    if (names.length) this.customProps.pivotTables = names;
    if (typeof json.columnName === 'string' && json.columnName)
      this.columnNameValue = json.columnName;
  }
}
