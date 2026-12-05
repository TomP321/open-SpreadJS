import type { GroupEntry } from './panel-types.ts';
import { type PanelState } from './panel-state.ts';

export function bindDocumentDrag(this: PanelState): void {
  if (this.documentDragCleanup) return;
  const handleMove = (event: MouseEvent): void => {
    const drag = this.pointerDrag;
    if (
      drag &&
      !drag.active &&
      (Math.abs(event.clientX - drag.x) > 3 ||
        Math.abs(event.clientY - drag.y) > 3)
    )
      drag.active = true;
  };
  const handleUp = (event: MouseEvent): void => {
    const drag = this.pointerDrag;
    this.pointerDrag = undefined;
    if (!drag?.active || !this.sheet) return;
    // Panel drop targets are DOM elements; optional closest also tolerates non-element targets.
    const target = event.target as Element | null;
    const item = target?.closest?.('.gc-table-sheet-group-item');
    const list = target?.closest?.('.gc-table-sheet-group-list');
    if (!drag.group) {
      if (list && this.hasGroup(drag.field) === -1) {
        this.addGroup(drag.field);
        this.markMoveSpan(
          String(this.columns()[drag.index]?.caption ?? drag.field),
        );
      }
    } else if (item) {
      const destinationIndex = [
        ...this.groupList.querySelectorAll('.gc-table-sheet-group-item'),
      ].indexOf(item);
      if (destinationIndex >= 0 && destinationIndex !== drag.index) {
        // Open group records contain the panel-specific hierarchy and summary descriptors.
        const groups = this.sheet.groupBy() as GroupEntry[];
        const next = [...groups];
        const [moved] = next.splice(drag.index, 1);
        next.splice(destinationIndex, 0, moved!);
        this.selectedGroup = destinationIndex;
        this.sheet.groupBy(next);
      } else this.renderGroups();
    } else if (!list && target && this.host.contains(target)) {
      this.removeGroup(drag.field);
    }
    this.renderGroups();
    this.renderSummary();
  };
  document.addEventListener('mousemove', handleMove);
  document.addEventListener('mouseup', handleUp);
  this.documentDragCleanup = () => {
    document.removeEventListener('mousemove', handleMove);
    document.removeEventListener('mouseup', handleUp);
  };
}

export function markMoveSpan(this: PanelState, caption: string): void {
  let span = this.root.querySelector<HTMLSpanElement>(
    '.gc-table-sheet-move-span',
  );
  if (!span) {
    span = document.createElement('span');
    span.className = 'gc-table-sheet-move-span';
    span.style.display = 'none';
    this.root.append(span);
  }
  span.textContent = caption;
}
