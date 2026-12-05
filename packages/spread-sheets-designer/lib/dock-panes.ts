/**
 * TASK 77 — the shared right dock stack, reproducing the layout measured live on the running
 * trial (apps/designer-compare, probes under .probe/t77/run/): the Selection pane, the threaded
 * comments panel and the PivotTable field list dock in ONE stack —
 *  * one open pane: 315px flush right (640px compare frame: sheet host 325, grid viewport 263);
 *  * two or more open panes: the active pane keeps its 315px and a 39px vertical tab rail sits
 *    right of it (stack 354, sheet host 286, grid viewport 224); the rail stacks 40x40 tabs
 *    top-down, each carrying the pane's 20x20 icon, the active tab marked by a green left bar;
 *  * opening a pane makes it the visible one; closing the visible pane falls back to the
 *    previous pane of the stack; toggling a pane off removes its tab.
 * Before this layout each panel took its own dock slot, so two open panels crushed the sheet
 * viewport to zero (the root of the TASK 75 zoomSelection harness artifact).
 *
 * The helpers keep the mount order (`_dockPanes`) and the visible pane (`_dockActive`) on any
 * `DesignerApi`-shaped context and sync each pane's own open flag, so command routing, the
 * Designer class and the unit-test mocks all share one implementation.
 */
import type { DesignerApi as Designer, DockPane } from './designer-api.ts';

/** Open/close a dock pane slot and move activation (open: newest visible; close: previous pane). */
export function setDockPane(
  designer: Designer,
  pane: DockPane,
  open: boolean,
): void {
  const panes = (designer._dockPanes ??= []);
  const paneIndex = panes.indexOf(pane);
  if (open) {
    if (paneIndex < 0) panes.push(pane);
    designer._dockActive = pane;
  } else {
    if (paneIndex >= 0) panes.splice(paneIndex, 1);
    if (designer._dockActive === pane)
      designer._dockActive = panes[panes.length - 1] ?? null;
  }
  if (pane === 'threaded') designer._showComments = open;
  if (pane === 'selection') designer._selectionPaneOpen = open;
  if (pane === 'pivot') designer._pivotFieldListOpen = open;
  designer.invalidate();
}

/** True when `pane` is the visible pane of the dock stack. */
export function dockPaneVisible(designer: Designer, pane: DockPane): boolean {
  return (
    designer._dockActive === pane &&
    (designer._dockPanes?.includes(pane) ?? false)
  );
}

/** Show an already open pane (the tab-rail click). */
export function activateDockPane(designer: Designer, pane: DockPane): void {
  if (
    (designer._dockPanes?.includes(pane) ?? false) &&
    designer._dockActive !== pane
  ) {
    designer._dockActive = pane;
    designer.invalidate();
  }
}

/** True while any dock pane is open (the stack container holds a visible pane). */
export function dockStackOpen(designer: Designer): boolean {
  return (designer._dockPanes?.length ?? 0) > 0;
}
