import { type Worksheet } from '../worksheet.ts';
import { type OutlineItem, type GroupRun } from './outline-types.ts';
import { OutlineInfo } from './outline-info.ts';
import type { Outline } from './outlines.ts';

interface OutlineMembers {
  items: (OutlineItem | null)[];
  axis: 'row' | 'col';
  sheet?: Worksheet;
  suspended: boolean;
  directionValue: number;
  rootInfo: OutlineInfo | null;
  _count: number;
  setVisible(index: number, visible: boolean): void;
  ensure(index: number): OutlineItem;
  span(index: number): { start: number; end: number; level: number } | null;
  markerIndex(group: { start: number; end: number }): number;
  tree(): OutlineInfo;
  invalidateTree(): void;
  collapsedNestedRows(
    group: { start: number; end: number },
    level: number,
  ): Set<number>;
  applySpan(
    group: { start: number; end: number; level: number },
    expand: boolean,
    level: number,
  ): void;
  groups(): GroupRun[];
  groupAt(index: number): GroupRun | undefined;
}

export type OutlineState = Omit<Outline, never> & OutlineMembers;
