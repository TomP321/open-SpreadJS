import type { Worksheet } from '../worksheet.ts';
import { coordinate } from '../sheet-common.ts';
import { notImplemented } from '../not-implemented.ts';
import type { JsonRecord } from '../serialization.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function setDimension(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  value: number | string,
  area: number,
): void {
  coordinate(index, true);
  if (typeof value === 'string')
    notImplemented('Worksheet dynamic row/column sizes');
  if (!Number.isFinite(value) || value < 0)
    throw new RangeError('Invalid row height or column width');
  if (index === -1) {
    if (axis === 'row') {
      if (area === SheetArea.colHeader)
        sheet.defaults.colHeaderRowHeight = value;
      else sheet.defaults.rowHeight = value;
    } else if (area === SheetArea.rowHeader)
      sheet.defaults.rowHeaderColWidth = value;
    else sheet.defaults.colWidth = value;
    return;
  }
  const layout =
      axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area),
    oldValue = layout.getStoredSize(index) ?? null;
  layout.setSize(index, value);
  sheet.axisChanged(
    axis,
    index,
    area,
    axis === 'row' ? 'height' : 'width',
    oldValue,
    value,
  );
}

export function axisMetadata(
  sheet: Worksheet,
  axis: 'row' | 'col',
  area: number,
): Map<number, JsonRecord> {
  const layout =
    axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area);
  let map = sheet.metadata.get(layout);
  if (!map) sheet.metadata.set(layout, (map = new Map()));
  return map;
}

export function setAxisMetadata(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  area: number,
  property: string,
  value: unknown,
): void {
  const map = sheet.axisMetadata(axis, area);
  map.set(index, { ...map.get(index), [property]: value });
}

export function _rowCount(
  sheet: Worksheet,
  value?: number,
  area = VIEW,
): number | Worksheet {
  if (value === undefined) return sheet.getRowCount(area);
  sheet.setRowCount(value, area);
  return sheet;
}

export function _columnCount(
  sheet: Worksheet,
  value?: number,
  area = VIEW,
): number | Worksheet {
  if (value === undefined) return sheet.getColumnCount(area);
  sheet.setColumnCount(value, area);
  return sheet;
}
