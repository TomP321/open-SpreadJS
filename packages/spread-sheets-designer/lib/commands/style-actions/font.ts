import type { DesignerApi as Designer } from '../../designer-api.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';
import { applyStyle } from './style-property.ts';

/* TASK 90 (`.probe/t90/fonts-r1.json`, `.probe/t90/decoration-r1.json`): the trial's font commands
 * write the LONG-HAND member and let the style recompose the `font` shorthand from its parts —
 * the cell it produced for a ribbon Bold on a size-only cell is `{font:'bold 11pt', fontWeight:
 * 'bold', fontSize:'11pt'}`, for the family combo `{font:'italic bold 20pt Georgia', ...}`, for the
 * steppers `{font:'12pt', fontSize:'12pt'}`. Writing the fragment itself (`font:'bold'`,
 * `font:'12pt'`) put a shorthand without size or family into the cell: `getActualStyle().font`
 * reported that fragment, it is not a valid `ctx.font` value, Chromium silently ignored the
 * assignment and the cell was drawn in whatever font the canvas last used — the user's "the font
 * falls back to a default" and the bold glitches (symptoms A and B). Writing only the long-hands
 * makes every font command rebuild the full shorthand from the cell's current font, including
 * sizes/families inherited from a named, row, column or area default style. */
export function setBold(d: Designer, on: unknown): void {
  applyStyle(d, 'fontWeight', on ? 'bold' : 'normal');
}
export function setItalic(d: Designer, on: unknown): void {
  applyStyle(d, 'fontStyle', on ? 'italic' : 'normal');
}
const TEXT_UNDERLINE = 1;
const TEXT_DOUBLE_UNDERLINE = 8;

/** Trial (TASK 90): the Underline / Double Underline checkboxes toggle their bit in the cell's
 *  `TextDecorationType` mask and keep the other decorations — a strikethrough cell measured
 *  2 -> 3 (underline added) -> 2 (underline removed). A bare execute (no value) clears the
 *  decoration, the value the TASK 75 sweep recorded. */
export function setDecorationToggle(
  d: Designer,
  bit: number,
  on: unknown,
): void {
  if (on === undefined) {
    applyStyle(d, 'textDecoration', 0);
    return;
  }
  const sheet = activeSheet(d);
  const siblings =
    bit === TEXT_DOUBLE_UNDERLINE ? TEXT_UNDERLINE : TEXT_DOUBLE_UNDERLINE;
  for (const range of activeRanges(sheet)) {
    const r = range.row,
      c = range.col;
    const rows =
      r < 0 ? [r] : Array.from({ length: range.rowCount }, (_, i) => r + i);
    const cols =
      c < 0 ? [c] : Array.from({ length: range.colCount }, (_, i) => c + i);
    for (const row of rows)
      for (const col of cols) {
        const mask =
          Number(sheet.getActualStyle(row, col).textDecoration ?? 0) >>> 0;
        const next = on ? (mask | bit) & ~siblings : mask & ~bit;
        internals(sheet)._setStyleProperty(row, col, 'textDecoration', next);
      }
  }
  d.invalidate();
}
export function setUnderline(d: Designer, on: unknown): void {
  setDecorationToggle(d, TEXT_UNDERLINE, on);
}
export function setDoubleUnderline(d: Designer, on: unknown): void {
  setDecorationToggle(d, TEXT_DOUBLE_UNDERLINE, on);
}
/** Trial shorthand: the font name goes into `fontFamily`; `font` follows the style's parts. */
export function setFontFamily(d: Designer, family: unknown): void {
  applyStyle(d, 'fontFamily', String(family));
}
/** Trial shorthand: the point size goes into `fontSize`; `font` follows the style's parts. */
export function setFontSizePt(d: Designer, size: number): void {
  applyStyle(d, 'fontSize', `${size}pt`);
}
/** Effective font size in points: the trial's unstyled cell computes as 11pt (15px). */
export function effectiveFontSizePt(style: Record<string, unknown>): number {
  const raw = String(style.fontSize ?? '15px');
  const n = Number.parseFloat(raw);
  return raw.endsWith('px') ? n * 0.75 : n;
}
