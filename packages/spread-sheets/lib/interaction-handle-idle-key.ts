import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
import { isMacPlatform } from './interaction-platform.ts';
export function handleIdleKey(
  this: InteractionState,
  event: KeyboardEvent,
  cm: CommandManager,
  key: number,
  commandModifier: number,
): void {
  const s = this.view.sheet;
  if (!s) return;
  const ctrl = commandModifier === 1;
  const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
  if (event.key === 'Escape') {
    this.clearCopy();
    this.closeMenu();
    this.closeValidationDropdown();
    return;
  }
  // TASK 110 (trial keyboard battery, Cmd chords on the Mac-simulated page): the trial executes
  // clipboard keys as COMMANDS (its copy survives even when the browser never dispatches a native
  // ClipboardEvent — e.g. Cmd+C in a Linux-hosted browser). Ours relied on the native copy/cut/
  // paste events, which are only dispatched for the platform's own accelerator (Ctrl+C on
  // Windows/Linux, Cmd+C on macOS). Run the internal clipboard path for the platform-mapped chord
  // and preventDefault the keydown: Chrome then does NOT fire the duplicate native event, so each
  // chord acts exactly once. While editing, the key must reach the editor/sink (selection copy).
  if (
    commandModifier === 1 &&
    !this.isEditing &&
    !this.commentUi.consumes(document.activeElement)
  ) {
    const letter = String(event.key || '').toLowerCase();
    // Supervisor fix at the TASK 110 merge: never preventDefault these chords. On real Windows/macOS
    // browsers the native copy/paste events must still fire, or Ctrl+C would not reach the OS clipboard
    // (no paste into Excel) and Ctrl+V would paste a stale internal copy instead of what the user just
    // copied elsewhere. The internal path still runs for copy/cut (the native copy event then only fills
    // the OS clipboard, see copy()), and paste falls back to the internal clipboard only when no native
    // paste event arrives (a Mac-simulated page on a Linux host, jsdom).
    if (letter === 'c' || letter === 'x') {
      this._copySelection(letter === 'x');
      this.keyCopyAt = performance.now();
      return;
    }
    if (letter === 'v') {
      this.keyPastePending = true;
      setTimeout(() => {
        if (!this.keyPastePending) return;
        this.keyPastePending = false;
        if (this.clipboard)
          this.pasteValues(
            this.clipboard.values.map((row) =>
              row.map((value) => String(value ?? '')),
            ),
            undefined,
            undefined,
            this.clipboard.text,
          );
      }, 0);
      return;
    }
  }
  // TASK 110 (trial, real-keyboard probes on both pages): the DATE chord is platform-mapped.
  // Insertion opens the cell editor with today's date typed in; Enter commits a local-midnight
  // Date and moves the active cell down; Escape cancels. No time chord exists on either side.
  // TASK 143 (Mac battery `e-ctrl-semi`, `e-ctrl-shift-semi`, re-measured on the official Mac
  // build): the Shift flag does NOT flip with the platform — Cmd+; inserts the date exactly like
  // Ctrl+; on Windows, and Cmd+Shift+; is a no-op (the old flip came from a stale TASK 110 probe).
  if ((key === 186 || event.key === ';') && commandModifier === 1) {
    event.preventDefault();
    if (!event.shiftKey) this.insertDateChord();
    return;
  }
  if (ctrl && event.key.toLowerCase() === 'a') {
    event.preventDefault();
    this.selectAllCycle();
    return;
  }
  if (event.key === 'Backspace') {
    event.preventDefault();
    // macOS has no Delete key: its "delete" is Backspace, and Excel for Mac clears EVERY selected cell with it (user report
    // 2026-11-23, MacBook). TASK 110 re-measured on the trial (Mac-simulated): Backspace on a SINGLE filled cell clears the
    // value outright (no edit), while the Windows/Linux trial starts an edit and keeps the value until commit — our own
    // Windows-path behaviour below matched the trial there, so only the Mac branch changes.
    const deleteCommand = cm.shortcuts.get('46:0:0:0:0');
    if (isMacPlatform() && deleteCommand) {
      cm.execute({
        cmd: deleteCommand,
        sheetName: this.view.sheet!.name(),
        ranges: this.view.sheet!.getSelections(),
      });
      return;
    }
    this.startEdit(false, '');
    return;
  }
  // TASK 114: printable keys no longer preventDefault on keydown — the browser has to be able to
  // run its dead-key composition (Italian `´`+`e` -> `é` produces NO keypress; plain characters do).
  // The actual insertion happens in `keypress`, so a dead accent never pre-fills the editor.
  if (
    event.key.length === 1 &&
    plain &&
    !this.isForeignEditable(event.target)
  ) {
    this.pendingType = event.key;
  }
}
