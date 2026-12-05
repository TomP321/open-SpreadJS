import type { DesignerApi as Designer } from '../designer-api.ts';

/**
 * Open a ribbon dropdown (TASK 60 item 1).
 *
 * The trial keeps exactly one ribbon popup open, and a press on the control that owns the
 * open popup toggles it CLOSED instead of re-opening it (measured: clicking the collapsed
 * "Cells" group twice leaves nothing open). The dismissal happens on pointerdown, i.e. before
 * the click that would re-open the menu, so the open path must consume the toggle marker the
 * dismissal handler left behind.
 */
export function openRibbonMenu(
  d: Designer,
  command: string,
  anchor: DOMRect,
  owner: HTMLElement | null,
  keepParent = false,
): void {
  d._menuOwner = owner;
  if (d._menuToggleClosedByPress) {
    d._menuToggleClosedByPress = false;
    return;
  }
  /* TASK 156 (`.probe/t156/dbg-cf.mjs`, both sides): a split button INSIDE an open group flyout
   * opens its own popup next to the flyout — the trial keeps BOTH open (`keepParent`). */
  d.openMenu = {
    command,
    anchor,
    level: 0,
    nonce: Date.now() + Math.random(),
    ...(keepParent && d.openMenu ? { parent: d.openMenu } : {}),
  };
  d.invalidate();
}
