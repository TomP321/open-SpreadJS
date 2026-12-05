/**
 * TASK 107 — the Format Painter's arming rules, measured on the trial's Clipboard group.
 *
 * The button is a ribbon check box (`gc-designer-ribbon-check-box`, `aria-checked`):
 *  - one click ARMS it (checked) and copies the source cell's actual style;
 *  - a second click while armed switches it OFF (unchecked) — nothing is painted after that;
 *  - a real DOUBLE click (two clicks in quick succession, `detail: 2`) leaves it checked and
 *    locks the painter: the trial then painted three consecutive target cells and the button
 *    stayed checked the whole time;
 *  - a single-armed painter paints exactly ONE target and disarms itself afterwards.
 */
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Style } from '../core-internals.ts';

/** Two ribbon clicks closer than this count as the trial's double click (lock). */
const DOUBLE_CLICK_WINDOW_MS = 500;

interface PainterMode {
  /** When the painter was last armed (0 when it is not armed). */
  armedAt: number;
  /** True while the double-click lock keeps the painter armed after every paint. */
  repeat: boolean;
}

const modes = new WeakMap<object, PainterMode>();

export function armFormatPainter(
  designer: Designer,
  sourceStyle: () => Style | null | undefined,
): void {
  const now = Date.now();
  const mode = modes.get(designer) ?? { armedAt: 0, repeat: false };
  if (designer._formatPainterStyle) {
    if (now - mode.armedAt < DOUBLE_CLICK_WINDOW_MS) {
      // The second click of a double click: keep the style, enter the locked mode.
      mode.repeat = true;
      mode.armedAt = now;
      modes.set(designer, mode);
      return;
    }
    designer._formatPainterStyle = null;
    mode.armedAt = 0;
    mode.repeat = false;
    modes.set(designer, mode);
    return;
  }
  const style = sourceStyle();
  designer._formatPainterStyle = style ?? null;
  mode.armedAt = style ? now : 0;
  mode.repeat = false;
  modes.set(designer, mode);
}

/** True while the double-click lock is active (the painter stays armed after a paint). */
export function formatPainterRepeats(designer: Designer): boolean {
  const mode = modes.get(designer);
  return !!mode?.repeat && !!designer._formatPainterStyle;
}

/** Called when a paint consumed the armed style: the unlocked painter disarms itself. */
export function consumeFormatPainter(designer: Designer): void {
  if (formatPainterRepeats(designer)) return;
  const mode = modes.get(designer);
  if (mode) {
    mode.armedAt = 0;
    mode.repeat = false;
  }
  designer._formatPainterStyle = null;
}
