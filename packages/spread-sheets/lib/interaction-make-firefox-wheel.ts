import type { WorkbookRenderer } from './rendering.ts';
import { Events } from './events.ts';
export function makeFirefoxWheel(
  view: WorkbookRenderer,
): (event: WheelEvent) => void {
  /* TASK 125 (Firefox on Windows, probes `.probe/t125-p4..6.log`, both sides in Firefox 159):
   * the trial picks its wheel PIPELINE from the UA string, not from the engine it runs in. In a
   * Gecko engine whose UA claims Chrome (our `?platform=win` harness) the trial's Chrome-only
   * pipeline never fires: nine trusted notches scroll 0 rows and Ctrl+wheel leaves the zoom at 1
   * (`.probe/t125-p3.log`, `t125-p4.log`). In Firefox with its real UA a different formula runs
   * (all trusted, zoom 1/1.5/0.5):
   *   - vertical rows = deltaY/10, horizontal columns = deltaX/10, Shift+wheel maps deltaY onto
   *     the columns (100 -> 10, 53 -> 5, -53 -> -5; zoom-independent);
   *   - sub-item deltas accumulate: dy3 six times steps one row between the 4th and 5th notch,
   *     dy4 twice steps at the 2nd — the trial keeps the running fraction (its animated scroll
   *     decides WHICH notch shows the step); we accumulate it and step whole items;
   *   - Ctrl+wheel does NOT scroll and steps the zoom by -deltaY*0.005 (1 -> 0.5 -> 0.25, dy120
   *     +0.6, dy300 +1.5), clamped to the trial's documented 0.25..5 range (0.25 observed).
   * The Chromium pipeline below is untouched: the TASK 90/112/119 gates measure the trial there. */
  let ffCarryRows = 0;
  let ffCarryCols = 0;
  const ffStep = (delta: number, onRows: boolean): number => {
    // `Math.round(... * 1e6)` first: float noise must not eat a whole notch when the carried
    // fraction makes the total an exact integer (0.29999999999999982 + -5.3 reads as -5.0000000001).
    const next =
      Math.round(((onRows ? ffCarryRows : ffCarryCols) + delta / 10) * 1e6) /
      1e6;
    /* Truncate toward zero and keep the fraction: the trial's settled distance for line-sized
     * deltas is the whole number of tenths (six dy3 notches -> 1 row, `.probe/t125-p5.log`;
     * WHICH notch the trial's animated scroll shows the step on varies with the frame timing). */
    const step = Math.trunc(next);
    if (onRows) ffCarryRows = next - step;
    else ffCarryCols = next - step;
    return step;
  };
  const firefoxWheel = (event: WheelEvent): void => {
    if (event.ctrlKey && view.workbook.options.allowUserZoom) {
      const s = view.sheet!;
      const oldZoomFactor = s.zoom();
      const newZoomFactor = Math.max(
        0.25,
        Math.min(
          4,
          Math.round((oldZoomFactor - event.deltaY * 0.005) * 100) / 100,
        ),
      );
      if (newZoomFactor === oldZoomFactor) return;
      const info = { sheet: s, oldZoomFactor, newZoomFactor, cancel: false };
      s._emit(Events.ViewZooming, info);
      if (!info.cancel) {
        s.zoom(newZoomFactor);
        s._emit(Events.ViewZoomed, info);
      }
      return;
    }
    const rows = event.shiftKey ? 0 : ffStep(event.deltaY, true);
    const columns = ffStep(event.shiftKey ? event.deltaY : event.deltaX, false);
    if (rows) view.scrollItems(true, rows);
    if (columns) view.scrollItems(false, columns);
  };
  return firefoxWheel;
}
