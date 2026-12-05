import type { CommandState } from '../types.ts';
import type { Worksheet } from '../core-internals.ts';

export function applyProtectionState(
  commandName: string,
  state: CommandState,
  sheet: Worksheet,
  style: Record<string, unknown>,
): boolean {
  switch (commandName) {
    case 'cellFormatProtectSheet':
      state.visible = !sheet.options.isProtected;
      break;
    case 'unProtectSheet':
      state.visible = !!sheet.options.isProtected;
      state.enabled = true;
      break;
    // The trial shows exactly one of Lock/Unlock Cells depending on the current cell's locked
    // state (locked is inherited-true unless explicitly unlocked) — TASK 51, cellsFormat dropdown.
    case 'lockCells':
      state.visible = style.locked === false;
      break;
    case 'unLockCells':
      state.visible = style.locked !== false;
      break;
    case 'unfreezePanes':
      state.enabled = true;
      break;
    // The trial keeps Unmerge Cells enabled even without a merged selection (TASK 51 crop
    // .probe/t51/out/official/menu-Home__ribbon.mergeCenter.png).
    default:
      return false;
  }
  return true;
}
