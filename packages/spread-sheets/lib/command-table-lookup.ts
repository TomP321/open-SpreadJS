import type { Worksheet } from './worksheet.ts';

export function findTable(sheet: Worksheet | undefined, name: unknown) {
  if (!sheet || typeof name !== 'string') return undefined;
  return sheet.tables.findByName(name) ?? undefined;
}
