import type { GroupEntry } from './panel-types.ts';
import { type PanelState } from './panel-state.ts';

export function addGroup(this: PanelState, field: string): void {
  if (!this.sheet) return;
  const groups = this.groups();
  this.selectedGroup = groups.length;
  this.summaryDrafts = [];
  const caption = this.columns().find(
    (column) => this.fieldName(column) === field,
  )?.caption;
  this.sheet.groupBy([...groups, caption ? { field, caption } : { field }]);
}

export function removeGroup(this: PanelState, field: string): void {
  const sheet = this.sheet;
  if (!sheet) return;
  const groups = this.groups();
  const index = groups.findIndex((group) => group.field === field);
  sheet.groupBy(groups.filter((group) => group.field !== field));
  if (index >= 0 && this.selectedGroup >= this.groups().length)
    this.selectedGroup = 0;
}

export function beginRename(
  this: PanelState,
  input: HTMLInputElement,
  group: GroupEntry,
  index: number,
): void {
  const groups = this.groups();
  input.value = String(group.caption ?? group.field);
  input.style.display = 'inline-block';
  input.focus();
  const finish = (commit: boolean): void => {
    input.style.display = 'none';
    if (commit)
      this.sheet?.groupBy(
        groups.map((entry, i) =>
          i === index ? { ...entry, caption: input.value } : entry,
        ),
      );
    this.renderGroups();
    this.renderSummary();
  };
  input.onblur = () => finish(true);
  input.onkeydown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      input.blur();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      finish(false);
    }
  };
}
