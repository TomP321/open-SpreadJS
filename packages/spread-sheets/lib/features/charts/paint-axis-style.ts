import type { PaintModel } from './paint-model.ts';
import { formatAxisNumber, formatValue } from './scale.ts';

export const AXIS_FONT = '12px Calibri, "Segoe UI", Arial, sans-serif';

export function valueLabelStrings(model: PaintModel, horizontal: boolean): string[] {
  void horizontal;
  const axis = model.valueAxis;
  if (axis?.tickLblPos === 3 || axis?.delete) return [];
  // 100%-stacked value axes carry a "%" suffix on every tick label (trial).
  const percent = model.groups.some(g => g.percent && g.axisGroup === 0);
  const fmt = axis?.numFmt?.formatCode as string | undefined;
  return model.scale.ticks.map(tick => (fmt && fmt !== 'General' ? formatValue(tick, fmt) : formatAxisNumber(tick)) + (percent ? '%' : ''));
}

export type AxisFont = { font: string, color: string };
