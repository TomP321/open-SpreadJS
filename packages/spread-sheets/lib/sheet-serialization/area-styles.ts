import type { Worksheet } from '../worksheet.ts';
import type { AreaData, SerializationOptions } from '../sheet-common.ts';
import { serializeValue, styleToJSON, type JsonRecord } from '../serialization.ts';
import { fillLoadedNulls } from './loaded-nulls.ts';

export function areaStylesToJSON(sheet: Worksheet, data: AreaData, serialized: JsonRecord, options: SerializationOptions, styleCache: WeakMap<object, Record<string, unknown>>, doneTables: Set<object>): void {
      if (!options.ignoreStyle) {
        // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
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
          // The object branch of styleToJSON returns a record of serialized style slots.
          const builtin =
            ds !== null && typeof ds === 'object' && (ds as JsonRecord).themeFont === 'Body' &&
            Object.keys(ds as JsonRecord).every((k) => k === 'themeFont' || (ds as JsonRecord)[k] === undefined);
          if (ds !== undefined && (!builtin || sheet._defaultNodeRealized)) {
            if (ds !== null && typeof ds === 'object') doneTables.add(ds);
            defaultNode.style = ds;
          }
        }
        if (data.tag !== undefined) defaultNode.tag = serializeValue(data.tag);
      }
      if (Object.keys(defaultNode).length) serialized.defaultDataNode = defaultNode;
}
