import { refreshPlotAreaSpPr } from './dlabels.ts';
import type { Chart } from './chart.ts';
import { chartState } from './chart-state.ts';

export function armChartLayoutStamp(receiver: Chart): void {
  const state = chartState(receiver);
  if (state._lnReady || state._lnTimer || typeof setTimeout !== 'function')
    return;
  /* TASK 144 (full-battery ground truth, both the TASK 135 runs and the 2026-11-30 rerun:
   * 0/33 chart keys): under the battery's load NO layout stamp (`plotArea.spPr.ln`,
   * `plotSurface.spPr.ln`, DataChart `series.dataLabels.spPr`) is visible 300 ms after the
   * gallery insert — for every family, DataCharts included. (An idle-page subset run lets the
   * trial stamp at ~250 ms; that is a load artefact, not the gate's contract. The earlier
   * per-family 0 ms/2 s split was measured against such an idle probe.) */
  state._lnTimer = setTimeout(() => {
    state._lnTimer = undefined;
    state._lnReady = true;
    refreshPlotAreaSpPr(state._space);
    state._sheet?._view()?.schedule();
  }, 2000);
  // Node timers support unref; browser timers are numbers with no such method.
  (state._lnTimer as { unref?: () => void }).unref?.();
}
