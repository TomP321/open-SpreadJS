import type { GC } from '@mescius/spread-sheets';
import { activeSheet } from '../commands/base.ts';
import { chartsOf, internals } from '../core-internals.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { repaint } from './shared.ts';

/** Charts whose selection flag is set (the trial's `CanFormatChart`). */
export function selectedCharts(d: Designer): Array<GC.Spread.Sheets.Charts.Chart> {
  return chartsOf(activeSheet(d)).all().filter((chart) => chart.isSelected?.() === true);
}

export function hasSelectedChart(d: Designer): boolean { return selectedCharts(d).length > 0; }
/**
 * True while a floating object (chart, shape, picture or other floating object)
 * carries the selection. The trial moves the "current selection" from the cell to
 * the object when one is selected, which is why its Table Design / Sparkline tabs
 * close while Shape Format / Chart Design are open (measured in
 * `.probe/t74/measure9-official.json`: `mix-on-chart`, `mix-on-shape`).
 */
export function hasSelectedObject(d: Designer): boolean {
  const sheet = activeSheet(d);
  if (hasSelectedChart(d)) return true;
  if (d.hasSelectedShapes()) return true;
  const pictures = (sheet as { pictures?: { all(): Array<{ isSelected?(): unknown }> } }).pictures?.all?.() ?? [];
  if (pictures.some((item) => item.isSelected?.() === true)) return true;
  const floating = (sheet as { floatingObjects?: { all(): Array<{ isSelected?(): unknown }> } }).floatingObjects?.all?.() ?? [];
  return floating.some((item) => item.isSelected?.() === true);
}
export function eachSelectedChart(d: Designer, run: (chart: GC.Spread.Sheets.Charts.Chart) => void): void {
  for (const chart of selectedCharts(d)) {
    run(chart);
    internals(activeSheet(d))._view()?.schedule?.();
  }
  repaint(d);
}
