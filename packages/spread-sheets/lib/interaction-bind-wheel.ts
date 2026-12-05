import type { WorkbookRenderer } from './rendering.ts';
import { makeWheelHandler } from './interaction-make-wheel-handler.ts';
export function bindWheel(
  view: WorkbookRenderer,
  root: HTMLDivElement,
  signal: AbortSignal,
): void {
  /* TASK 119 (`.probe/t119/wheelburst.mjs`): the trial does not cancel the default action of a
   * plain wheel event, so Chrome keeps the wheel pipeline NON-blocking and hands it every notch.
   * Our old always-blocking (`{ passive: false }` + `preventDefault()`) listener made Chrome drop
   * the notches the main thread had not acknowledged yet: a burst of 300 trusted wheel notches
   * moved the trial's sheet 900 rows (exactly 3 per notch, whatever `deltaY` — curve in
   * `.probe/t119/wheelcurve.log`) and ours only 495, and the 10,000-row wheel run of the bench
   * took 116 s against the trial's 38 s. So plain scrolling now runs in a passive listener, like
   * the trial. Only Ctrl+wheel needs `preventDefault()` (to stop the browser's own page zoom),
   * and that blocking listener is attached only while a Ctrl+wheel gesture is in play — the
   * first Ctrl+wheel notch (or a held Control key) attaches it, a plain notch or `Control` keyup
   * (or losing the window) drops it again; see `setWheelBlocking`. */
  /** The wheel semantics both listeners share; neither cancels the event itself — `wheelZoom`
   *  cancels it before delegating here. */
  const wheelHandle = makeWheelHandler(view);
  const wheelScroll = (event: WheelEvent): void => {
    if (event.ctrlKey) {
      // The blocking listener owns Ctrl+wheel once it is attached; the first Ctrl+wheel of a
      // gesture runs here (a passive listener cannot cancel the browser's page zoom for it).
      if (wheelBlocking) return;
      setWheelBlocking(true);
    } else if (wheelBlocking) {
      setWheelBlocking(false); // a plain notch proves the Control key is up: back to the fast path
    }
    wheelHandle(event);
  };
  root.addEventListener('wheel', wheelScroll, { passive: true, signal });
  /** TASK 119: attached only while Ctrl+wheel is in play (see above): a blocking listener
   *  anywhere on the event's target chain makes Chrome route EVERY wheel event through the main
   *  thread and drop the notches it has not acknowledged yet. */
  const wheelZoom = (event: WheelEvent): void => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    wheelHandle(event);
  };
  let wheelBlocking = false;
  function setWheelBlocking(on: boolean): void {
    if (on === wheelBlocking) return;
    wheelBlocking = on;
    if (on)
      root.addEventListener('wheel', wheelZoom, { passive: false, signal });
    else root.removeEventListener('wheel', wheelZoom);
  }
  /* Key state is tracked on `document` in the capture phase: the wheel may be over our canvas
   * while the keystroke lands in the cell editor (or the sheet's keyboard sink), and Control can
   * also be pressed/released outside the sheet. */
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Control') setWheelBlocking(true);
    },
    { capture: true, signal },
  );
  document.addEventListener(
    'keyup',
    (event) => {
      if (event.key === 'Control') setWheelBlocking(false);
    },
    { capture: true, signal },
  );
  window.addEventListener('blur', () => setWheelBlocking(false), { signal });
}
