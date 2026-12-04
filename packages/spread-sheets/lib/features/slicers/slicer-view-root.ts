import type { Slicer } from './slicer.ts';
import { views } from './slicer-view-state.ts';
import type { SliceUi } from './slicer-view-state.ts';
import { attachPointerHandlers } from './slicer-pointer.ts';

export function viewRoot(slicer: Slicer, layer: HTMLElement): SliceUi {
  let ui = views.get(slicer);
  if (ui) return ui;
  const root = document.createElement('div');
  root.className = 'opensheets-floating-object opensheets-slicer';
  root.tabIndex = 0;
  const canvas = document.createElement('canvas');
  // The trial's outer border draws 1px outside the slicer rect; the CSS gives
  // the canvas a 1px padding (see .opensheets-slicer > canvas) so the border
  // drawn at (-0.5,-0.5,w,h) is never clipped.
  root.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Slicer canvas is unavailable');
  for (const direction of ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']) {
    const handle = document.createElement('div');
    handle.className = `opensheets-floating-handle handle-${direction}`;
    handle.dataset.direction = direction;
    root.append(handle);
  }
  attachPointerHandlers(slicer, root);
  ui = { root, canvas, ctx };
  views.set(slicer, ui);
  layer.append(root);
  return ui;
}
