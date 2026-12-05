import type { Worksheet } from './worksheet.ts';
import { VIEW } from './command-context.ts';

/**
 * TASK 139 (battery `g2.resizeRow_cmd`/`g2.autoFitColumn_cmd`, official `u1.vb` = no residue):
 * resize/autoFit undo must restore the *stored* size (an index without an explicit record is
 * cleared back to the default), never materialise the default value.
 */
export function saveAxisSizes(
  sheet: Worksheet,
  indices: number[],
  axis: 'row' | 'col',
): [number, number | undefined][] {
  const layout =
    axis === 'row' ? sheet._rowLayout(VIEW) : sheet._columnLayout(VIEW);
  return indices.map((i) => [i, layout.getStoredSize(i)]);
}

export function restoreAxisSizes(
  sheet: Worksheet,
  saved: [number, number | undefined][],
  axis: 'row' | 'col',
): void {
  const layout =
    axis === 'row' ? sheet._rowLayout(VIEW) : sheet._columnLayout(VIEW);
  for (const [index, size] of saved) {
    if (size === undefined) layout.clearSize(index);
    else layout.setSize(index, size);
  }
  sheet.invalidateLayout();
}
