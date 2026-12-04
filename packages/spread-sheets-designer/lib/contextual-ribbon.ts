/**
 * Ribbon definitions for the selection-driven contextual tabs (TASK 74):
 * "Table Design", "Chart Design", "Sparkline" (cell sparklines) and
 * "Sparkline" (formula sparklines), plus the re-grouped "Shape Format" tab.
 *
 * The tab ids, group captions, group order, command nesting, command ids and
 * control types were read from the reference product's public contract —
 * `DefaultConfig.ribbon` (ids/nesting), `Designer.getCommand()` (command types,
 * icon class names) and the visible labels transcribed from the running trial
 * (`res.ribbon.<tab>.<key>`, `Designer.getResources()`); every icon here is our
 * own vector artwork authored in `icons.tsx`.
 *
 * Consumed by `config.ts` (ribbon tree), `commands/index.ts` (command map) and
 * `contextual-actions.ts` (behaviour, enablement, checked/value state).
 */
export { tableDesignGroups } from './contextual-ribbon/table-groups.ts';
export { chartDesignGroups } from './contextual-ribbon/chart-groups.ts';
export { CHART_ELEMENT_ROWS } from './contextual-ribbon/chart-elements.ts';
export { chartElementMenuRows } from './contextual-ribbon/chart-elements.ts';
export { chartElementDataLabelItems } from './contextual-ribbon/chart-elements.ts';
export type { ChartSeriesHost } from './contextual-ribbon/chart-elements.ts';
export { chartHasSecondaryAxis } from './contextual-ribbon/chart-elements.ts';
export { sparklineGroups } from './contextual-ribbon/sparkline-groups.ts';
export { formulaSparklineGroups } from './contextual-ribbon/sparkline-groups.ts';
export { contextualTabs } from './contextual-ribbon/tabs.ts';
export { contextualCommandSpecs } from './contextual-ribbon/specs.ts';
export { shapeDesignGroups } from './contextual-ribbon/shape-groups.ts';
export { shapeDesignCommandSpecs } from './contextual-ribbon/shape-specs.ts';
export { contextualCommandNames } from './contextual-ribbon/command-names.ts';
export { chartGalleryCommands } from './contextual-ribbon/command-names.ts';
export { contextualTabsWithoutActivation } from './contextual-ribbon/command-names.ts';
