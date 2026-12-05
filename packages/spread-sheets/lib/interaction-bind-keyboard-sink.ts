import type { InteractionState } from './interaction-state.ts';
export function bindKeyboardSink(
  this: InteractionState,
  root: HTMLDivElement,
  signal: AbortSignal,
): void {
  this.keyboardSink.setAttribute('contenteditable', 'true');
  this.keyboardSink.setAttribute('spellcheck', 'false');
  this.keyboardSink.setAttribute('aria-hidden', 'true');
  this.keyboardSink.style.cssText =
    'position:absolute;left:0;top:0;width:1px;height:1px;padding:0;border:0;outline:none;opacity:0;overflow:hidden;white-space:pre';
  // The sink must stay empty: block every DOM edit into it (paste insertion is already
  // preventDefault()ed in `paste`; this also covers IME composition and keys that slip past the
  // keydown switch). ClipboardEvent dispatch is unaffected by beforeinput.
  this.keyboardSink.addEventListener(
    'beforeinput',
    (event) => event.preventDefault(),
    { signal },
  );
  /* TASK 114 (Windows, Italian users): dead-key and IME sequences (´ then e -> é) run as a text
   * composition on the focused element; while the sheet (not a cell editor) owns the keyboard that
   * element is this sink. The composition must reach the cell as ONE composed character — the
   * composing keys themselves never pre-fill the editor (see `pendingType`). */
  this.keyboardSink.addEventListener(
    'compositionstart',
    () => {
      if (!this.editing) {
        this.pendingType = undefined;
        this.idleComposition = true;
      }
    },
    { signal },
  );
  this.keyboardSink.addEventListener(
    'compositionend',
    (event) => {
      if (!this.idleComposition) return;
      this.idleComposition = false;
      if (!this.editing && event.data) this.startEdit(false, event.data);
    },
    { signal },
  );
  // TASK 114: the printable-character path of an idle cell (see `keydown`/`keypress`).
  root.addEventListener('keypress', (event) => this.keypress(event), {
    signal,
  });
  root.append(this.keyboardSink);
}
