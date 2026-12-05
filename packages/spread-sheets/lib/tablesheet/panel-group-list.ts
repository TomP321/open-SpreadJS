import { ttext } from './panel-constants.ts';
import { type PanelState } from './panel-state.ts';

export function renderGroups(this: PanelState): void {
  const sheet = this.sheet;
  this.groupList.replaceChildren();
  if (!sheet) return;
  const groups = this.groups();
  if (!groups.length) {
    const tip = document.createElement('span');
    tip.className = 'gc-table-sheet-group-tip';
    tip.setAttribute('role', 'option');
    tip.textContent = ttext('dragGroups', 'Drag here to set row groups');
    this.groupList.append(tip);
    this.selectedGroup = 0;
    return;
  }
  if (this.selectedGroup >= groups.length) this.selectedGroup = 0;
  groups.forEach((group, index) => {
    const item = document.createElement('li');
    item.className =
      'gc-table-sheet-group-item' +
      (index === this.selectedGroup ? ' selected' : '');
    item.setAttribute('role', 'option');
    item.setAttribute('aria-label', String(group.caption ?? group.field));
    item.setAttribute('aria-selected', String(index === this.selectedGroup));
    item.tabIndex = index === this.selectedGroup ? 0 : -1;
    const label = document.createElement('span');
    label.className = 'gc-table-sheet-group-item-label';
    label.textContent = String(group.caption ?? group.field);
    const remove = document.createElement('span');
    remove.className = 'gc-table-sheet-group-item-remove';
    remove.setAttribute('role', 'button');
    remove.setAttribute('aria-label', ttext('remove', 'Remove'));
    remove.title = ttext('remove', 'Remove');
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      this.removeGroup(group.field);
      this.renderGroups();
      this.renderSummary();
    });
    item.append(label, remove);
    const input = document.createElement('input');
    input.className = 'gc-table-sheet-group-input';
    input.setAttribute('aria-label', ttext('groupName', 'Group Name'));
    item.addEventListener('click', () => {
      this.selectedGroup = index;
      this.summaryDrafts = [];
      this.renderGroups();
      this.renderSummary();
    });
    item.addEventListener('dblclick', () =>
      this.beginRename(input, group, index),
    );
    item.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const next = Math.min(
        Math.max(this.selectedGroup + (event.key === 'ArrowDown' ? 1 : -1), 0),
        groups.length - 1,
      );
      this.selectedGroup = next;
      this.summaryDrafts = [];
      this.renderGroups();
      this.renderSummary();
      this.groupList
        .querySelectorAll<HTMLElement>('.gc-table-sheet-group-item')
        [next]?.focus();
    });
    // HTML5 drag support (kept for programmatic and assistive drag flows).
    item.addEventListener('dragstart', () => {
      this.drag = { field: group.field, index, group: true };
    });
    item.addEventListener('dragend', () => {
      this.drag = undefined;
    });
    item.addEventListener('dragover', (event) => {
      if (this.drag?.group) event.preventDefault();
    });
    item.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!this.drag) return;
      if (this.drag.group) {
        if (this.drag.index !== index) {
          const next = [...groups];
          const [moved] = next.splice(this.drag.index, 1);
          next.splice(index, 0, moved!);
          sheet.groupBy(next);
        }
      } else if (this.hasGroup(this.drag.field) === -1) {
        this.addGroup(this.drag.field);
        this.markMoveSpan(
          String(this.columns()[this.drag.index]?.caption ?? this.drag.field),
        );
      }
      this.drag = undefined;
      this.renderGroups();
      this.renderSummary();
    });
    item.addEventListener('mousedown', (event) => {
      // The group item's mouse handler receives the clicked DOM element.
      if (
        (event.target as Element).classList.contains(
          'gc-table-sheet-group-item-remove',
        )
      )
        return;
      this.pointerDrag = {
        field: group.field,
        index,
        group: true,
        x: event.clientX,
        y: event.clientY,
        active: false,
      };
    });
    this.groupList.append(item, input);
  });
}
