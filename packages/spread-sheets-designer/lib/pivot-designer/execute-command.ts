import { executePivotLifecycle } from './lifecycle-commands.ts';
import { executePivotField } from './field-commands.ts';
import { executePivotLayout } from './layout-commands.ts';
import { executePivotStyle } from './style-commands.ts';
import { executePivotCalculation } from './calculation-commands.ts';
import { executePivotGrouping } from './grouping-commands.ts';
import { executePivotPanelItem } from './panel-commands.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';

/**
 * The command body for every pivot command (called from `executeDesignerSpecial`).
 * Dialogs open modally; model commands run directly through `withPivot` (the
 * pivot owns its cells, so the sheet-level undo bridge would fight it).
 */
export function executePivotCommand(
  d: Designer,
  name: string,
  value: unknown,
): boolean {
  let result = executePivotLifecycle(d, name, value);
  if (result !== undefined) return result;
  result = executePivotField(d, name);
  if (result !== undefined) return result;
  result = executePivotLayout(d, name);
  if (result !== undefined) return result;
  result = executePivotStyle(d, name, value);
  if (result !== undefined) return result;
  result = executePivotCalculation(d, name);
  if (result !== undefined) return result;
  result = executePivotGrouping(d, name, value);
  if (result !== undefined) return result;
  result = executePivotPanelItem(d, name);
  if (result !== undefined) return result;
  return false;
}
