import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionTouchPressMethods = {
  /**
   * Long-press on a touch pointer opens the workbook touch toolstrip
   * (`Events.TouchToolStripOpening` first; `handled: true` prevents the popup).
   * Threshold measured against the trial with real CDP touch events (probe
   * segment `touchreal`: no event at a 500 ms hold, event at a 900 ms hold).
   * TASK 131 note: today's trial does not fire this from ANY Chromium touch pipeline we
   * could drive (plain sheet and Designer, desktop/mobile UA, isMobile, jitter, force,
   * double-tap-hold — `.probe/t131/dbg8..15`); the trigger follows the TASK 44 evidence and
   * the documented behaviour. On release the trial never changes the selection after a long
   * press, so `touchPressFired` suppresses our tap selection then.
   */
  startTouchPress(x: number, y: number): void {
    this.cancelTouchPress();
    this.touchPressFired = false;
    const timer = setTimeout(() => {
      this.touchPress = undefined;
      const strip = this.view.workbook.touchToolStrip;
      if (!strip) return;
      this.touchPressFired = true;
      strip._paintOnTouch();
      const args = { x, y, handled: false };
      this.view.workbook._emit(Events.TouchToolStripOpening, args);
      if (!args.handled) strip.open(x, y);
    }, 700);
    this.touchPress = { x, y, timer };
  },
  cancelTouchPress(): void {
    if (!this.touchPress) return;
    clearTimeout(this.touchPress.timer);
    this.touchPress = undefined;
  },
} satisfies ThisType<InteractionState>;
