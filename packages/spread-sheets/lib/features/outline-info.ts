import { instanceProperties } from '../not-implemented.ts';
import type { Outline } from './outlines.ts';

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
  addChild(child: object): void {
    // The public signature accepts object; children are structural OutlineInfo instances at runtime.
    const info = child as OutlineInfo;
    info.parent = this;
    this.children.push(info);
  }
  contains(index: number): boolean {
    return index >= this.start && index <= this.end;
  }
  state(value?: number): number | this {
    if (value === undefined) return this.model.getState(this);
    this.model.setCollapsed(this.start, value === 1);
    return this;
  }
}

instanceProperties(OutlineInfo, 'children', 'parent', 'model', 'start', 'end', 'level');
