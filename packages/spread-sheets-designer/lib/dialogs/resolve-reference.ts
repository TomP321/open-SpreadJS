import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type { Bounds } from '../data-engine.ts';
import { definedNames } from '../defined-names.ts';
import { parseReference } from './reference-parser.ts';

function sheetByName(
  designer: Designer,
  name: string | undefined,
): Worksheet | null {
  if (!name) return null;
  const workbook = designer.getWorkbook();
  for (let index = 0; index < workbook.getSheetCount(); index++)
    if (workbook.getSheet(index).name() === name)
      return workbook.getSheet(index);
  return null;
}

/**
 * Resolve a Go To reference: a defined name (workbook scope, then the active
 * sheet's scope) or a plain `Sheet1!B2:E5`-style range. Returns the sheet to
 * select on plus the bounds; `name` is set when a defined name was used.
 */
export function resolveReference(
  designer: Designer,
  text: string,
): { sheet: Worksheet; bounds: Bounds; name?: string } | null {
  const trimmed = text.trim().replace(/^=/, '');
  if (!trimmed) return null;
  const workbook = designer.getWorkbook();
  const active = workbook.getActiveSheet();
  for (const entry of definedNames(workbook)) {
    if (entry.name.toLowerCase() !== trimmed.toLowerCase()) continue;
    if (entry.scope !== 'Workbook' && entry.scope !== active.name()) continue;
    const expression = entry.refersTo.replace(/^=/, '');
    const sheetMatch = /^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_.]*))!(.+)$/.exec(
      expression,
    );
    const sheet =
      (sheetMatch
        ? sheetByName(designer, sheetMatch[1] ?? sheetMatch[2] ?? undefined)
        : active) ?? active;
    const bounds = parseReference(sheetMatch ? sheetMatch[3]! : expression);
    return bounds ? { sheet, bounds, name: entry.name } : null;
  }
  const sheetMatch = /^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_.]*))!(.+)$/.exec(
    trimmed,
  );
  if (sheetMatch) {
    const sheet = sheetByName(
      designer,
      sheetMatch[1] ?? sheetMatch[2] ?? undefined,
    );
    if (!sheet) return null;
    const bounds = parseReference(sheetMatch[3]!);
    return bounds ? { sheet, bounds } : null;
  }
  const bounds = parseReference(trimmed);
  return bounds ? { sheet: active, bounds } : null;
}

/** The Go To / name box list: workbook-scope names first, then sheet names (trial order). */
export function gotoNameItems(designer: Designer): string[] {
  const workbook = designer.getWorkbook();
  const names: string[] = [];
  const push = (owner: { getCustomNames(): { getName(): string }[] }): void => {
    for (const info of owner.getCustomNames())
      if (!names.includes(info.getName())) names.push(info.getName());
  };
  push(workbook);
  for (let index = 0; index < workbook.getSheetCount(); index++)
    push(workbook.getSheet(index));
  return names;
}
