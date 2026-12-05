import type { WorkbookRenderer } from './rendering.ts';
import { makeFirefoxWheel } from './interaction-make-firefox-wheel.ts';
import { isFirefoxUserAgent, isGeckoRuntime } from './interaction-platform.ts';
import { Events } from './events.ts';
import { WHEEL_ITEMS } from './interaction-constants.ts';
export function makeWheelHandler(
  view: WorkbookRenderer,
): (event: WheelEvent) => void {
  const firefoxWheel = makeFirefoxWheel(view);
  const wheelHandle = (event: WheelEvent): void => {
    if (isFirefoxUserAgent()) {
      firefoxWheel(event);
      return;
    }
    /* Gecko engine, non-Firefox UA: the trial's Chrome pipeline throws on its Chrome-only APIs and
     * the event is lost — matching that means scrolling nothing here as well (TASK 125). */
    if (isGeckoRuntime()) return;
    if (event.ctrlKey && view.workbook.options.allowUserZoom) {
      /* TASK 90 round 4 (`.probe/t90/zoomwheel.mjs`): the trial steps zoom by a FIXED 0.15 per
       * Ctrl+wheel event - independent of the notch size (deltaY 30, 60, 120 and 300 all give
       * 1 -> 1.15 -> 1.3 -> 1.45 ...), clamped to its 0.1..4 range. */
      const s = view.sheet!,
        oldZoomFactor = s.zoom(),
        newZoomFactor = Math.max(
          0.1,
          Math.min(
            4,
            Math.round(
              (oldZoomFactor + (event.deltaY > 0 ? -0.15 : 0.15)) * 100,
            ) / 100,
          ),
        );
      const info = { sheet: s, oldZoomFactor, newZoomFactor, cancel: false };
      s._emit(Events.ViewZooming, info);
      if (!info.cancel) {
        s._setZoomFactor(newZoomFactor);
        s._emit(Events.ViewZoomed, info);
      }
      return;
    }
    /* TASK 90 C: the trial steps whole items per wheel event (3 rows, 3 columns), whatever the
     * delta magnitude or mode (measured `.probe/t90/wheel3-r1.json`, both with the default 20px
     * rows and with explicit 40px rows / 120px columns, at zoom 1, 1.5 and 4; TASK 119 re-ran
     * the curve to deltaY 20000 in `.probe/t119/wheelcurve.log` — still exactly 3). The pixel
     * formula below it replaces ignored the small deltas a touchpad sends: deltaY 1, 4 and 20
     * scrolled nothing at all, which is the reported "the mouse wheel / touchpad does not
     * scroll". Shift+wheel and deltaX move sideways, like the trial. */
    /* TASK 119: Chrome merges a high-rate wheel stream (fast mouse wheel, trackpad) into ONE
     * DOM event and exposes the merged notches through `getCoalescedEvents()`. The trial steps
     * per NOTCH, not per DOM event — `.probe/t119/wheelburst.mjs`: 200 notches of 100 px arrive
     * as ~110 DOM events (Chrome sums their deltas, so some read 200) and the trial moved 600
     * rows, 3 per notch, while a step per DOM event moves ~330. A lone event (`getCoalescedEvents()`
     * answers the event itself, or nothing as in jsdom and in CDP-synthesised input) keeps the
     * TASK 90 C step of exactly 3 rows. */
    const notches: WheelEvent[] = (() => {
      try {
        // `getCoalescedEvents` is missing from this project's DOM lib for WheelEvent.
        const reader: WheelEvent & { getCoalescedEvents?: () => WheelEvent[] } =
          event;
        const co =
          typeof reader.getCoalescedEvents === 'function'
            ? reader.getCoalescedEvents()
            : [];
        return co.length > 1 ? co : [event];
      } catch {
        return [event];
      }
    })();
    let rows = 0;
    let columns = 0;
    for (const notch of notches) {
      const step = notch.shiftKey ? Math.sign(notch.deltaY) : 0;
      if (notch.shiftKey) columns += step;
      else rows += Math.sign(notch.deltaY);
      if (step === 0) columns += Math.sign(notch.deltaX);
    }
    if (rows) view.scrollItems(true, rows * WHEEL_ITEMS);
    if (columns) view.scrollItems(false, columns * WHEEL_ITEMS);
  };
  return wheelHandle;
}
