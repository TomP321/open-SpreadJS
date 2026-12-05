import type { ReportState } from './report-state.ts';
import type { TemplateCell } from './template.ts';
import { cellAddress } from './address.ts';

export function contextParents(
  this: ReportState,
): Map<TemplateCell, Set<TemplateCell>> {
  const entries = this.template
    .entries()
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lookup = (address: string): TemplateCell | undefined =>
    entries.find(
      ([row, col]) => cellAddress(row, col) === address.toUpperCase(),
    )?.[2];
  const parents = new Map<TemplateCell, Set<TemplateCell>>();
  const link = (cell: TemplateCell, parent: TemplateCell | undefined): void => {
    if (!parent || parent === cell) return;
    const set = parents.get(cell) ?? new Set<TemplateCell>();
    set.add(parent);
    parents.set(cell, set);
  };
  let previous: TemplateCell | undefined;
  for (const [, , cell] of entries) {
    const vertical = cell.context?.vertical;
    let verticalParent: TemplateCell | undefined;
    if (vertical !== 'None')
      verticalParent = vertical ? lookup(vertical) : previous;
    link(cell, verticalParent);
    const horizontal = cell.context?.horizontal;
    link(
      cell,
      horizontal && horizontal !== 'None' ? lookup(horizontal) : undefined,
    );
    if (cell.type !== 'Summary') previous = cell;
  }
  return parents;
}
