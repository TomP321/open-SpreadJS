import { type AxisLayout } from '../structures.ts';
import { type JsonRecord } from '../serialization.ts';
import { type ShapeAnchor } from './shape-anchor-types.ts';
import { type GeomKey } from './shape-formula-paths.ts';
import { ShapeBase } from './shape-base.ts';

interface ShapeBaseMembers {
  props: JsonRecord;
  anchor: ShapeAnchor;
  size: { width: number; height: number };
  flags: JsonRecord;
  formulas: Map<string, string>;
  formulaCache: Map<string, { text: string; value: number }>;
  geometryText: Map<string, string>;
  bound: boolean;
  axis(kind: 'row' | 'column'): AxisLayout | undefined;
  span(kind: 'width' | 'height'): number | undefined;
  position(kind: 'x' | 'y'): number | undefined;
  publish(): void;
  moveStart(kind: 'row' | 'column', index: number, offset: number): ShapeBase;
  rederiveEnd(kind: 'row' | 'column'): void;
  setStartPx(kind: 'row' | 'column', px: number): void;
  applyNumber(key: GeomKey, numeric: number): void;
  evaluate(key: string, formula: string): number;
  paintTo(
    context: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): void;
}

export type ShapeBaseState = Omit<ShapeBase, never> & ShapeBaseMembers;
