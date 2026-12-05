import { activeSheet } from '../commands/base.ts';
import { contextualCommandNames } from '../contextual-ribbon.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { executeChartCommand } from './execute-chart.ts';
import { executeChartElementCommand } from './execute-elements.ts';
import { executeSparklineCommand } from './execute-sparkline.ts';
import { executeTableCommand } from './execute-table.ts';

export function isContextualCommand(name: string): boolean {
  return contextualCommandNames.has(name);
}

/** Runs one contextual-tab command; false when the name belongs elsewhere. */
export function executeContextualCommand(
  d: Designer,
  name: string,
  value?: unknown,
): boolean {
  if (!isContextualCommand(name)) return false;
  const sheet = activeSheet(d);

  /* Shape Format tab aliases (TASK 74): the trial's split-button ids run the same
   * shape operations our task-8 commands implement (see designer-shapes.ts). */
  if (
    /^(insertShapeList|shapeRightRotate90|shapeLeftRotate|shapeCommandGroup|shapeCommandAlign|shapeAlign(Left|Center|Right|Top|Middle|Bottom)|shapeHorizontalDistribute|shapeShapeVerticalDistribute|shapeSnapTo(Grid|Shape)|shapeSize(Height|Width)|bringShapeForwardGroup|sendShapeBackwardGroup)$/.test(
      name,
    )
  ) {
    d.executeShapeCommand(name, value);
    return true;
  }
  if (executeTableCommand(d, name, value, sheet)) return true;
  if (executeChartCommand(d, name, value)) return true;
  if (executeChartElementCommand(d, name)) return true;
  if (executeSparklineCommand(d, name, value, sheet)) return true;
  return true;
}
