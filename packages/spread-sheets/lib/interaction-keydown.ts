import { handleEditingKey } from './interaction-handle-editing-key.ts';
import {
  MAC_LITERAL_CTRL_CHORDS,
  MAC_LITERAL_CTRL_COMMANDS,
  isMacPlatform,
} from './interaction-platform.ts';
import { cellDecimalSeparator } from './interaction-edit-utils.ts';
import { handleIdleKey } from './interaction-handle-idle-key.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionKeydownMethods = {
  keydown(event: KeyboardEvent): void {
    // Keys typed inside a comment overlay (thread card input, note editor) belong to that
    // editor; the grid must never run shortcuts/editing on them.
    if (this.commentUi.consumes(event.target)) return;
    if (
      event.key === 'Escape' &&
      this.commentUi.isOpen() &&
      !this.commentUi.consumes(event.target)
    ) {
      this.commentUi.keydown(event);
      event.preventDefault();
      return;
    }
    if (event.isComposing) return;
    if (this.editing) {
      handleEditingKey.call(this, event);
      return;
    }
    // TASK 116: a selected floating object owns the Delete key (the trial removes the object,
    // not the cells). Must run before the shortcut table, which maps Delete to clearing cells.
    if (
      event.key === 'Delete' &&
      !event.ctrlKey &&
      !event.metaKey &&
      this.removeSelectedFloatingObjects()
    ) {
      event.preventDefault();
      return;
    }
    const cm = this.view.workbook.commandManager(),
      key =
        event.keyCode ||
        ({
          ArrowLeft: 37,
          ArrowUp: 38,
          ArrowRight: 39,
          ArrowDown: 40,
          F2: 113,
          F3: 114,
          F4: 115,
          F5: 116,
          F6: 117,
          F7: 118,
          F8: 119,
          F9: 120,
          F10: 121,
          F11: 122,
          F12: 123,
          Delete: 46,
          Tab: 9,
          Enter: 13,
        }[event.key] ??
          event.key.toUpperCase().charCodeAt(0));
    /* TASK 107 (measured on the trial with navigator.platform='MacIntel', `.probe/t107`): the
     * trial maps the COMMAND modifier to the platform. On a Mac only Cmd fires — Ctrl+A leaves
     * the selection untouched and Ctrl+B is ignored; on Windows/Linux only Ctrl fires — Cmd+A
     * does nothing. A chord registered with an explicit meta flag is still matched exactly. */
    const mac = isMacPlatform();
    const commandModifier = +!!(mac
      ? event.metaKey && !event.ctrlKey
      : event.ctrlKey && !event.metaKey);
    // TASK 110 (measured on the trial, Mac-simulated AND plain pages): a chord carrying the
    // FOREIGN platform modifier is ignored entirely — Cmd+Arrow / Cmd+A / Cmd+Shift+Arrow do
    // nothing on a Windows/Linux page, Ctrl+Arrow / Ctrl+A do nothing on a Mac page. Our lookup
    // used to strip the foreign modifier and match the PLAIN-registered command (Cmd+Down moved
    // the selection on Linux, Ctrl+Down moved it on the Mac-simulated page); the trial does not.
    const foreignModifier = mac
      ? event.ctrlKey && !event.metaKey
      : event.metaKey && !event.ctrlKey;
    if (foreignModifier) {
      /* TASK 143 (Mac keyboard battery `s-ctrl-shift-home`/`s-ctrl-shift-end`/`f-nf-percent` and
       * the chord sweep `.probe/t143/keys-official.json`): the official Mac build keeps a small
       * family of chords on the LITERAL Ctrl key — Ctrl+Home jumps to A1, Ctrl+End to the sheet's
       * last cell, Ctrl+Shift+Home/End extend the selection, Ctrl+Shift+5 writes the `0%` format —
       * while the same chords with Cmd stay inert there (Cmd+Shift+Home/End and Cmd+Shift+5 do
       * nothing on a Mac page). These are the Excel-for-Mac legacy registrations; everything else
       * keeps the TASK 110 foreign-modifier rule. */
      const legacy = mac
        ? MAC_LITERAL_CTRL_CHORDS.get([key, 1, +event.shiftKey, 0, 0].join(':'))
        : undefined;
      if (legacy) {
        event.preventDefault();
        this.view.workbook
          .commandManager()
          .execute({ cmd: legacy, sheetName: this.view.sheet?.name() });
      }
      return;
    }
    /* TASK 116 (measured on `?side=official`): with a floating object (chart/shape/picture)
     * selected the trial's Ctrl+C / Ctrl+X / Ctrl+V touch NEITHER the cells nor the object —
     * Ctrl+C then Ctrl+V leaves every cell value and the chart's selection untouched. Ours used
     * to run the plain cell clipboard there (the paste overwrote the block and dropped the
     * chart selection). No preventDefault (TASK 110 rule: the native clipboard events must
     * still reach the OS); the native `copy`/`cut`/`paste` handlers are guarded the same way. */
    if (
      commandModifier === 1 &&
      /^[cxv]$/i.test(String(event.key)) &&
      this.selectedFloatingObjects().length
    )
      return;
    /* TASK 114 (Windows + Italian layout): AltGr arrives as ctrlKey+altKey. It must NEVER run a Ctrl
     * chord (Ctrl+E, Ctrl+D fill-down, Ctrl+Q, ...) and must instead insert the character it produces
     * (AltGr+ò '@', AltGr+à '#', AltGr+E '€', AltGr+[ '[', ...). The character itself arrives with the
     * keypress event (`pendingType` below), so this handler only has to abstain — and must NOT
     * preventDefault, which would cancel the keypress/input the character needs. */
    if (!mac && event.ctrlKey && event.altKey && !event.metaKey) {
      if (event.key.length === 1 && !this.isForeignEditable(event.target))
        this.pendingType = event.key;
      return;
    }
    /* TASK 114: with an idle cell the keypad point key starts the edit already holding the
     * culture separator (see the editing branch above). */
    if (
      (event.key === 'Decimal' || event.code === 'NumpadDecimal') &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const decimal = cellDecimalSeparator();
      if (decimal !== '.') {
        event.preventDefault();
        this.startEdit(false, decimal);
        return;
      }
    }
    const chord = [
      key,
      commandModifier,
      +event.shiftKey,
      +event.altKey,
      0,
    ].join(':');
    let command =
      cm.shortcuts.get(
        [
          key,
          mac ? 0 : commandModifier,
          +event.shiftKey,
          +event.altKey,
          mac ? commandModifier : 0,
        ].join(':'),
      ) ?? cm.shortcuts.get(chord);
    /* TASK 143 (Mac battery `f-nf-percent`, `s-ctrl-shift-home`, `s-ctrl-shift-end`): on a Mac page
     * these commands answer the LITERAL Ctrl key only — Cmd+Shift+5 / Cmd+Shift+Home/End are inert
     * on the official (they fall through to the plain-character paths below, which ignore them). */
    if (mac && command && MAC_LITERAL_CTRL_COMMANDS.has(command))
      command = undefined;
    if (command) {
      event.preventDefault();
      // TASK 139 (batteries `g1.clearValues_selection` + `ui.delete_key`): the trial's `clearValues`
      // command is inert without a `ranges` option, but its Delete chord DOES clear the selection —
      // the UI layer supplies the current selections (same as the Mac Backspace path below).
      if (command === 'clearValues') {
        // TASK 158 (`locked_delete`): the trial's Delete on a locked cell of a protected sheet
        // answers with the same protection alert as a typed edit and clears nothing.
        const sheet = this.view.sheet;
        if (
          sheet?.options.isProtected &&
          !sheet
            .getSelections()
            .some((range) => sheet._isEditableCell(range.row, range.col))
        ) {
          event.preventDefault();
          this._protectedCellAlert();
          return;
        }
      }
      cm.execute(
        command === 'clearValues'
          ? { cmd: command, ranges: this.view.sheet?.getSelections() ?? [] }
          : { cmd: command },
      );
      return;
    }
    handleIdleKey.call(this, event, cm, key, commandModifier);
  },
} satisfies ThisType<InteractionState>;
