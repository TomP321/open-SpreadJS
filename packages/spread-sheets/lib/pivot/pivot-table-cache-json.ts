import { cacheRawItems } from './pivot-table-cache-raw-items.ts';
import { cacheFieldsJson } from './pivot-table-cache-fields-json.ts';
import { entityKind, usDateFromKey } from './pivot-table-json-utils.ts';
import { indexToLetters } from './source.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCacheJsonMethods = {
  /** Workbook-level `pivotCaches` record entry (trial JSON shape). */
  _cacheJSON(): Record<string, unknown> {
    const source =
      typeof this.getSource() === 'string' ? String(this.getSource()) : '';
    const cacheId = Number(this.cacheId) || 1;
    const { rawItems, numberGrouped } = cacheRawItems.call(this);
    const { fields, calculatedItems, calcItemCount } = cacheFieldsJson.call(
      this,
      rawItems,
      numberGrouped,
    );
    // Every cacheFieldsJson entry carries an entities array; its open JSON record type omits that guarantee.
    const entityCounts = new Map<string, number>(
      fields.map((entry) => [
        String(entry.name),
        (entry.entities as unknown[]).length,
      ]),
    );
    const out: Record<string, unknown> = {
      cacheId,
      pivotCacheId: 100000000 + cacheId - 1,
      name: this.pivotName,
      calcItemCount,
      calculatedItems,
      fields,
      pivotCacheRecords: this.cache.rows.map((row) =>
        row.map((value, col) => {
          const field = this.cache.fields[col];
          // Blank cells reference the trailing `m` entity when the JSON field
          // has one; calc/grouped fields keep the trial's -1.
          const isBlank =
            !field ||
            value == null ||
            (value === '' && !field.itemIndex.has(''));
          if (isBlank) {
            if (!field || this.calcFields.has(field.name))
              return { type: 'x', value: -1 };
            const n = entityCounts.get(field.name) ?? 0;
            return { type: 'x', value: (field.blanks ?? 0) > 0 ? n - 1 : -1 };
          }
          if (
            numberGrouped.has(field.name) &&
            this.derived.get(field.name)!.fieldGroup.autoStart !== true
          )
            return {
              type:
                typeof value === 'number' ? 'n' : entityKind(field.dataType),
              value:
                value instanceof Date
                  ? usDateFromKey(String(value.getTime()))
                  : value,
            };
          const key =
            value instanceof Date ? String(value.getTime()) : String(value);
          const index = rawItems.get(field.name)?.index ?? field.itemIndex;
          return { type: 'x', value: index.get(key) ?? -1 };
        }),
      ),
      headerList: this.cache.fields
        .filter(
          (field) =>
            !this.derived.has(field.name) || numberGrouped.has(field.name),
        )
        .filter((field) => !this.calcFields.has(field.name))
        .map((field, index) => ({
          name: field.name,
          dataType: field.dataType,
          index,
        })),
      sourceType: 'worksheet',
    };
    if (source.startsWith('=')) out.sourceName = source.slice(1);
    else if (this.resolved?.sourceSheet && this.resolved.range) {
      const range = this.resolved.range;
      out.sheet = this.resolved.sourceSheet.name();
      out.ref = `${indexToLetters(range.col)}${range.row + 1}:${indexToLetters(range.col + range.colCount - 1)}${range.row + range.rowCount}`;
    }
    return out;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotCacheJsonApi {
  /** Workbook-level `pivotCaches` record entry (trial JSON shape). */
  _cacheJSON(): Record<string, unknown>;
}
