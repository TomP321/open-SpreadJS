import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/actions.ts';
import { chartsOf } from '../core-internals.ts';

/** Chart Cut/Copy/z-order commands from the chart context menu. */
type ChartZList = {
  all(): unknown[];
  zIndex(name: string, index?: number): unknown;
};
function moveChartZ(
  charts: ChartZList,
  name: string,
  target: (index: number, length: number) => number,
): void {
  const index = Number(charts.zIndex(name));
  if (!(index >= 0)) return;
  charts.zIndex(name, target(index, charts.all().length));
}

export function executeChartCommand(d: Designer, name: string): void {
  const sheet = activeSheet(d);
  const charts = chartsOf(sheet);
  const selected = charts.all().filter((chart) => chart.isSelected());
  const names = selected.map((chart) => String(chart.name()));
  switch (name) {
    case 'cut':
      d._chartClipboard = {
        cut: true,
        items: selected.map((chart) =>
          JSON.parse(JSON.stringify(chart.toJSON())),
        ),
      };
      charts.remove(names[0] ?? '');
      break;
    case 'copy':
      d._chartClipboard = {
        cut: false,
        items: selected.map((chart) =>
          JSON.parse(JSON.stringify(chart.toJSON())),
        ),
      };
      break;
    /* The trial moves charts through the collection's stacking list; the public
     * chart API is `zIndex(name, index)` (0 = back), so the commands express the
     * four moves through it. (The shape collection has the verb methods itself.) */
    case 'bringForward':
      for (const n of names)
        moveChartZ(charts, n, (i, l) => Math.min(l - 1, i + 1));
      break;
    case 'sendBackward':
      for (const n of names) moveChartZ(charts, n, (i) => Math.max(0, i - 1));
      break;
    case 'bringToFront':
      for (const n of names) moveChartZ(charts, n, (_i, l) => l - 1);
      break;
    case 'sendToBack':
      for (const n of names) moveChartZ(charts, n, () => 0);
      break;
    default:
      break;
  }
  d.invalidate();
}
