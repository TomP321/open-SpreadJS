import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import { AreaRef } from './values.ts';

export function resolveStructuredAreas(
  engine: CalcEngine,
  table: string,
  spec: string,
  sheet: Worksheet,
  row: number,
  col: number,
): AreaRef[] | undefined {
  let sheetName: string | undefined;
  let tableName = table;
  if (table.includes('!')) {
    const bang = table.lastIndexOf('!');
    sheetName = table.slice(0, bang).replace(/^'|'$/g, '').replace(/''/g, "'");
    tableName = table.slice(bang + 1);
  }
  const target = sheetName ? engine.sheetFromName(sheetName) : sheet;
  if (!target) return undefined;
  if (!tableName) tableName = engine.implicitTableName(target, row, col);
  const found = target.tables?.findByName(tableName);
  if (!found) return undefined;
  const data = found.dataRange();
  const header = found.headerIndex();
  const footer = found.footerIndex();
  const parsed = engine.parseStructuredSpec(spec);
  const nameToIndex = (name: string): number => {
    for (let c = 0; c < found.range().colCount; c++)
      if (found.getColumnName(c).toLowerCase() === name.toLowerCase()) return c;
    return -1;
  };
  let firstCol = 0;
  let lastCol = data.colCount - 1;
  if (parsed.columnRange) {
    const start = nameToIndex(parsed.columnRange[0]);
    const end = nameToIndex(parsed.columnRange[1]);
    if (start < 0 || end < 0) return undefined;
    firstCol = Math.min(start, end);
    lastCol = Math.max(start, end);
  } else if (parsed.columns.length) {
    const indexes = parsed.columns
      .map(nameToIndex)
      .filter((index) => index >= 0);
    if (!indexes.length) return undefined;
    firstCol = Math.min(...indexes);
    lastCol = Math.max(...indexes);
  }
  const includeHeaders =
    parsed.special.includes('#headers') || parsed.special.includes('#all');
  const includeData =
    parsed.special.includes('#data') ||
    parsed.special.includes('#all') ||
    (!parsed.special.length && !parsed.thisRow);
  const includeTotals =
    parsed.special.includes('#totals') || parsed.special.includes('#all');
  const areas: AreaRef[] = [];
  const addArea = (r1: number, r2: number): void => {
    if (r1 < 0 || r2 < r1) return;
    areas.push({
      sheet: target,
      r1,
      c1: data.col + firstCol,
      r2,
      c2: data.col + lastCol,
    });
  };
  if (parsed.thisRow) {
    if (row < data.row || row >= data.row + data.rowCount) return [];
    if (parsed.columns.length) {
      for (const name of parsed.columns) {
        const index = nameToIndex(name);
        if (index < 0) return undefined;
        areas.push({
          sheet: target,
          r1: row,
          c1: data.col + index,
          r2: row,
          c2: data.col + index,
        });
      }
    } else
      areas.push({
        sheet: target,
        r1: row,
        c1: data.col,
        r2: row,
        c2: data.col + data.colCount - 1,
      });
    return areas;
  }
  if (includeHeaders) {
    if (header < 0) return undefined;
    addArea(header, header);
  }
  if (includeData) addArea(data.row, data.row + data.rowCount - 1);
  if (includeTotals && footer >= 0) addArea(footer, footer);
  if (!areas.length) return [];
  void col;
  return areas;
}
