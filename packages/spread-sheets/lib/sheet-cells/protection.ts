import type { Worksheet } from '../worksheet.ts';
import { hashSheetPassword, isRealPasswordVerifier, verifySheetPassword } from '../protection.ts';
import type { JsonRecord } from '../serialization.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function protect(sheet: Worksheet, password?: string): void {
    // Trial probe: `protect('pw')` does NOT write into the live
    // `options.protectionOptions` (it stays `{}`); the verifier only surfaces in
    // `toJSON().protectionOptions` (`algorithmName/hashValue/saltValue/spinCount`).
    if (password) {
      sheet._passwordVerifier = { algorithmName: 'SHA-512', ...hashSheetPassword(password), spinCount: 100000 };
    } else {
      sheet._passwordVerifier = undefined;
      const options: JsonRecord = { ...(sheet.options.protectionOptions as JsonRecord | undefined) };
      delete options.hashValue; delete options.saltValue; delete options.algorithmName;
      sheet.options.protectionOptions = options;
    }
    sheet._passwordRequired = !!password;
    sheet.options.isProtected = true;
}

export function unprotect(sheet: Worksheet, password?: string): boolean {
    if (!sheet.options.isProtected) return true;
    const verifier = sheet._passwordVerifier
      ?? (isRealPasswordVerifier(sheet.options.protectionOptions as JsonRecord | undefined)
        ? sheet.options.protectionOptions as JsonRecord : undefined);
    if (sheet._passwordRequired && !verifySheetPassword(password ?? '', String(verifier?.saltValue ?? ''), String(verifier?.hashValue ?? '')))
      return false;
    sheet.options.isProtected = false;
    sheet._passwordRequired = false;
    return true;
}

export function hasPassword(sheet: Worksheet, ): boolean {
    return !!sheet.options.isProtected && sheet._passwordRequired;
}

export function _isEditableCell(sheet: Worksheet, row: number, col: number, area = VIEW): boolean {
    if (!sheet.options.isProtected) return true;
    return sheet.getActualStyle(row, col, area).locked === false;
}

export function _isSelectableCell(sheet: Worksheet, row: number, col: number): boolean {
    if (!sheet.options.isProtected) return true;
    const options = (sheet.options.protectionOptions ?? {}) as JsonRecord;
    const locked = sheet.getActualStyle(row, col).locked !== false;
    return locked ? options.allowSelectLockedCells !== false : options.allowSelectUnlockedCells !== false;
}
