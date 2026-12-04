import type { DesignerApi as Designer } from '../designer-api.ts';
import { setDockPane } from '../dock-panes.ts';
import { activePivot } from '../pivot-designer.ts';

/**
 * TASK 77: the docked PivotTable Field List follows the selection. Measured on the running trial
 * (apps/designer-compare server 5188, probes `.probe/t77/pw-follow.mjs` → t77-follow.json,
 * `pw-reopen.mjs` → t77-reopen.json, `pw-manualclose.mjs` → t77-manualclose.json):
 *  * selection into a pivot: the panel auto-opens (grid 1218 → 903 at 1280px); selection out:
 *    it auto-closes; re-entering re-opens — AS LONG AS the panel has not been closed manually;
 *  * a manual close (Field List command, the panel's X button, or a Field List execution while
 *    no pivot is active) switches the following OFF: later selection changes into the pivot no
 *    longer open the panel;
 *  * a Field List execution with no active pivot does not open the panel at all (no-op).
 * Creating a pivot arms the following again (createPivot), as does opening it on an active pivot.
 * Exported so the rule has a unit test of its own.
 */
export function pivotFieldListFollowSelection(d: Designer): void {
  const pivot = activePivot(d);
  if (pivot && !d._pivotFieldListOpen) {
    if (!d._pivotFieldListFollow) return;
    d._pivotFieldListMounted = true;
    setDockPane(d, 'pivot', true);
    d._pivotFieldListName = String(pivot.name() ?? '');
    d.invalidate();
  } else if (!pivot && d._pivotFieldListOpen) {
    setDockPane(d, 'pivot', false);
    d._pivotFieldListName = null;
    d.invalidate();
  }
}
