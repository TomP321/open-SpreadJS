import { instanceProperties } from '../not-implemented.ts';
import type { Outline } from './outlines.ts';

/**
 * A node of an Outline group tree, usually obtained through Outline.find.
 * Its start and end are inclusive zero-based axis indices; level -1 is the root.
 * The tree is cached until the owning outline changes.
 */
export class OutlineInfo {
  children: OutlineInfo[] = [];
  parent: OutlineInfo | null = null;
  model: Outline;
  start: number;
  end: number;
  level: number;
  constructor(model: Outline, start: number, end: number, level: number) {
    this.model = model;
    this.start = start;
    this.end = end;
    this.level = level;
  }
  /** Links a child node and sets its parent; does not itself group worksheet rows or columns. */
  addChild(child: object): void {
    // The public signature accepts object; children are structural OutlineInfo instances at runtime.
    const info = child as OutlineInfo;
    info.parent = this;
    this.children.push(info);
  }
  contains(index: number): boolean {
    return index >= this.start && index <= this.end;
  }
  /** Reads OutlineState or changes collapse state on the owning model; collapsed is 1, expanded is 0. */
  state(value?: number): number | this {
    if (value === undefined) return this.model.getState(this);
    this.model.setCollapsed(this.start, value === 1);
    return this;
  }
}

instanceProperties(OutlineInfo, 'children', 'parent', 'model', 'start', 'end', 'level');
