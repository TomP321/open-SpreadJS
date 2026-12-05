import type { PanelState } from './threaded-comment-panel-state.ts';
import { ctext } from './threaded-comment-panel-dom.ts';

export function renderPanel(this: PanelState): void {
  const list = this.listElement;
  const count = this.countElement;
  if (!list) return;
  const draft =
    this.draft && list.contains(this.draft.element) ? this.draft : undefined;
  const threads = this.filtered();
  if (count)
    count.textContent =
      threads.length === 1
        ? ctext('itemOne', '{0} item', threads.length)
        : ctext('itemsMany', '{0} items', threads.length);
  list.replaceChildren();
  for (const thread of threads)
    list.appendChild(
      this.buildCard({ row: thread.row(), col: thread.col(), thread }),
    );
  if (draft) {
    // Keep the draft card across re-renders (auto-update events arrive while the user types).
    list.appendChild(draft.element);
  }
  this.updateNavigate();
}
