import type { Worksheet } from './worksheet.ts';
import { FloatingObject, Picture } from './features/floating-objects.ts';
import type { Workbook } from './workbook.ts';

// --- shared command helpers -------------------------------------------------

export const floatingClipboard = new WeakMap<
  Workbook,
  Record<string, unknown>[]
>();

export function uniqueFloatingName(sheet: Worksheet, base: string): string {
  // TASK 139 (battery `g3.shape_dragCopy_named` + trial probe: copies of 'shape1' come back as
  // 'FloatingObject1', then 'FloatingObject2' — a sheet-wide sequence, independent of the source name).
  void base;
  let name = 'FloatingObject1';
  for (let n = 1; sheet.floatingObjects.get(name); n++)
    name = `FloatingObject${n}`;
  return name;
}

export function readdFloating(
  sheet: Worksheet,
  data: Record<string, unknown>,
): FloatingObject | undefined {
  const item =
    data.src !== undefined
      ? new Picture(
          String(data.name),
          String(data.src),
          Number(data.x),
          Number(data.y),
          Number(data.width),
          Number(data.height),
        )
      : new FloatingObject(
          String(data.name),
          Number(data.x),
          Number(data.y),
          Number(data.width),
          Number(data.height),
        );
  item.fromJSON(data);
  sheet.floatingObjects.add(item);
  return item;
}

/**
 * TASK 139 (batteries `g3.shape_resize_cmd`/`g3.shape_dragCopy_named` official `u1`
 * `selections.0 (missing)` + `selections.length 0`, `r1` selection-free): the trial's floating-object
 * commands wipe the cell selection on undo and LEAVE it wiped on redo. (Round 1 read "restore on
 * redo" from a cross-case-contaminated page, where the trial had already lost the selection.)
 */
export function floatingUndoSelection(sheet: Worksheet): void {
  sheet.clearSelection();
}
