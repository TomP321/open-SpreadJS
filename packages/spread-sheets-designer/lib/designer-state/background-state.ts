import type { CommandState } from '../types.ts';
import type { Worksheet } from '../core-internals.ts';
import { internals } from '../core-internals.ts';

export function applyBackgroundState(
  commandName: string,
  state: CommandState,
  sheet: Worksheet,
  hasBackground: boolean,
): boolean {
  switch (commandName) {
    // TASK 110 (measured on the trial): with NO worksheet background the two checkboxes are
    // greyed out and "Repeat" is shown CHECKED; "Over Content" stays unchecked. Once a
    // background exists both follow the model's layout / paintOrder options, and the main
    // button swaps to "Delete Background" (trial command `deleteWorksheetBackground`).
    case 'worksheetBackgroundRepeat':
      state.checked = !hasBackground
        ? true
        : internals(sheet).getBackgroundImageInfo().option.layout === 'repeat';
      /* TASK 135 battery: the official getState answers enabled=true for the two
       * Background checkboxes even without a background — yet its DOM shows them greyed
       * (measured: `...-check-box-disable` + aria-disabled=true on the element). So the
       * official disables them OUTSIDE getState; `uiDisabled` carries that for our
       * renderer while `enabled` matches the public getState contract. */
      state.enabled = true;
      state.uiDisabled = !hasBackground;
      break;
    case 'worksheetBackgroundOverContent':
      state.checked =
        hasBackground &&
        internals(sheet).getBackgroundImageInfo().option.paintOrder ===
          'over-content';
      state.enabled = true;
      state.uiDisabled = !hasBackground;
      break;
    case 'worksheetBackground':
      state.visible = !hasBackground;
      break;
    case 'deleteWorksheetBackground':
      state.visible = hasBackground;
      break;
    default:
      return false;
  }
  return true;
}
