import type { Worksheet } from '../worksheet.ts';
import { Style } from '../primitives.ts';

export function addNamedStyle(sheet: Worksheet, style: Style): void {
    if (typeof style.name !== 'string' || !style.name) throw new Error('Named style requires a name');
    sheet.namedStyles.set(style.name.toLowerCase(), style);
    sheet._formatterEpoch++;
}

export function getNamedStyle(sheet: Worksheet, name: string): Style {
    return sheet.namedStyles.get(name.toLowerCase())!;
}

export function getNamedStyles(sheet: Worksheet, ): Style[] {
    return [...sheet.namedStyles.values()];
}

export function removeNamedStyle(sheet: Worksheet, name: string): void {
    sheet.namedStyles.delete(name.toLowerCase());
    sheet._formatterEpoch++;
}
