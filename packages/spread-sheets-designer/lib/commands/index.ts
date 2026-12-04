import type { ICommand } from "../types.ts";
/* TASK 109: import these straight from style-actions: actions.ts now imports app-helpers
 * (it opens the chart gallery), app-helpers imports config, config imports this module —
 * going through actions.ts puts a re-export in the middle of that cycle and the bindings
 * are not initialized yet when the specs below evaluate. */
import { fontFamilies, fontSizes } from "./style-actions.ts";
import {
  moreFunctionCategories,
  ribbonFunctions,
} from "../function-library.ts";
import { pivotCommandSpecs } from "../pivot-ribbon.ts";
import {
  contextualCommandSpecs,
  shapeDesignCommandSpecs,
} from "../contextual-ribbon.ts";
import { createHomeSpecs } from "./registry/home-specs.ts";
import { createTabSpecs } from "./registry/tab-specs.ts";
import { addChartSpecs } from "./registry/chart-gallery.ts";
import { addGalleryGroups } from "./registry/gallery-groups.ts";
import { addSparklineSpecs } from "./registry/sparkline-gallery.ts";

// Supply the live dependencies at the original registry initialization point.
const specs = createHomeSpecs(fontFamilies, fontSizes);

export function createCommandMap(): Record<string, ICommand> {
  const map: Record<string, ICommand> = {};
  for (const [commandName, spec] of Object.entries(specs)) {
    const { ...rest } = spec;
    map[commandName] = { commandName, ...rest } as ICommand;
  }
  // The default command map is public API; users can add or replace entries.
  return map;
}

export { OFFICIAL_GETSTATE_COMMANDS, OFFICIAL_STATE_NO_VALUE } from "./registry/state-commands.ts";
export { OFFICIAL_EMPTY_RECORD_COMMANDS, OFFICIAL_NO_EXECUTE_COMMANDS } from "./registry/execute-commands.ts";

export { specs as builtinCommandSpecs };

/* Remaining tabs ----------------------------------------------------------- */
const tabSpecs = createTabSpecs(ribbonFunctions, moreFunctionCategories);
addChartSpecs(tabSpecs);
addGalleryGroups(tabSpecs);
addSparklineSpecs(tabSpecs);
// TASK 135: insertShapeRectangle/../insertFormControlList were our invention — the official
// has no such command names; the galleries drive the shape/form-control draw tools directly.
for (const [commandName, spec] of Object.entries(tabSpecs))
  specs[commandName] = spec;
// PivotTable UI commands (TASK 47): insert button, contextual Analyze/Design tabs.
for (const [commandName, spec] of Object.entries(pivotCommandSpecs))
  specs[commandName] = spec;
// TASK 74: Table Design / Chart Design / Sparkline commands and the re-grouped
// Shape Format tab's command ids (insertShapeList, shapeCommandGroup, ...).
for (const [commandName, spec] of Object.entries(contextualCommandSpecs))
  specs[commandName] = spec;
for (const [commandName, spec] of Object.entries(shapeDesignCommandSpecs))
  specs[commandName] = spec;
