import { activeSheet } from '../commands/actions.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DesignerShape } from '../core-internals.ts';

/** Sheet-area pixel offsets of the row/column boundaries the grid snapping aligns to. */
function gridBoundaries(
  sheet: ReturnType<typeof activeSheet>,
  axis: 'row' | 'col',
  limit: number,
): number[] {
  const out: number[] = [0];
  const count = axis === 'row' ? sheet.getRowCount() : sheet.getColumnCount();
  let pixels = 0;
  for (let index = 0; index < count; index++) {
    pixels +=
      axis === 'row'
        ? Number(sheet.getRowHeight(index))
        : Number(sheet.getColumnWidth(index));
    out.push(pixels);
    if (pixels > limit) break;
  }
  return out;
}

function nearestBoundary(boundaries: number[], value: number): number {
  let best = boundaries[0] ?? 0;
  for (const boundary of boundaries)
    if (Math.abs(boundary - value) < Math.abs(best - value)) best = boundary;
  return best;
}

/** Shape Format ▸ Align ▸ Snap to Grid: snap the shape edges to the nearest cell line. */
export function snapSelectedToGrid(
  d: Designer,
  selected: DesignerShape[],
): void {
  const sheet = activeSheet(d);
  for (const shape of selected) {
    const x = Number(shape.x()),
      y = Number(shape.y());
    const w = Number(shape.width()),
      h = Number(shape.height());
    shape.x(nearestBoundary(gridBoundaries(sheet, 'col', x + w + 200), x));
    shape.y(nearestBoundary(gridBoundaries(sheet, 'row', y + h + 200), y));
  }
}

/** Shape Format ▸ Align ▸ Snap to Shape: snap onto the nearest edge of the other shapes. */
export function snapSelectedToShapes(selected: DesignerShape[]): void {
  if (selected.length < 2) return;
  const edges = selected.flatMap<{ axis: 'x' | 'y'; value: number }>(
    (shape) => [
      { axis: 'x', value: Number(shape.x()) },
      { axis: 'x', value: Number(shape.x()) + Number(shape.width()) },
      { axis: 'y', value: Number(shape.y()) },
      { axis: 'y', value: Number(shape.y()) + Number(shape.height()) },
    ],
  );
  for (const shape of selected) {
    const x = Number(shape.x()),
      y = Number(shape.y()),
      w = Number(shape.width()),
      h = Number(shape.height());
    const axes: ('x' | 'y')[] = ['x', 'y'];
    for (const axis of axes) {
      const own = axis === 'x' ? [x, x + w] : [y, y + h];
      const size = axis === 'x' ? w : h;
      const candidates = edges.filter(
        (edge) =>
          edge.axis === axis && own.every((value) => value !== edge.value),
      );
      if (!candidates.length) continue;
      const targets = own.map((value) =>
        nearestBoundary(
          candidates.map((candidate) => candidate.value),
          value,
        ),
      );
      const moved =
        targets.reduce((sum, value) => sum + value, 0) / targets.length;
      if (axis === 'x') shape.x(Math.round(moved));
      else shape.y(Math.round(moved));
      void size;
    }
  }
}
