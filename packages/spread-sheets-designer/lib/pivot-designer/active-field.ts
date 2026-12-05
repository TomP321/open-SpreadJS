import type { DesignerApi as Designer } from '../designer-api.ts';
import { activePivot } from './active-pivot.ts';
import { activeSheet, topCell } from '../commands/base.ts';
import type { PivotFieldInfo } from './types.ts';

/* ---------------------------------------------------- the active field --- */

/**
 * The "Active Field" of the Analyze tab: the pivot field whose data sits under
 * the active cell (row label column -> that row field; value column -> that
 * value field). Empty string when the cell is not over a field column.
 */
export function pivotActiveFieldName(d: Designer): string {
  const pivot = activePivot(d);
  if (!pivot) return '';
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const fields = pivot.getFieldsByArea();
  if (!fields.length) return '';
  const areas = pivot.getRange();
  if (!areas.content || !areas.content.contains(row, col)) return '';
  const labels = fields.filter(
    (f) => f.pivotArea === 0 || f.pivotArea === 1 || f.pivotArea === 2,
  );
  const values = fields.filter((f) => f.pivotArea === 3);
  // Walk the label columns from the content's left edge; every row/column/
  // page field owns one leading column, the rest belong to the value fields.
  const labelCount = Math.max(
    1,
    labels.length
      ? labels.reduce((max, f) => Math.max(max, f.pivotIndex ?? 0), 0) + 1
      : 1,
  );
  const offset = col - areas.content.col;
  if (offset < labelCount && labels.length) {
    const orderedFields = ordered(labels);
    return (
      orderedFields[Math.min(offset, orderedFields.length - 1)]?.fieldName ?? ''
    );
  }
  const valueIndex = values.length > 1 ? offset - labelCount : 0;
  return (
    values[Math.max(0, Math.min(valueIndex, values.length - 1))]?.fieldName ??
    ordered(labels)[0]?.fieldName ??
    ''
  );
}

function ordered(fields: PivotFieldInfo[]): PivotFieldInfo[] {
  return [...fields].sort(
    (a, b) => a.pivotArea - b.pivotArea || a.pivotIndex - b.pivotIndex,
  );
}
