import type { InteractionState } from './interaction-state.ts';
export const interactionTouchInertiaMethods = {
  /** Kinetic (inertial) scroll after a touch fling; τ≈110ms exponential decay — a 440px fling
   *  in the probe harness run out ~4 rows on the trial (`.probe/t131/dbg6`), which this curve matches. */
  stopInertia(): void {
    if (this.inertia !== undefined) cancelAnimationFrame(this.inertia);
    this.inertia = undefined;
  },
  startInertia(v: { vx: number; vy: number } | undefined): void {
    if (!v || (Math.abs(v.vx) < 0.02 && Math.abs(v.vy) < 0.02)) return;
    let vx = v.vx,
      vy = v.vy,
      last = performance.now(),
      frames = 0;
    // Ignore the rAF timestamp: jsdom delivers it on a different clock than performance.now(),
    // so measure frame gaps with performance.now() alone.
    const step = (): void => {
      const now = performance.now();
      const dt = now - last;
      // A harness can hand us a bogus (zero/negative/huge) frame gap: skip the frame, never trust it.
      if (dt > 0 && dt < 500) {
        last = now;
        const frame = Math.min(64, dt);
        const decay = Math.exp(-frame / 110);
        vx *= decay;
        vy *= decay;
        this.view.scroll(
          (vy * frame) / this.view.zoom,
          (vx * frame) / this.view.zoom,
        );
      }
      if (++frames > 400 || (Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05)) {
        this.inertia = undefined;
        return;
      }
      this.inertia = requestAnimationFrame(step);
    };
    this.inertia = requestAnimationFrame(step);
  },
} satisfies ThisType<InteractionState>;
