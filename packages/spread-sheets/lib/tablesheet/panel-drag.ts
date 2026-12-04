import type { GroupEntry } from './panel-types.ts';
import { type PanelState } from './panel-state.ts';

export function bindDocumentDrag(this: PanelState): void {
  if (this.documentDragCleanup) return;
  const move = (event: MouseEvent): void => {
    const drag = this.pointerDrag;
    if (drag && !drag.active && (Math.abs(event.clientX - drag.x) > 3 || Math.abs(event.clientY - drag.y) > 3)) drag.active = true;
  };
  const up = (event: MouseEvent): void => {
    const drag = this.pointerDrag;
    this.pointerDrag = undefined;
    if (!drag?.active || !this.sheet) return;
    const target = event.target as Element | null;
    const item = target?.closest?.('.gc-table-sheet-group-item');
    const list = target?.closest?.('.gc-table-sheet-group-list');
    if (!drag.group) {
      if (list && this.hasGroup(drag.field) === -1) {
        this.addGroup(drag.field);
        this.markMoveSpan(String(this.columns()[drag.index]?.caption ?? drag.field));
      }
    } else if (item) {
      const to = [...this.groupList.querySelectorAll('.gc-table-sheet-group-item')].indexOf(item);
      if (to >= 0 && to !== drag.index) {
        const groups = this.sheet.groupBy() as GroupEntry[];
        const next = [...groups];
        const [moved] = next.splice(drag.index, 1);
        next.splice(to, 0, moved!);
        this.selectedGroup = to;
        this.sheet.groupBy(next);
      } else this.renderGroups();
    } else if (!list && target && this.host.contains(target)) {
      this.removeGroup(drag.field);
    }
    this.renderGroups();
    this.renderSummary();
  };
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', up);
  this.documentDragCleanup = () => {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
  };
}

export function markMoveSpan(this: PanelState, caption: string): void {
  let span = this.root.querySelector<HTMLSpanElement>('.gc-table-sheet-move-span');
  if (!span) {
    span = document.createElement('span');
    span.className = 'gc-table-sheet-move-span';
    span.style.display = 'none';
    this.root.append(span);
  }
  span.textContent = caption;
}
