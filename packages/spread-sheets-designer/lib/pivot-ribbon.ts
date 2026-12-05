/**
 * Ribbon definitions for the PivotTable UI (TASK 47 item 3): the Insert >
 * PivotTable command plus the contextual "PivotTable Analyze" and "Design"
 * tabs with the trial's groups, captions, order and icon classes. Consumed by
 * `config.ts` (ribbon tree) and `commands/index.ts` (command map).
 *
 * The command ids, group labels and `iconClass`/`thumbnailClass` strings are
 * read from the reference product's public `DefaultConfig` / `getCommand()`
 * API (users customize the designer through these names); every icon is drawn
 * by our own code.
 */
export { pivotCommandSpecs } from './pivot-ribbon/specs.ts';
export { pivotContextualTabs } from './pivot-ribbon/tabs.ts';
