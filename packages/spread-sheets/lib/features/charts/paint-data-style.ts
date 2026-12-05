import type { JsonRecord } from './types.ts';

export const AXIS_FONT = '12px Calibri, "Segoe UI", Arial, sans-serif';

export const LEGEND_FONT = '12px Calibri, "Segoe UI", Arial, sans-serif';

export const GRID = '#d9d9d9';

export const LABEL = '#595959';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function cssOf(colorObj: JsonRecord): string {
  // ChartSpace stores RGB channels as an array; keep the raw join without coercion or validation.
  if (colorObj?.srgbClr?.val)
    return `rgb(${(colorObj.srgbClr.val as number[]).join(',')})`;
  return 'rgb(91,155,213)';
}
