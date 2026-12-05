import type { Designer } from '../designer.ts';
import { functionDisplayName } from '../function-library.ts';

export function designerInsertFunctionText(
  designer: Designer,
  name: string,
  suffix = '(',
): void {
  // TASK 89: insert the localized display name when a calc language package is active.
  designer._formulaInsertion = {
    text: `=${functionDisplayName(name)}${suffix}`,
    nonce: Date.now(),
  };
  designer.invalidate();
}
