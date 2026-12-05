import { shapeDesignCommandSpecs } from './shape-specs.ts';
import { contextualCommandSpecs } from './specs.ts';

/** Every command id the contextual tabs contribute to the command map. */
export const contextualCommandNames: Set<string> = new Set([
  ...Object.keys(contextualCommandSpecs),
  ...Object.keys(shapeDesignCommandSpecs),
]);

/** Commands whose galleries are drawn by `ribbon/menus.tsx` (TASK 74). */
export const chartGalleryCommands = new Set([
  'quickLayout',
  'quickLayoutListContent',
  'changeColors',
  'chartStyle',
]);

/**
 * Tabs the trial shows but never activates (`.probe/t74/measure9-official.json`,
 * `spark-cell`: the rail carries "Sparkline" while `activeRibbonTab()` stays
 * `home`). Every other contextual tab takes the focus when it appears.
 *
 * TASK 77 (probes t77-follow/t77-manualclose on the live trial): the pivot tabs behave the
 * same way for SELECTION re-entry — creating a pivot activates `PivotTable Analyze`, but
 * clicking back into a pivot cell later shows the tabs while the active tab stays `Home`.
 * Creation activates explicitly in `createPivot` (`d.activeTab = 'pivotTableAnalyze'`), so the
 * automatic fresh-tab activation skips these ids.
 */
export const contextualTabsWithoutActivation = new Set([
  'sparkLineDesign',
  'formulaSparkLineDesign',
  'pivotTableAnalyze',
  'pivotTableDesign',
]);
