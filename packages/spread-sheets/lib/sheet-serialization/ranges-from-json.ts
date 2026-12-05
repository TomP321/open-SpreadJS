import type { Worksheet } from '../worksheet.ts';
import { list, object, type JsonRecord } from '../serialization.ts';
import { Range } from '../primitives.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function rangesFromJSON(sheet: Worksheet, json: JsonRecord): void {
  // Keep each pair a typed tuple to preserve the axis/area and serialized-key types.
  for (const [area, key] of [
    [VIEW, 'spans'],
    [SheetArea.rowHeader, 'rowHeaderSpan'],
    [SheetArea.colHeader, 'colHeaderSpan'],
  ] as const)
    for (const raw of list(json[key])) {
      const s = object(raw);
      sheet
        .area(area)
        .spans.push(
          new Range(
            Number(s.row),
            Number(s.col),
            Number(s.rowCount),
            Number(s.colCount),
          ),
        );
    }
  const selections = object(json.selections);
  sheet.selections =
    json.selections === undefined
      ? [new Range(0, 0, 1, 1)]
      : Object.entries(selections)
          .filter(
            ([key]) => key !== 'length' && key !== 'activeSelectedRangeIndex',
          )
          .map(([, raw]) => {
            const s = object(raw);
            return new Range(
              Number(s.row),
              Number(s.col),
              Number(s.rowCount),
              Number(s.colCount),
            );
          });
}
