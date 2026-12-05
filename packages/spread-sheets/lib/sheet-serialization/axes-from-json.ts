import type { Worksheet } from '../worksheet.ts';
import { object, type JsonRecord } from '../serialization.ts';
import { cellTypeFromJSON } from '../features/cell-types.ts';
import { markLoadedNull } from './loaded-nulls.ts';

export function axesFromJSON(sheet: Worksheet, json: JsonRecord): void {
  // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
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
        for (const bindingKey of [
          'name',
          'displayName',
          'formatter',
          'cellType',
        ])
          delete metadata[bindingKey];
        const binding: import('../sheet-cells.ts').SheetColumnBinding = {
          name: node.name,
        };
        if (typeof node.displayName === 'string')
          binding.displayName = node.displayName;
        if (typeof node.formatter === 'string')
          binding.formatter = node.formatter;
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
}
