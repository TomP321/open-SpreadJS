import { type AxisLayout } from '../structures.ts';
import { type AnchorSide } from './shape-anchor-types.ts';
import { ShapeBase } from './shape-base.ts';

interface ShapeBaseStatics {
  side(
    axis: AxisLayout | undefined,
    index: number,
    offset: number,
  ): number | undefined;
  locate(axis: AxisLayout | undefined, px: number): AnchorSide;
}
export function shapeBaseStatics(): ShapeBaseStatics {
  // Same constructor: private static dispatch is kept on ShapeBase.
  return ShapeBase as unknown as ShapeBaseStatics;
}
