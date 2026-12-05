import type { Worksheet } from '../worksheet.ts';

export function tabColor(
  sheet: Worksheet,
  value?: string,
): string | undefined | Worksheet {
  if (value === undefined) return sheet.options.sheetTabColor;
  sheet.options.sheetTabColor = value;
  sheet.batch.invalidate();
  return sheet;
}

export function showRowOutline(
  sheet: Worksheet,
  value?: boolean,
): boolean | Worksheet {
  if (value === undefined) return Boolean(sheet.settings.showRowOutline);
  sheet.settings.showRowOutline = value;
  return sheet;
}

export function showColumnOutline(
  sheet: Worksheet,
  value?: boolean,
): boolean | Worksheet {
  if (value === undefined) return Boolean(sheet.settings.showColumnOutline);
  sheet.settings.showColumnOutline = value;
  return sheet;
}
