import type { DesignerApi as Designer } from '../designer-api.ts';
import { commandModifier } from './platform.ts';

/**
 * The Designer shell's global keyboard chords (TASK 90 B/I/U, TASK 107 F/H and F9,
 * TASK 111 Cmd+1/Ctrl+1 for Format Cells). Handles the event and returns true when a
 * chord fired. Our own dialog/palette inputs keep the keystroke, like the trial.
 */
export function designerKeyChord(
  designer: Designer,
  event: KeyboardEvent,
): boolean {
  // Keyboard events originate in the DOM; EventTarget does not declare element methods.
  const target = event.target as HTMLElement | null;
  if (
    target?.closest?.(
      '.gc-designer-dialog, .gc-designer-modal, .gc-designer-modeless, .gc-designer-sheet-dialog, .gc-designer-message-box, .gc-command-palette',
    )
  )
    return false;
  if (
    designer.saveFileDialog &&
    target?.closest?.('[role="dialog"], [role="listbox"]')
  )
    return false;
  const control = commandModifier(event);
  if (
    control &&
    !event.shiftKey &&
    !event.altKey &&
    (event.key === 'f' || event.key === 'F')
  ) {
    event.preventDefault();
    designer.openFind('find');
    return true;
  }
  // TASK 107 measured Cmd+H opening Replace on a Mac-simulated page; TASK 112 measured the
  // Windows trial inert; TASK 143 re-measured the Mac build fresh (chord probes `meta-h`/
  // `ctrl-h` in `.probe/t143/keys.mjs`, `?platform=mac`): the official answers Cmd+F with the
  // combined Find and Replace dialog and is silent on Cmd+H on BOTH platforms — the chord is
  // gone (Cmd+F above covers search).
  // TASK 111 measured Cmd+1 opening Format Cells on the Mac-simulated trial; TASK 112 measured
  // the Windows trial inert. TASK 143 re-measured the Mac build fresh (battery `f-ctrl-1` + the
  // chord probes `meta-1`/`ctrl-1` in `.probe/t143/keys.mjs`): the official opens no dialog on
  // Cmd+1 there either — the keyboard chord is gone on both platforms (Format Cells stays
  // reachable through the ribbon and the context menu).
  // TASK 90 A/B: the B/I/U chords toggle the ribbon checkboxes through the same
  // command path as the checkbox click (`executeCommand(name, name, !checked)`), so
  // the chord and the button are one and the same command.
  if (control && !event.shiftKey && !event.altKey) {
    const chordMap: Record<string, string | undefined> = {
      b: 'fontWeight',
      i: 'fontItalic',
      u: 'fontUnderline',
    };
    const chord = chordMap[event.key.toLowerCase()];
    if (chord) {
      // TASK 110: the core grid consumes the same chord (its keydown preventDefaults it, like the official's
      // sheet core); when it already acted, only re-sync the ribbon state or the chord would toggle twice.
      if (event.defaultPrevented) {
        designer.invalidate();
        return true;
      }
      event.preventDefault();
      designer.executeCommand(
        chord,
        chord,
        !designer.getCommandState(chord).checked,
      );
      designer.invalidate();
      return true;
    }
    /* TASK 156 (`.probe/t156/dbg-undo.mjs`, both sides): Ctrl+Z / Ctrl+Y are DESIGNER-level chords —
     * the trial undoes ribbon commands (Border, Merge & Center, ...) even when focus sits on a
     * ribbon button, i.e. outside the grid whose own keydown would consume them. The grid path
     * still wins: when the core already handled the chord (`defaultPrevented`) do not act twice. */
    const key = event.key.toLowerCase();
    if (key === 'z' || key === 'y') {
      if (event.defaultPrevented) return true;
      event.preventDefault();
      designer.executeCommand(
        key === 'z' ? 'undo' : 'redo',
        key === 'z' ? 'undo' : 'redo',
      );
      designer.invalidate();
      return true;
    }
  }
  if (event.key !== 'F9') return false;
  // TASK 159 (`.probe/t159/w5-f9g.mjs`/`w5-f9h.mjs`, both sides): F9 on the trial recalculates
  // while the GRID has the keyboard. Our grid keeps focus in the invisible contenteditable
  // "keyboard sink" of the core (TASK 106, `aria-hidden` + empty), which is NOT a text editor —
  // only real editor inputs (the inline cell editor, the formula bar, dialogs) keep the keystroke.
  const inEditor = (element: HTMLElement | null): boolean => {
    if (!element || typeof element.getAttribute !== 'function') return false;
    if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA')
      return true;
    const contentEditable = element.closest('[contenteditable="true"]');
    if (!contentEditable) return false;
    return contentEditable.getAttribute('aria-hidden') !== 'true';
  };
  if (inEditor(target)) return false;
  event.preventDefault();
  designer.calculate(!event.shiftKey);
  return true;
}
