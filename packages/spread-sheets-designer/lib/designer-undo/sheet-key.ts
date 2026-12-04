import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';

export function undoSheetKey(d: Designer, sheet: Worksheet): number {
  let key = d._undoSheetIds.get(sheet);
  if (key === undefined) {
    key = d._undoSheets.size;
    d._undoSheets.set(key, sheet);
    d._undoSheetIds.set(sheet, key);
  }
  return key;
}
