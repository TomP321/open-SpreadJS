import type { DesignerApi as Designer } from '../designer-api.ts';
import type { IRibbonPanel } from '../types.ts';
import { resolveRibbon } from '../config.ts';
import {
  hasActiveFormulaSparkline,
  hasActiveSparkline,
  hasActiveTable,
  hasSelectedChart,
  hasSelectedObject,
} from '../contextual-actions.ts';

/**
 * Which trigger keeps each contextual tab visible (TASK 74): the trial shows a
 * contextual tab while its object is part of the current selection — a selected
 * shape (Shape Format), the active cell inside a pivot (PivotTable Analyze/Design),
 * inside a table (Table Design), a selected chart (Chart Design) or a cell
 * holding a sparkline (Sparkline). Custom configs may add tabs with their own
 * trigger; an unknown trigger stays visible like the pre-TASK 74 host did.
 *
 * Two rules measured on the trial (`.probe/t74/measure9-official.json`):
 * - a selected floating object takes the "current selection" away from the cell,
 *   so the cell-driven tabs (Table Design, Sparkline) close while an object is
 *   selected (`mix-on-chart`/`mix-on-shape` show only the object tabs);
 * - the trial's charts are anchored shapes, so selecting a chart shows
 *   Shape Format next to Chart Design (`chart-selected` rail).
 */
/** The one trigger shared by BOTH pivot contextual tabs (see the note in `contextualTriggers`). */
const pivotTabTrigger = (d: Designer): boolean => d.hasActivePivot();

export const contextualTriggers: Record<string, (d: Designer) => boolean> = {
  /* Trial ids (TASK 74): tableDesign, shapeDesign, chartDesign, sparkLineDesign,
   * formulaSparkLineDesign. `shapeFormat` stays as the alias of the pre-TASK 74 id. */
  tableDesign: (d) => hasActiveTable(d) && !hasSelectedObject(d),
  shapeDesign: (d) => d.hasSelectedShapes() || hasSelectedChart(d),
  shapeFormat: (d) => d.hasSelectedShapes() || hasSelectedChart(d),
  chartDesign: (d) => hasSelectedChart(d),
  sparkLineDesign: (d) => hasActiveSparkline(d) && !hasSelectedObject(d),
  formulaSparkLineDesign: (d) =>
    hasActiveFormulaSparkline(d) && !hasSelectedObject(d),
  /* TASK 77: ONE function object for both pivot tabs. The ribbon's fresh-tab activation detects
   * "tabs sharing one trigger" by reference identity; two lambdas with the same body counted as
   * two triggers and the trial-vs-ours probe (t77-follow) showed our ribbon then activated the
   * LAST member (Design) after pivot creation, while the trial activates `PivotTable Analyze`. */
  pivotTableAnalyze: pivotTabTrigger,
  pivotTableDesign: pivotTabTrigger,
};

/** Register (or override) the visibility trigger of a contextual ribbon tab. */
export function setContextualTrigger(
  panelId: string,
  trigger: (d: Designer) => boolean,
): void {
  contextualTriggers[panelId] = trigger;
}

/** The trigger function registered for a panel (undefined when it has none). */
export function contextualTrigger(
  panel: IRibbonPanel,
): ((d: Designer) => boolean) | undefined {
  return contextualTriggers[panel.id];
}

export function contextualTabVisible(
  d: Designer,
  panel: IRibbonPanel,
): boolean {
  const trigger = contextualTrigger(panel);
  return trigger ? trigger(d) : true;
}

export function currentRibbon(d: Designer): {
  panels: IRibbonPanel[];
  ribbonHeight: number;
} {
  const ribbon = resolveRibbon(d.getConfig());
  // Contextual tabs (Shape Format, PivotTable Analyze/Design, ...) only exist while their trigger holds.
  const contextual = ribbon.contextualPanels.filter((panel) =>
    contextualTabVisible(d, panel),
  );
  return {
    panels: [...ribbon.panels, ...contextual],
    ribbonHeight: ribbon.ribbonHeight,
  };
}
