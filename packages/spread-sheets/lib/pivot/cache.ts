import type { CacheField } from './engine-model.ts';
import type { PivotDataType } from './types.ts';
import { buildCacheField } from './cache-build-field.ts';
import { addDerivedField, regroupField } from './cache-derived-fields.ts';
export class PivotCache {
  fields: CacheField[] = [];
  rows: unknown[][] = [];
  fieldIndex = new Map<string, number>();

  build(fields: string[], rows: unknown[][]): void {
    this.rows = rows;
    this.fields = fields.map((name, col) => this.#buildField(name, col));
    this.fieldIndex = new Map(fields.map((name, i) => [name, i]));
  }

  /** Display value of one cell of the cache (derived columns included). */
  displayValue(row: number, index: number): unknown {
    const field = this.fields[index];
    if (field?.column) return field.column[row] ?? null;
    return this.rows[row]?.[index];
  }

  /** Value used by aggregations (raw column when a number group overlays it). */
  aggregateValue(row: number, index: number): unknown {
    const field = this.fields[index];
    if (field?.column && !field.keepRaw) return field.column[row] ?? null;
    return this.rows[row]?.[index];
  }

  #buildField(name: string, col: number): CacheField {
    return buildCacheField.call(this, name, col);
  }

  rawText(row: number, field: string): string | null {
    const index = this.fieldIndex.get(field);
    if (index === undefined) return null;
    const value = this.displayValue(row, index);
    if (value == null || value === '') return null;
    if (value instanceof Date) return String(value.getTime());
    return String(value);
  }

  numeric(row: number, field: string): number | null {
    const index = this.fieldIndex.get(field);
    if (index === undefined) return null;
    const value = this.rows[row]?.[index];
    return typeof value === 'number' ? value : null;
  }

  /** Add (or replace) a derived cache field computed per source row. */
  addDerivedField(
    name: string,
    column: (string | null)[],
    dataType: PivotDataType,
    itemsOverride?: string[],
  ): void {
    addDerivedField.call(this, name, column, dataType, itemsOverride);
  }

  /** Turn an existing field into a grouped one (number grouping in place). */
  regroupField(name: string, column: (string | null)[], items: string[]): void {
    regroupField.call(this, name, column, items);
  }
}
