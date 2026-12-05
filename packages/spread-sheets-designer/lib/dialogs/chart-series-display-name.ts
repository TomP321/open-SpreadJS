import type { DesignerApi as Designer } from '../designer-api.ts';

/* -------------------------------------------------- insert-dialog previews --- */

/** TASK 109: the trial's series table shows the referenced cell's LABEL text (`North`,
 *  `South`, …), not the raw reference. Resolve `Sheet!$A$2` / `$A$2` through the public
 *  getValue API; unresolvable refs keep their raw form. */
export function displayName(designer: Designer, ref: string): string {
  const match = /^(?:([^!]+)!)?\$([A-Za-z]+)\$(\d+)$/.exec(ref);
  if (!match) return ref;
  const sheet = match[1]
    ? designer.getWorkbook()?.getSheetFromName?.(match[1])
    : designer.getWorkbook()?.getActiveSheet?.();
  if (!sheet) return ref;
  let col = 0;
  for (const ch of match[2].toUpperCase())
    col = col * 26 + (ch.charCodeAt(0) - 64);
  const value = sheet.getValue(
    Math.max(0, Number(match[3]) - 1),
    Math.max(0, col - 1),
  );
  return value === null || value === undefined || value === ''
    ? ref
    : String(value);
}
