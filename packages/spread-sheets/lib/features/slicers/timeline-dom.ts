import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import type { WorkbookRenderer } from '../../rendering.ts';
import { attach } from './timeline-pointer.ts';
import { currentBuckets } from './timeline-layout.ts';
import { paintTimeline } from './timeline-paint.ts';

/* ------------------------------------------------------------------ DOM view */
export interface TimelineView {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  signature: string;
}

const views = new WeakMap<PivotTableTimelineSlicer, TimelineView>();

export function renderTimelineView(
  slicer: PivotTableTimelineSlicer,
  view: WorkbookRenderer,
  existing: TimelineView | undefined,
): TimelineView {
  const layer = timelineLayer(view);
  let ui = views.get(slicer) ?? existing;
  if (!ui) {
    const root = document.createElement('div');
    root.className = 'sheetsmith-floating-object sheetsmith-slicer';
    root.tabIndex = 0;
    const canvas = document.createElement('canvas');
    root.append(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Timeline canvas is unavailable');
    for (const direction of ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']) {
      const handle = document.createElement('div');
      handle.className = `sheetsmith-floating-handle handle-${direction}`;
      handle.dataset.direction = direction;
      root.append(handle);
    }
    attach(slicer, root);
    ui = { root, canvas, ctx, signature: '' };
    views.set(slicer, ui);
    layer.append(root);
  }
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
  const dpr =
    (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1;
  const pixelWidth = Math.max(1, Math.round(width * dpr)) + Math.round(2 * dpr);
  const pixelHeight =
    Math.max(1, Math.round(height * dpr)) + Math.round(2 * dpr);
  if (ui.canvas.width !== pixelWidth || ui.canvas.height !== pixelHeight)
    ui.canvas.width = pixelWidth;
  if (ui.canvas.height !== pixelHeight) ui.canvas.height = pixelHeight;
  const buckets = currentBuckets(slicer);
  const signature = JSON.stringify([
    width,
    height,
    zoom,
    slicer.level(),
    slicer.scrollTime,
    slicer.selectedFrom,
    slicer.selectedTo,
    slicer.customProps.style,
    slicer.showHeader(),
    slicer.customProps.showTimeLevel,
    slicer.customProps.showSelectionLabel,
    slicer.captionName(),
    !!slicer.isSelected(),
    buckets.length,
    buckets[0]?.start,
    buckets[buckets.length - 1]?.end,
  ]);
  if (signature === ui.signature) return ui;
  ui.signature = signature;
  ui.ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr, dpr, dpr);
  ui.ctx.clearRect(
    -1 / zoom,
    -1 / zoom,
    Number(slicer.width()) + 2 / zoom,
    Number(slicer.height()) + 2 / zoom,
  );
  paintTimeline(ui.ctx, slicer.resolvedStyle(), slicer, {
    zoom,
    width: Number(slicer.width()),
    height: Number(slicer.height()),
    selected: !!slicer.isSelected(),
  });
  return ui;
}

function timelineLayer(view: WorkbookRenderer): HTMLElement {
  // The renderer owns this lazily attached DOM layer at runtime.
  const holder = view as unknown as { __timelineLayer?: HTMLElement };
  let layer = holder.__timelineLayer;
  if (layer && layer.isConnected) return layer;
  layer = document.createElement('div');
  layer.className = 'sheetsmith-slicer-layer';
  view.root.append(layer);
  holder.__timelineLayer = layer;
  return layer;
}

export function repaint(slicer: PivotTableTimelineSlicer): void {
  const ui = views.get(slicer);
  if (!ui) return;
  ui.signature = '';
  const view = slicer._sheet?._view();
  if (view) renderTimelineView(slicer, view, ui);
}
