import type { AxisLayout } from './axis-layout.ts';

interface AxisState {
  count: number;
  sizes: Map<number, number>;
  hidden: Set<number>;
  shown: Set<number>;
  filterHidden: Set<number>;
  rebuild(): void;
}

// Private AxisLayout members are not structurally assignable; edits must use the original state, not a copy.
export function axisState(axis: AxisLayout): AxisState {
  return axis as unknown as AxisState;
}

export function resizeAxis(this: AxisState, count: number): void {
  this.count = count;
  for (const i of this.sizes.keys()) if (i >= count) this.sizes.delete(i);
  for (const i of this.hidden) if (i >= count) this.hidden.delete(i);
  for (const i of this.shown) if (i >= count) this.shown.delete(i);
  for (const i of this.filterHidden)
    if (i >= count) this.filterHidden.delete(i);
  this.rebuild();
}

export function resetAxis(this: AxisState, start: number, count: number): void {
  const end = start + count;
  for (const i of this.sizes.keys())
    if (i >= start && i < end) this.sizes.delete(i);
  for (const i of this.hidden) if (i >= start && i < end) this.hidden.delete(i);
  for (const i of this.shown) if (i >= start && i < end) this.shown.delete(i);
  for (const i of this.filterHidden)
    if (i >= start && i < end) this.filterHidden.delete(i);
  this.rebuild();
}

export function shiftAxis(
  this: AxisState,
  index: number,
  count: number,
  remove: boolean,
): void {
  const translate = (axisIndex: number) => {
    if (remove && axisIndex >= index && axisIndex < index + count) return -1;
    if (axisIndex >= index + (remove ? count : 0))
      return axisIndex + (remove ? -count : count);
    return axisIndex;
  };
  this.sizes = new Map(
    [...this.sizes]
      .map(([axisIndex, size]): [number, number] => [
        translate(axisIndex),
        size,
      ])
      .filter(([i]) => i >= 0),
  );
  this.hidden = new Set([...this.hidden].map(translate).filter((i) => i >= 0));
  this.shown = new Set([...this.shown].map(translate).filter((i) => i >= 0));
  this.filterHidden = new Set(
    [...this.filterHidden].map(translate).filter((i) => i >= 0),
  );
  this.count += remove ? -count : count;
  this.rebuild();
}

export function* axisEntries(
  this: AxisState,
): IterableIterator<
  [number, { size?: number; visible?: boolean; isFilter?: boolean }]
> {
  for (const i of [
    ...new Set([
      ...this.sizes.keys(),
      ...this.hidden,
      ...this.shown,
      ...this.filterHidden,
    ]),
  ].sort((a, b) => a - b)) {
    const value: { size?: number; visible?: boolean; isFilter?: boolean } = {};
    if (this.sizes.has(i)) value.size = this.sizes.get(i);
    if (this.hidden.has(i)) {
      value.visible = false;
      if (this.filterHidden.has(i)) value.isFilter = true;
    } else if (this.shown.has(i)) value.visible = true;
    if (value.visible === undefined && Object.keys(value).length === 0)
      continue;
    yield [i, value];
  }
}
