import type { Slicer } from './slicer.ts';
import type { WorkbookRenderer } from '../../rendering.ts';
import { viewRoot } from './slicer-view-root.ts';
import { paintSlicerCanvas } from './slicer-view-paint.ts';

/**
 * Trial parity: with dynamicMove/dynamicSize the slicer re-derives its geometry
 * from the row/column anchors, so hiding a row inside the span shrinks the
 * slicer (default 186x258 → 238 when one 20px row in the span is filtered out).
 */
function syncDynamicAnchors(slicer: Slicer): void {
  const sheet = slicer._sheet;
  const rows = sheet?._rowLayout(),
    cols = sheet?._columnLayout();
  if (!rows || !cols) return;
  const a = slicer._anchors();
  const props = slicer.propsValue();
  const left = slicer.dynamicMove()
    ? cols.prefixSum(a.col) + a.dx
    : Number(slicer.x());
  const top = slicer.dynamicMove()
    ? rows.prefixSum(a.row) + a.dy
    : Number(slicer.y());
  const width = slicer.dynamicSize()
    ? cols.prefixSum(a.endCol) + a.endDx - left
    : Number(slicer.width());
  const height = slicer.dynamicSize()
    ? rows.prefixSum(a.endRow) + a.endDy - top
    : Number(slicer.height());
  props.x = left;
  props.y = top;
  props.width = width;
  props.height = height;
}

export function renderSlicerView(slicer: Slicer, view: WorkbookRenderer): void {
  syncDynamicAnchors(slicer);
  const layer = slicerLayer(view);
  const ui = viewRoot(slicer, layer);
  if (ui.root.parentElement !== layer) layer.append(ui.root);
  const zoom = view.zoom;
  const width = Math.max(1, Math.round(Number(slicer.width()) * zoom));
  const height = Math.max(1, Math.round(Number(slicer.height()) * zoom));
  const left = view.headerWidth + (Number(slicer.x()) - view.scrollX) * zoom;
  const top = view.headerHeight + (Number(slicer.y()) - view.scrollY) * zoom;
  Object.assign(ui.root.style, {
    display: slicer.isVisible() === false ? 'none' : '',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    zIndex: '900',
  });
  ui.root.classList.toggle('selected', !!slicer.isSelected());
  ui.root.classList.toggle(
    'resizable',
    !!slicer.allowResize() && !slicer.disableResizingAndMoving(),
  );
  const dpr =
    (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1;
  const pixelWidth = Math.max(1, Math.round(width * dpr)) + Math.round(2 * dpr);
  const pixelHeight =
    Math.max(1, Math.round(height * dpr)) + Math.round(2 * dpr);
  if (ui.canvas.width !== pixelWidth || ui.canvas.height !== pixelHeight) {
    ui.canvas.width = pixelWidth;
    ui.canvas.height = pixelHeight;
    slicer.viewState.signature = '';
  }
  paintSlicerCanvas(slicer, ui, zoom, dpr);
}

function slicerLayer(view: WorkbookRenderer): HTMLElement {
  // The renderer owns this lazily attached DOM layer at runtime.
  const holder = view as unknown as { __slicerLayer?: HTMLElement };
  let layer = holder.__slicerLayer;
  if (layer && layer.isConnected) return layer;
  layer = document.createElement('div');
  layer.className = 'sheetsmith-slicer-layer';
  view.root.append(layer);
  holder.__slicerLayer = layer;
  return layer;
}
