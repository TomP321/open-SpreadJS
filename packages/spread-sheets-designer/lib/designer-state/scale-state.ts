import type { CommandState } from '../types.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import { fitPagesLabel } from '../page-setup.ts';

export function applyScaleState(
  commandName: string,
  state: CommandState,
  d: Designer,
  sheet: Worksheet,
): boolean {
  switch (commandName) {
    case 'fitPageWidth':
      state.value = fitPagesLabel(sheet.printInfo().fitPagesWide());
      // TASK 135 battery: the three Scale-to-Fit controls report checked=true in the
      // official getState (and NO `value` — the registry mirror strips it; the ribbon
      // keeps showing the label through the internal state).
      state.checked = true;
      break;
    case 'fitPageTall':
      state.value = fitPagesLabel(sheet.printInfo().fitPagesTall());
      state.checked = true;
      break;
    case 'fitPageScale':
      state.value = Math.round(sheet.printInfo().zoomFactor() * 100);
      // Official preState checked=true; a bare execute with a non-numeric payload
      // invalidates the combo and it answers false afterwards (see actions.ts).
      state.checked = !d._fitScaleDirty;
      break;
    default:
      return false;
  }
  return true;
}
