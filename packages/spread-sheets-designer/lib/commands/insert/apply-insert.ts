import type { DesignerApi as Designer } from '../../designer-api.ts';
import { commandData } from '../command-data.ts';
import { activeSheet } from './selection.ts';
import { CHART_PREVIEW_TYPE, COMBO_CHART_PLAN } from './chart-presets.ts';
import { insertChartPreview } from './chart-preview.ts';
import { insertComboChart } from './combo-chart.ts';
import { applyShapeCreate } from './shape-create.ts';
import { applySparklines } from './sparklines.ts';
import { applyBarcode } from './barcode.ts';
import { applyShapeEdit } from './shape-edit.ts';
import { applyPicture } from './picture.ts';
import { applyShapeStyle } from './shape-style.ts';

const insertActions = [
  applyShapeCreate,
  applySparklines,
  applyBarcode,
  applyShapeEdit,
  applyPicture,
  applyShapeStyle,
];

/** Handles Insert-tab commands that mutate the model through undoable actions. */
export function applyInsertAction(
  d: Designer,
  name: string,
  args: Record<string, unknown>,
): boolean {
  const sheet = activeSheet(d);
  const data = commandData(args);
  /* A known gallery name is always HANDLED here, even when the insert itself is skipped (the
   * trial's silent stock refusal): returning false would let `applyBuiltin` fall through to its
   * `NotImplemented` throw (TASK 75 r5). */
  if (CHART_PREVIEW_TYPE[name]) {
    insertChartPreview(d, name);
    return true;
  }
  if (COMBO_CHART_PLAN[name]) {
    insertComboChart(d, name);
    return true;
  }
  for (const apply of insertActions) {
    if (apply(d, name, args, sheet, data)) return true;
  }
  return false;
}
