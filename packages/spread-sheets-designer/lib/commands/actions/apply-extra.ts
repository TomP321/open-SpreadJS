import type { DesignerApi as Designer } from '../../designer-api.ts';
import { applyInsertAction } from '../insert.ts';
import { activeSheet } from '../base.ts';
import { PAGE_LAYOUT_SEEDED, seedPageLayout } from '../page-layout-actions.ts';
import { applyMenuParentCommands } from './menu-parents.ts';
import { applyPrintSetupCommands } from './print-setup.ts';
import { applyPageBreakBackgroundCommands } from './page-breaks-background.ts';
import { applyCalculationBindingCommands } from './calculation-binding.ts';
import { applyOutlineCommands } from './outline.ts';
import { applyDataToolCommands } from './data-tools.ts';
import { applyViewDimensionCommands } from './view-dimensions.ts';
import { applyChartLauncherCommand } from './chart-launcher.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

const extraActions: ExtraAction[] = [
  applyMenuParentCommands,
  applyPrintSetupCommands,
  applyPageBreakBackgroundCommands,
  applyCalculationBindingCommands,
  applyOutlineCommands,
  applyDataToolCommands,
  applyViewDimensionCommands,
  applyChartLauncherCommand,
];

export function applyExtra(
  d: Designer,
  name: string,
  args: Record<string, unknown>,
): boolean | void {
  // Dialog-backed and file commands are handled in designer.ts; here we cover
  // simple sheet commands and leave the rest to the UI layer.
  const sheet = activeSheet(d);
  if (PAGE_LAYOUT_SEEDED.has(name)) seedPageLayout(d, sheet);
  for (const apply of extraActions) {
    const result = apply(d, name, args, sheet);
    if (result !== unhandledAction) return result;
  }
  if (applyInsertAction(d, name, args)) return;
  throw new Error(`NotImplemented: Designer command ${name}`);
}
