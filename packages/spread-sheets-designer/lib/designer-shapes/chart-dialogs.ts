import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { chartsOf, chartInternals } from '../core-internals.ts';
import { showChangeChartTypeDialog } from './chart-type.ts';
import { showSelectDataDialog } from './chart-data.ts';
import { showMoveChartDialog } from './chart-move-dialog.ts';
import type { GC } from '@mescius/spread-sheets';

/**
 * TASK 68: the official commandMap names `changeChartTypeDialog`, `selectData`
 * and `moveChartDialog` are reachable through `executeCommand`. They act on the
 * selected chart (like the trial's Chart Tools); without one, Change Chart Type
 * and Select Data do nothing while Move Chart still shows its dialog.
 */
export function showChartCommandDialog(
  d: Designer,
  kind: 'changeChartType' | 'selectData' | 'moveChart',
): void {
  const sheet = activeSheet(d);
  const selected =
    chartsOf(sheet)
      .all()
      .find((chart) => chart.isSelected?.()) ?? null;
  const chart =
    selected ??
    (kind === 'moveChart' ? null : (chartsOf(sheet).all()[0] ?? null));
  if (kind === 'changeChartType') {
    if (chart) showChangeChartTypeDialog(d, chart);
    return;
  }
  if (kind === 'selectData') {
    if (chart) showSelectDataDialog(d, chart);
    return;
  }
  showMoveChartDialog(d, chart);
}
/** Chart Design ▸ Accessibility ▸ Alt Text: the trial's description dialog. */
export function showChartAltTextDialog(d: Designer): void {
  const chart = selectedChartsOf(d)[0];
  if (!chart) return;
  // The chart's runtime alt-text accessor is not declared by the core contract.
  const altChart = chart as { alt(value?: string): unknown };
  const current = String(altChart.alt() ?? '');
  d.showDialog(
    'chartAltTextDialogTemplate',
    { alt: current },
    (submitted) => {
      altChart.alt(String(submitted.alt ?? ''));
      d.invalidate();
    },
    (error) => {
      void error;
    },
  );
}

/** Charts the Chart Design tab acts on (trial: the selected floating chart). */
function selectedChartsOf(d: Designer): Array<GC.Spread.Sheets.Charts.Chart> {
  return chartsOf(activeSheet(d))
    .all()
    .filter((chart) => chart.isSelected?.() === true);
}

export function showFormatChartAreaDialog(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart,
): void {
  const style = chartInternals(chart)?.chartAreaStyle?.() ?? {};
  d.showDialog(
    'formatChartAreaDialogTemplate',
    {
      fill: String(style.fill ?? '#ffffff'),
      stroke: String(style.stroke ?? '#d9d9d9'),
    },
    (data) => {
      if (chart) {
        chartInternals(chart)?.chartAreaStyle?.({
          fill: String(data.fill ?? '#ffffff'),
          stroke: String(data.stroke ?? '#d9d9d9'),
        });
        d.invalidate();
      }
    },
    () => undefined,
  );
}
