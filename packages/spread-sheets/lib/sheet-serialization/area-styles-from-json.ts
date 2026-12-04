import type { Worksheet } from '../worksheet.ts';
import type { AreaData } from '../sheet-common.ts';
import { object, deserializeValue, styleFromJSON, type JsonRecord } from '../serialization.ts';
import { Style } from '../primitives.ts';
import { markLoadedNull } from './loaded-nulls.ts';

export function areaStylesFromJSON(sheet: Worksheet, data: AreaData, raw: JsonRecord, styleFromRecord: (record: object) => Style): void {
      // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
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
            map.set(+i, typeof rowStyle === 'object' && rowStyle !== null ? styleFromRecord(rowStyle) : styleFromJSON(rowStyle));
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
