import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';

export function getTag(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): unknown {
  return sheet.cell(row, col, area)?.tag;
}

export function setTag(
  sheet: Worksheet,
  row: number,
  col: number,
  value: unknown,
  area = VIEW,
): void {
  const cell = sheet.ensure(row, col, area);
  const old = cell.tag;
  if (value === undefined) delete cell.tag;
  else cell.tag = value;
  sheet.prune(row, col, area);
  // TASK 134 battery 6 (`batt6.cellTagComment`, `batt6b.cellTag`): the trial announces a tag
  // write as `CellChanged` with property name `tag`.
  sheet.changed(row, col, area, 'tag', old, value);
}

export function getDefaultValue(
  sheet: Worksheet,
  row: number,
  col: number,
): unknown {
  return sheet.cell(row, col)?.defaultValue;
}

export function setDefaultValue(
  sheet: Worksheet,
  row: number,
  col: number,
  value: unknown,
): void {
  sheet.ensure(row, col).defaultValue = value;
}

export function getBindingPath(
  sheet: Worksheet,
  row: number,
  col: number,
): string | undefined {
  // TASK 132 (trial `t132-e1`): an unbound cell reports `undefined`, not ''.
  return sheet.cell(row, col)?.bindingPath;
}

export function getAltText(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): unknown {
  return sheet.cell(row, col, area)?.altText;
}

export function setAltText(
  sheet: Worksheet,
  row: number,
  col: number,
  value: string,
  area = VIEW,
): void {
  sheet.ensure(row, col, area).altText = value;
}

export function tag(sheet: Worksheet, value?: unknown): unknown {
  if (!arguments.length) return sheet.area().tag;
  sheet.area().tag = value;
  return sheet;
}

export function setBindingPath(
  sheet: Worksheet,
  row: number,
  col: number,
  value: string,
): Worksheet {
  sheet.ensure(row, col).bindingPath = value;
  return sheet;
}
