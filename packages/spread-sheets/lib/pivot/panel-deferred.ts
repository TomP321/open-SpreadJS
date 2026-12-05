import type { PanelState } from './panel-state.ts';

export const panelDeferred = {
  /** Run a field-area change, honouring the Defer Layout Update switch.
   *  While deferred, every change adds one suspend hold; the Update button
   *  (or switching defer off) releases them all and the pivot repaints once. */
  change(run: () => void): void {
    if (this.deferred) {
      this.pivot?.suspendLayout();
      this.holds++;
      this.dirty = true;
    }
    run();
    this.render();
  },

  releaseHolds(): void {
    for (let i = 0; i < this.holds; i++) this.pivot?.resumeLayout();
    this.holds = 0;
    this.dirty = false;
  },
} satisfies ThisType<PanelState>;
