import type { Worksheet } from '../worksheet.ts';
import { assertCustomName, assertNameFormula, INVALID_CUSTOM_NAME, normalizeNameFormula } from '../calc/custom-names.ts';
import { NameInfo } from '../primitives.ts';
import { formulaToExpression } from '../calc/api.ts';

export function addCustomName(sheet: Worksheet,
    name: string,
    formula: string,
    baseRow: number,
    baseCol: number,
    comment?: string,
    isReadOnly?: boolean,
  ): void {
    assertCustomName(name, formula);
    const r1c1 = sheet.calcEngine?.isR1C1?.() ?? false;
    assertNameFormula(formula.replace(/^=/, ''), r1c1);
    const key = name.toLowerCase();
    // The trial refuses a second name that collides with one it already holds,
    // ignoring case: adding `MYA` and then `mya` throws `invalid custom name`.
    const taken = sheet.names.get(key);
    if (taken) throw new Error(INVALID_CUSTOM_NAME);
    // TASK 134 (battery 2 `st.names`): the trial STORES the name's formula without its own sheet
    // prefix but writes the prefix into JSON, so a `Sheet1!…` text coming back from `fromJSON`
    // must not be prefixed twice.
    let stored = formula.replace(/^=/, '');
    const own = sheet.name();
    if (own && stored.toLowerCase().startsWith(`${own.toLowerCase()}!`)) stored = stored.slice(own.length + 1);
    const info = new NameInfo(name, normalizeNameFormula(stored, r1c1, () => sheet.parent?.sheets.map((x) => x.name()) ?? []), baseRow, baseCol, comment, isReadOnly);
    info._sheetNames = () => sheet.parent?.sheets.map((x) => x.name()) ?? [];
    // TASK 105 (trial probe): the name's expression object comes from the calc
    // engine, materialized on `getExpression()`.
    info._parse = (f: string) => formulaToExpression(sheet, f);
    info._onRename = (previous, next) => {
      const existing = sheet.names.get(next.toLowerCase());
      if (existing && existing !== info) throw new Error('Name already exists');
      sheet.names.delete(previous.toLowerCase());
      sheet.names.set(next.toLowerCase(), info);
    };
    sheet.names.set(key, info);
    info._onChange = () => sheet.calcEngine?.namesChanged?.();
    sheet.calcEngine?.namesChanged?.();
    // TASK 134 battery 6 (`batt6.addCustomName`): the trial announces sheet-scoped name changes
    // through its internal `CustomNameChangedInternal` (workbook-scoped ones stay silent).
    sheet._emit('CustomNameChangedInternal', { sheet: sheet });
}

export function getCustomName(sheet: Worksheet, name: string): NameInfo {
    return sheet.names.get(name.toLowerCase())!;
}

export function removeCustomName(sheet: Worksheet, name: string): void {
    sheet.names.delete(name.toLowerCase());
    sheet.calcEngine?.namesChanged?.();
    sheet._emit('CustomNameChangedInternal', { sheet: sheet }); // TASK 134 `batt6.removeCustomName`
}

export function clearCustomNames(sheet: Worksheet, ): void {
    sheet.names.clear();
    sheet.calcEngine?.namesChanged?.();
}
