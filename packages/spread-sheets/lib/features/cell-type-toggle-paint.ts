import type { JsonRecord } from '../serialization.ts';
import { TOGGLE_DEFAULTS } from './cell-type-checkbox-defaults.ts';

/**
 * Toggle-switch artwork of the check-box cell types (own canvas code): a rounded track filled
 * with `trackColorOn`/`trackColorOff` and a knob in `sliderColorOn`/`sliderColorOff`, drawn from
 * the `toggleOptions` values the trial answers.
 */
export function drawToggle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  options: JsonRecord,
  on: boolean,
): { width: number; height: number } {
  const width = Number(options.width ?? TOGGLE_DEFAULTS.width) || 30;
  const height = Number(options.height ?? TOGGLE_DEFAULTS.height) || 15;
  const margin = Number(options.sliderMargin ?? TOGGLE_DEFAULTS.sliderMargin);
  const radius = Math.max(
    0,
    Math.min(Number(options.trackRadius ?? height / 2), height / 2),
  );
  const knob = Math.max(
    1,
    Number(options.sliderRadius ?? (height - margin * 2) / 2),
  );
  const track = on
    ? String(options.trackColorOn ?? TOGGLE_DEFAULTS.trackColorOn)
    : String(options.trackColorOff ?? TOGGLE_DEFAULTS.trackColorOff);
  const knobColor = on
    ? String(options.sliderColorOn ?? TOGGLE_DEFAULTS.sliderColorOn)
    : String(options.sliderColorOff ?? TOGGLE_DEFAULTS.sliderColorOff);
  ctx.save();
  ctx.fillStyle = track;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arc(x + width - radius, y + radius, radius, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + radius, y + height);
  ctx.arc(x + radius, y + radius, radius, Math.PI / 2, -Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = knobColor;
  ctx.beginPath();
  ctx.arc(
    on ? x + width - margin - knob : x + margin + knob,
    y + height / 2,
    knob,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.restore();
  return { width, height };
}
