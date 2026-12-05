import { SheetArea, VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { Style } from './primitives.ts';
import { asRecord } from './object-access.ts';
import { outOfBounds } from './sheet-common.ts';
import type { GeneralFormatter } from './formatter.ts';

/** True when the style record can bring a formatter (directly or by name) into a cell's actual style. */
function styleCanCarryFormatter(style: Style | string | undefined): boolean {
  if (!style) return false;
  if (typeof style === 'string') return true;
  const record = asRecord(style);
  // TASK 136 (battery key ui-comment-date-copy): an autoFormatter slot with a cached format
  // carries a formatter too (the trial resolves it into the actual style).
  const auto = record.autoFormatter as { formatCached?: unknown } | undefined;
  return (
    record.formatter !== undefined ||
    typeof record.parentName === 'string' ||
    (auto !== undefined &&
      auto !== null &&
      typeof auto === 'object' &&
      auto.formatCached !== undefined)
  );
}

export function getFormatter(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): unknown {
  // TASK 134 (`getText_oob`): out-of-sheet reads answer null — EXCEPT a bound column's
  // formatter, which the trial resolves virtually for every row (TASK 132 `t132-b8`).
  if (
    outOfBounds(sheet, row, col, area) &&
    !(area === VIEW && sheet.hasBoundValues && sheet.boundColumns.get(col))
  )
    return null;
  const data = sheet.area(area);
  // Plain cell (nothing in its chain can carry a formatter, no tables, no
  // conditional formats): the resolved formatter is the area's default and
  // stable until a default/named/table/CF edit bumps the epoch. Bulk text
  // reads (search) hit this path for every cell of a data sheet (TASK 78).
  const cellStyle =
    row >= 0 && col >= 0 ? data.cells.peek(row, col)?.style : undefined;
  const plain =
    !styleCanCarryFormatter(cellStyle) &&
    (row < 0 || !styleCanCarryFormatter(data.rowStyles.get(row))) &&
    (col < 0 || !styleCanCarryFormatter(data.colStyles.get(col))) &&
    (area !== SheetArea.viewport || !sheet.tables._hasAny()) &&
    (area !== SheetArea.viewport || sheet.conditionalFormats.count() === 0);
  if (!plain) return sheet.getActualStyle(row, col, area).formatter;
  const cache = sheet._formatterCache;
  if (
    cache &&
    cache.epoch === sheet._formatterEpoch &&
    cache.defaultStyle === data.defaultStyle &&
    cache.area === area
  )
    return cache.formatter;
  const formatter = sheet.getActualStyle(-1, -1, area).formatter;
  sheet._formatterCache = {
    epoch: sheet._formatterEpoch,
    defaultStyle: data.defaultStyle,
    area,
    formatter,
  };
  return formatter;
}

export function setFormatter(
  sheet: Worksheet,
  row: number,
  col: number,
  value: string | GeneralFormatter,
  area = VIEW,
): void {
  sheet._setStyleProperty(row, col, 'formatter', value, area);
}
