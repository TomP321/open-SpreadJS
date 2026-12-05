import type { InteractionState } from './interaction-state.ts';
import { isMacPlatform } from './interaction-platform.ts';
export function bindClipboard(
  this: InteractionState,
  root: HTMLDivElement,
  signal: AbortSignal,
): void {
  /* TASK 143 (Mac chord probe `ctrl-c` in `.probe/t143/keys.mjs`): on the official Mac page
   * Ctrl+C/X/V fire NO clipboard event — the browser-level accelerator of the FOREIGN platform
   * must not drive the sheet clipboard. An event with no modifier flags (a menu-driven copy, a
   * synthetic test event) still passes. */
  const foreignClipboard = (
    event: ClipboardEvent & { ctrlKey?: boolean; metaKey?: boolean },
  ): boolean =>
    isMacPlatform()
      ? !!event.ctrlKey && !event.metaKey
      : !!event.metaKey && !event.ctrlKey;
  root.addEventListener(
    'copy',
    (event) => {
      if (!foreignClipboard(event)) this.copy(event, false);
    },
    { signal },
  );
  root.addEventListener(
    'cut',
    (event) => {
      if (!foreignClipboard(event)) this.copy(event, true);
    },
    { signal },
  );
  root.addEventListener(
    'paste',
    (event) => {
      if (!foreignClipboard(event)) this.paste(event);
    },
    { signal },
  );
  root.addEventListener('contextmenu', (event) => this.contextMenu(event), {
    signal,
  });
}
