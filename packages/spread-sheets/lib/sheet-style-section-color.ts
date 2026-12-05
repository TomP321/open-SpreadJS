import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import type { JsonRecord } from './serialization.ts';
import { applyFormatter } from './formatter.ts';

export function formatSectionColorAt(
  sheet: Worksheet,
  row: number,
  col: number,
  area: number,
  levels: JsonRecord[],
  cellStyleLevel: JsonRecord,
): string | undefined {
  // TASK 115: colour captured from the number-format section; applied when the cell
  // itself carries no real colour (undefined OR the explicit-auto `null` marker).
  let formatSectionColor: string | undefined;
  if (area === VIEW && row >= 0 && col >= 0) {
    const value = sheet.getValue(row, col);
    if (typeof value === 'number' || value instanceof Date) {
      // Read the formatter from the cascade without calling getFormatter (whose own
      // actual-style path would recurse into this function).
      const withFmt = [...levels, cellStyleLevel]
        .reverse()
        .find((l) => typeof (l as JsonRecord).formatter === 'string');
      const pattern = withFmt ? String((withFmt as JsonRecord).formatter) : '';
      if (pattern.includes('[')) {
        const formattedData: { conditionalForeColor?: string } = {};
        applyFormatter(pattern, value, formattedData);
        // TASK 115: `foreColor === null` is the imported EXPLICIT-AUTO marker (styles.ts readStyles)
        // — it does not block the section colour either, only an explicit colour does.
        if (
          formattedData.conditionalForeColor &&
          (cellStyleLevel.foreColor === undefined ||
            cellStyleLevel.foreColor === null)
        )
          formatSectionColor = formattedData.conditionalForeColor;
      }
    }
  }
  return formatSectionColor;
}
