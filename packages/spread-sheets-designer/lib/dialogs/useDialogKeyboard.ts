import { useCallback, useRef } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { focusDialogBody } from './focus-dialog-body.ts';

/** TASK 152 (kbd battery escClosed, both themes): the trial's Go To, Go To Special and Insert
 * Function do not close on Escape even with focus inside — Cancel/Close are the only way out. */
const DIALOGS_IGNORING_ESCAPE = [
  'gotoDialogTemplate',
  'gotoSpecialDialogTemplate',
  'insertFunctionDialogTemplate',
];

export function useDialogKeyboard(designer: Designer, name: string) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const releaseKeyboard = useRef<(() => void) | null>(null);
  const bindDialog = useCallback(
    (root: HTMLDivElement | null): void => {
      releaseKeyboard.current?.();
      releaseKeyboard.current = null;
      dialogRef.current = root;
      if (!root) return;
      // Ignore Enter/Escape keydowns that began before this dialog existed: the command
      // palette (and other ribbon triggers) open dialogs synchronously from a keydown, so
      // the same physical key press must not immediately submit the freshly opened dialog.
      const openedAt = performance.now();
      const key = (event: KeyboardEvent): void => {
        if (event.type === 'keydown' && event.timeStamp < openedAt - 1) return;
        // TASK 148 (real-keyboard measurement on the trial): the trial's Enter/Escape handling is
        // scoped to the dialog — after a Tab walk moves focus OUT of the dialog (the trial does not
        // trap focus), Escape no longer closes it. Handle the keys only while the event target is
        // inside the dialog (or the event has no target at all, e.g. synthetic dispatches).
        const target = event.target;
        if (
          root &&
          target instanceof Node &&
          target !== document &&
          !root.contains(target)
        )
          return;
        // TASK 152 (kbd battery escClosed, both themes): the trial's Go To, Go To Special and Insert
        // Function never close on Escape — not even with focus INSIDE (battery escClosed false on all
        // three while Find/Format Cells/… close); they close via Cancel/Close only.
        if (event.key === 'Escape' && !DIALOGS_IGNORING_ESCAPE.includes(name))
          designer.closeDialog(name, false);
        // TASK 121: Enter activates the dialog's DEFAULT button — OK on most dialogs, but
        // "Find Next" on Find (which stays open), so Enter must CLICK the primary footer
        // button instead of always submitting with OK. Enter on a focused button belongs to
        // that control (native click), as does Enter on a list option or in a textarea.
        // (Measured on the trial's Format Cells and Find and Replace dialogs.)
        if (event.key === 'Enter' && !event.defaultPrevented) {
          const enterTarget = event.target;
          if (
            enterTarget instanceof HTMLElement &&
            (enterTarget.tagName === 'BUTTON' ||
              enterTarget.tagName === 'TEXTAREA')
          ) {
            // Migrated standalone range buttons keep the former div's default-Enter behaviour.
            if (!enterTarget.hasAttribute('data-dialog-default-enter')) return;
            event.preventDefault();
          }
          // TASK 152 (kbd battery, enterClosed): the trial's Go To, Go To Special and Remove Duplicates
          // have NO working default button — Enter with the caret on their editors/radios/toolbar cells
          // does nothing (measured false on all three), while every other dialog submits its primary.
          if (
            name === 'gotoDialogTemplate' ||
            name === 'gotoSpecialDialogTemplate' ||
            name === 'removeDuplicatesTemplate'
          )
            return;
          const primary = root?.querySelector<HTMLElement>(
            ':is([data-dialog-footer], .gc-dialog-footer) :is([data-dialog-primary], .gc-dialog-button-primary):not([disabled])',
          );
          if (primary) primary.click();
          else designer.closeDialog(name, true);
        }
      };
      document.addEventListener('keydown', key);
      releaseKeyboard.current = () => {
        document.removeEventListener('keydown', key);
      };
      focusDialogBody(root, name);
    },
    [designer, name],
  );
  return { dialogRef, bindDialog };
}
