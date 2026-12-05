import { parseFontParts } from './style-font-parse.ts';
import { quoteFontFamily } from './style-font-family.ts';
import type { FontParts } from './style-font-types.ts';

/** The sheet default font every canvas and layout measurement falls back to. */
export const DEFAULT_CANVAS_FONT = '14.6667px Calibri';

const SIZE_WITH_UNIT = /^(\d+(?:\.\d+)?)(px|pt|pc|em|rem|%|ex)$/;

/** A `ctx.font` value the canvas accepts: valid CSS font shorthand, size converted to CSS pixels
 *  and multiplied by the sheet zoom, family quoted when it needs it. An invalid `font` assignment
 *  is silently ignored by the canvas (the previous font keeps being used), which is exactly the
 *  "font falls back to a default" symptom under TASK 90 — so nothing may hand a raw shorthand over. */
export function canvasFont(
  style: Record<string, unknown> | undefined | null,
  zoom = 1,
  defaultFont = DEFAULT_CANVAS_FONT,
): string {
  const shorthand = parseFontParts(style?.font)?.parts;
  const fallback = parseFontParts(defaultFont)?.parts ?? {};
  const part = <K extends keyof FontParts>(key: K): unknown =>
    style && style[key] !== undefined
      ? style[key]
      : shorthand?.[key] !== undefined
        ? shorthand[key]
        : fallback[key];
  const size = String(part('fontSize') ?? '');
  const unit = SIZE_WITH_UNIT.exec(size);
  const base = Number(unit?.[1] ?? Number.parseFloat(size));
  let px = Number.isFinite(base) && base > 0 ? base : 14.6667;
  if (unit && (unit[2] === 'pt' || unit[2] === 'pc')) px *= 4 / 3;
  else if (unit && (unit[2] === 'em' || unit[2] === 'rem')) px *= 16;
  else if (unit && unit[2] === '%') px = (px / 100) * 14.6667;
  const family = String(part('fontFamily') ?? '').trim() || 'Calibri';
  return [
    part('fontStyle'),
    part('fontWeight'),
    `${Number((px * (Number.isFinite(zoom) ? zoom : 1)).toFixed(4))}px`,
    quoteFontFamily(family),
  ]
    .filter(Boolean)
    .join(' ');
}
