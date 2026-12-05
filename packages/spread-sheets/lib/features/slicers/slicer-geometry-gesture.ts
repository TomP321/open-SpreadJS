import type { Slicer } from './slicer.ts';
import { clamp } from './types.ts';

export function selectOnly(slicer: Slicer): void {
  const sheet = slicer._sheet;
  if (!sheet) return;
  for (const other of sheet.slicers.all())
    if (other !== slicer) other.isSelected(false);
  for (const item of [
    ...sheet.floatingObjects.all(),
    ...sheet.pictures.all(),
    ...sheet.shapes.all(),
    ...sheet.charts.all(),
  ])
    item.isSelected(false);
  slicer.isSelected(true);
}

export function startGeometryDrag(
  slicer: Slicer,
  event: PointerEvent,
  direction: string,
): void {
  const zoom = slicer._sheet?._view()?.zoom ?? 1;
  const start = {
    x: event.clientX,
    y: event.clientY,
    left: Number(slicer.x()),
    top: Number(slicer.y()),
    width: Number(slicer.width()),
    height: Number(slicer.height()),
  };
  const move = (e: PointerEvent): void => {
    const dx = (e.clientX - start.x) / zoom;
    const dy = (e.clientY - start.y) / zoom;
    if (direction === 'move') {
      slicer.x(Math.max(0, start.left + dx), false);
      slicer.y(Math.max(0, start.top + dy), false);
    } else {
      if (direction.includes('e'))
        slicer.width(Math.max(20, start.width + dx), false);
      if (direction.includes('s'))
        slicer.height(Math.max(20, start.height + dy), false);
      if (direction.includes('w')) {
        slicer.x(
          clamp(start.left + dx, 0, start.left + start.width - 20),
          false,
        );
        slicer.width(Math.max(20, start.width - dx), false);
      }
      if (direction.includes('n')) {
        slicer.y(
          clamp(start.top + dy, 0, start.top + start.height - 20),
          false,
        );
        slicer.height(Math.max(20, start.height - dy), false);
      }
    }
  };
  const up = (): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    // The trial emits the changed properties once per gesture (on release).
    if (Number(slicer.x()) !== start.left || Number(slicer.y()) !== start.top) {
      slicer.x(Number(slicer.x()));
      slicer.y(Number(slicer.y()));
    }
    if (Number(slicer.width()) !== start.width)
      slicer.width(Number(slicer.width()));
    if (Number(slicer.height()) !== start.height)
      slicer.height(Number(slicer.height()));
    slicer._sheet?._view()?.schedule();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}
