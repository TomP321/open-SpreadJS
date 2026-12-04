import { SlicerStyle, resolveSlicerColor } from './styles.ts';
import type { JsonRecord } from '../../serialization.ts';

export function paintOuterBorder(ctx: CanvasRenderingContext2D, style: SlicerStyle, width: number, height: number, selected = false): void {
  // Trial: a selected slicer draws a gray #808080 1px ring (the blue border is replaced).
  ctx.strokeStyle = selected ? '#808080' : (resolveSlicerColor(firstBorder(style) || 'Accent 1') || '#5B9BD5');
  ctx.lineWidth = 1;
  ctx.strokeRect(-0.5, -0.5, width, height);
}

function firstBorder(style: SlicerStyle): string {
  const json = style.info('wholeSlicerStyle')?.raw() as JsonRecord | undefined;
  const left = json?.borderLeft as JsonRecord | undefined;
  return String(left?.borderColor ?? '');
}
