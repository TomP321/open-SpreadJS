import { GC } from '../generated/enums.ts';
import type { Worksheet } from '../worksheet.ts';
import type { Workbook } from '../workbook.ts';
import { SearchResult, type SearchCondition } from './records.ts';
import { matches } from './matches.ts';
import { cellTargets } from './cell-targets.ts';
import { candidateCells } from './candidate-cells.ts';

const { SheetArea } = GC.Spread.Sheets;
const { SearchFoundFlags } = GC.Spread.Sheets.Search;

/** Axis sizes of the searched sheet area. */
function areaSize(
  sheet: Worksheet,
  area: number,
): { rows: number; cols: number } {
  if (area === SheetArea.colHeader)
    return { rows: 1, cols: sheet.getColumnCount() };
  if (area === SheetArea.rowHeader)
    return { rows: sheet.getRowCount(), cols: 1 };
  if (area === SheetArea.corner) return { rows: 1, cols: 1 };
  return { rows: sheet.getRowCount(), cols: sheet.getColumnCount() };
}

/** Searches one sheet; `sheetIndex` is reported as `foundSheetIndex` (`-1` for a sheet-level search). */
export function searchSheet(
  sheet: Worksheet,
  condition: SearchCondition,
  sheetIndex: number,
): SearchResult {
  const result = new SearchResult();
  const needle =
    condition.searchString === null || condition.searchString === undefined
      ? ''
      : String(condition.searchString);
  if (needle === '') return result;
  // The trial starts its scan from these; a condition that does not carry them
  // (a foreign object) never reaches a cell (probe item `search-8`, `plainObj`).
  if (
    typeof condition.findBeginRow !== 'number' ||
    typeof condition.findBeginColumn !== 'number'
  )
    return result;
  const target = condition.searchTarget ?? SearchFoundFlags.cellText;
  const area = condition.sheetArea ?? SheetArea.viewport;
  const data = sheet.areas.get(area);
  const size = areaSize(sheet, area);
  const from = {
    row: Math.max(0, condition.rowStart >= 0 ? condition.rowStart : 0),
    col: Math.max(0, condition.columnStart >= 0 ? condition.columnStart : 0),
  };
  for (const [row, col] of candidateCells(
    sheet,
    condition,
    target,
    from,
    size,
  )) {
    const cell = data?.cells.peek(row, col);
    let flag = SearchFoundFlags.none;
    let text = '';
    for (const item of cellTargets(sheet, row, col, condition, cell)) {
      if (item.text === '') continue;
      if (matches(item.text, needle, condition.searchFlags ?? 0)) {
        flag |= item.flag;
        text = item.text;
      }
    }
    if (flag === SearchFoundFlags.none) continue;
    result.searchFoundFlag = flag;
    result.foundSheetIndex = sheetIndex;
    result.foundRowIndex = row;
    result.foundColumnIndex = col;
    result.foundString = text;
    return result;
  }
  return result;
}

/** `Workbook.search`: the sheet window the condition allows, in workbook order. */
export function searchWorkbook(
  workbook: Workbook,
  condition: SearchCondition,
): SearchResult {
  const sheets = workbook.sheets;
  const from = condition.startSheetIndex >= 0 ? condition.startSheetIndex : 0;
  const to =
    condition.endSheetIndex >= 0 ? condition.endSheetIndex : sheets.length - 1;
  // The window has to fit the workbook: an end index beyond the last sheet finds
  // nothing at all (probe item `search-8`, `wbBoundsOver`).
  if (from > to || to >= sheets.length || from >= sheets.length)
    return new SearchResult();
  for (let index = from; index <= to; index++) {
    const answer = searchSheet(sheets[index]!, condition, index);
    if (answer.searchFoundFlag !== SearchFoundFlags.none) return answer;
  }
  return new SearchResult();
}
