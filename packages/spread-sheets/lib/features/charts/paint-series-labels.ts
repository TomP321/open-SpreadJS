import type { PaintContext } from './paint.ts';
import type { PaintSeries } from './paint-model.ts';
import type { JsonRecord } from './types.ts';

/**
 * Compose and paint one data label honouring the trial's flags (series name,
 * category, value, percent joined by `separator`), its `txPr` font/colour and
 * the position code (column: 2 centre, 3 insideBase, 4 insideEnd, 6
 * outsideEnd; line/scatter: 1 below, 2 centre, 7 right, 8 above).
 */
export function seriesLabelText(
  pc: PaintContext,
  ser: PaintSeries,
  category: string | number,
  valueText: string,
  percentText?: string,
): string | null {
  const d = ser.dLbls;
  void pc;
  if (!d) return null;
  const parts: string[] = [];
  if (d.showSerName) parts.push(ser.name);
  if (d.showCatName) parts.push(String(category));
  if (d.showVal) parts.push(valueText);
  if (d.showPercent && percentText) parts.push(percentText);
  if (!parts.length) return null;
  return parts.join(String(d.separator ?? ', '));
}

export function seriesLabelStyle(pc: PaintContext, ser: PaintSeries): void {
  const { ctx } = pc;
  const rPr: JsonRecord = ser.dLbls?.txPr?.p?.[0]?.elements?.[0]?.rPr ?? {};
  const sz = Number(rPr.sz ?? 12);
  ctx.font = `${rPr.b ? 'bold ' : ''}${sz}px Calibri, "Segoe UI", Arial, sans-serif`;
  // ChartSpace stores RGB channels as an array; keep the raw join without coercion or validation.
  ctx.fillStyle = rPr.solidFill?.srgbClr
    ? `rgb(${(rPr.solidFill.srgbClr.val as number[]).join(',')})`
    : '#595959';
}

export function drawBarLabel(
  pc: PaintContext,
  ser: PaintSeries,
  category: string | number,
  text: string,
  box: { x: number; y: number; w: number; h: number },
  horizontal: boolean,
): void {
  const { ctx } = pc;
  const pos = Number(ser.dLbls?.dLblPos ?? 6);
  seriesLabelStyle(pc, ser);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  if (!horizontal) {
    switch (pos) {
      case 2:
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, cx, cy);
        break;
      case 3:
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, cx, box.y + box.h - 2);
        break;
      case 4:
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(text, cx, box.y + 2);
        break;
      default:
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(text, cx, box.y - 2);
    }
    return;
  }
  switch (pos) {
    case 2:
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, cx, cy);
      break;
    case 3:
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, box.x + 3, cy);
      break;
    case 4:
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, box.x + box.w - 3, cy);
      break;
    default:
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, box.x + box.w + 3, cy);
  }
}

export function drawPointLabel(
  pc: PaintContext,
  ser: PaintSeries,
  category: string | number,
  text: string,
  x: number,
  y: number,
): void {
  const { ctx } = pc;
  void category;
  // Area charts never carry `dLblPos` (trial) and paint like the line default.
  const pos = Number(ser.dLbls?.dLblPos ?? 7);
  seriesLabelStyle(pc, ser);
  switch (pos) {
    case 8:
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(text, x, y - 4);
      break;
    case 1:
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(text, x, y + 6);
      break;
    case 2:
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
      break;
    default:
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x + 4, y - 6);
  }
}
