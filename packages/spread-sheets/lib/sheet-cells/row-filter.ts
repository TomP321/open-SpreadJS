import type { Worksheet } from '../worksheet.ts';
import { RowFilterBase } from '../features/filters.ts';

export function rowFilter(sheet: Worksheet, value?: RowFilterBase | null): RowFilterBase | null {
    if (value === undefined) return sheet.rowFilterValue;
    sheet.rowFilterValue = value ?? null;
    if (sheet.rowFilterValue) sheet.rowFilterValue._attach(sheet);
    sheet.batch.invalidate(true);
    return sheet.rowFilterValue;
}
