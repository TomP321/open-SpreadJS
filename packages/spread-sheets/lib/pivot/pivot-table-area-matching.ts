import type { LayoutCell } from './layout.ts';
import type { IPivotArea } from './types.ts';
import { areaParts } from './pivot-table-area-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotAreaMatchingMethods = {
  matchesArea(cell: LayoutCell, area: IPivotArea): boolean {
    if (!area) return false;
    /* TASK 116 (trial probe): `setStyle`/`addConditionalRule` areas are ARRAYS of area
     * descriptors (the trial serializes them as `{"0": {...}}`), and a measure is named as
     * `data: [{ field: 'Sum of Q1', subtotalTypes: [8] }]`. Match when ANY part matches. */
    const parts = areaParts(area);
    // The legacy array/numbered-object descriptors normalize to single pivot areas, without validation.
    if (parts.length > 1)
      return parts.some((part) => this.matchesArea(cell, part as IPivotArea));
    if (parts.length === 1 && parts[0] !== area)
      return this.matchesArea(cell, parts[0] as IPivotArea);
    if (area.type !== undefined) {
      if (area.type === 0) {
        if (
          cell.kind === 'value' ||
          cell.kind === 'subtotalValue' ||
          cell.kind === 'grandValue'
        ) {
          /* data */
        } else if (!cell.text) return false;
      }
      if (area.type === 5 && !['corner', 'colHeader'].includes(cell.kind))
        return false;
      if (area.type === 7 && cell.kind !== 'colHeader') return false;
    }
    if (area.fieldName) {
      const model = this.fieldFor(area.fieldName);
      const name = model?.sourceName;
      // Value cells store the value field's caption in `valueInfo.sourceName`
      // (the trial's node-info shape), so an area may name either the source
      // field (`Amount`) or its data-area caption (`Sum of Amount`).
      const valueName = cell.node?.valueInfo?.sourceName;
      const inNode =
        cell.node?.fieldInfos.some((info) => info.fieldName === name) ||
        valueName === name ||
        valueName === model?.displayName;
      const isHeader =
        (cell.kind === 'colHeader' || cell.kind === 'corner') &&
        this.headerFieldOf(cell)?.sourceName === name;
      if (!inNode && !isHeader) return false;
      if (area.dataOnly && !inNode) return false;
      if (area.labelOnly && !(cell.text !== undefined)) return false;
    }
    if (
      area.grandRow &&
      cell.kind !== 'grandLabel' &&
      cell.kind !== 'grandValue'
    )
      return false;
    if (
      area.grandCol &&
      cell.kind !== 'grandValue' &&
      !(cell.kind === 'colHeader')
    )
      return false;
    /* TASK 116 (measured on the trial): `setStyle` areas describe the data measures as
     * `data: [{ field: 'Sum of Q1', subtotalTypes: [8] }]` (the trial's own serialization of
     * the area, see `.probe/t116`), and an area that names a measure only paints that
     * measure's value cells — not the labels or the headers. */
    // The runtime area payload has an extra data-measure array not represented by IPivotArea.
    const measures = (area as Record<string, unknown>).data as
      { field?: string; subtotalTypes?: number[] }[] | undefined;
    if (Array.isArray(measures) && measures.length) {
      const info = cell.node?.valueInfo;
      if (!info) return false;
      const matched = measures.some((measure) => {
        const model = measure.field ? this.fieldFor(measure.field) : undefined;
        const names = [
          measure.field,
          model?.sourceName,
          model?.displayName,
        ].filter(Boolean);
        if (!names.includes(info.sourceName)) return false;
        if (
          Array.isArray(measure.subtotalTypes) &&
          measure.subtotalTypes.length
        )
          return measure.subtotalTypes.includes(info.subtotalType);
        return true;
      });
      if (!matched) return false;
    }
    return true;
  },
} satisfies ThisType<PivotTableState>;
