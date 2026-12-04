import type { Worksheet, WorkbookHost } from '../worksheet.ts';
import type { ICalcEngine } from '../calc.ts';

export function name(sheet: Worksheet, value?: string): string | Worksheet {
    if (value === undefined) return sheet.sheetName;
    // TASK 110 (trial inline rename probe): a 35-character name APPLIES — the trial enforces only
    // "not blank, no : [ ] * ? \ /" and uniqueness, not the Excel 31-char limit.
    if (!value || /[\[\]:*?\\/]/.test(value)) throw new Error('Invalid worksheet name');
    const existing = sheet.parent?.getSheetFromName(value);
    if (existing && existing !== sheet) throw new Error('Worksheet name already exists');
    const old = sheet.sheetName;
    if (old === value) return sheet;
    // TASK 134 battery 6 (`batt6.renameSheet`, `batt6b.renameSheet`, probe `renamesheet600`):
    // the trial fires NO event for a programmatic rename — `SheetNameChanging`/
    // `SheetNameChanged` are only raised by its own UI paths (not modeled here).
    sheet.sheetName = value;
    sheet.calcEngine?.sheetRenamed?.(sheet, old, value);
    sheet.batch.invalidate();
    return sheet;
}

export function getParent(sheet: Worksheet, ): WorkbookHost {
    return sheet.parent!;
}

export function _attach(sheet: Worksheet, parent?: WorkbookHost): void {
    sheet.parent = parent;
    sheet.calcEngine = parent?._calcEngine() as ICalcEngine | undefined;
}
