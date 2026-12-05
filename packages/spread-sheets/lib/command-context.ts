import { Range } from './primitives.ts';
import { GC } from './generated/enums.ts';
import type { CommandOptions } from './commands.ts';
import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';

export const { SheetArea, CopyToOptions } = GC.Spread.Sheets;

export const VIEW = SheetArea.viewport;

export function sheetAt(
  commandContext: unknown,
  options: CommandOptions,
): Worksheet | undefined {
  // Built-ins receive the manager's workbook through the public unknown command context.
  const context = commandContext as Workbook;
  const name = options.sheetName;
  if (Array.isArray(name)) return context.getSheetFromName(String(name[0]));
  if (typeof name === 'string') return context.getSheetFromName(name);
  return context.getActiveSheet();
}

export function num(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

export function isRange(value: unknown): value is Range {
  return value instanceof Range;
}
