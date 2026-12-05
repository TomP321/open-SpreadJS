import type { Slicer } from './slicer.ts';
import { views } from './slicer-view-state.ts';
import type { SliceUi } from './slicer-view-state.ts';
import { paintSlicer } from './paint.ts';

export function repaint(slicer: Slicer): void {
  const ui = views.get(slicer);
  const view = slicer._sheet?._view();
  if (!ui || !view) return;
  paintSlicerCanvas(
    slicer,
    ui,
    view.zoom,
    (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1,
  );
}

export function paintSlicerCanvas(
  slicer: Slicer,
  ui: SliceUi,
  zoom: number,
  dpr: number,
): void {
  const items = slicer.getVisibleItems();
  const signature = JSON.stringify([
    slicer.width(),
    slicer.height(),
    zoom,
    Number(slicer.itemHeight()),
    Number(slicer.columnCount()),
    slicer.showHeader(),
    slicer.captionName(),
    slicer.getStyleName(),
    slicer.viewState.hoverItem,
    slicer.viewState.hoverIcon,
    slicer.viewState.first,
    slicer.multiSelect(),
    slicer.visuallyNoDataItems(),
    slicer.isSelected(),
    items.map(
      (item) => `${item.text}${item.selected ? 1 : 0}${item.noData ? 1 : 0}`,
    ),
  ]);
  if (signature === slicer.viewState.signature) return;
  slicer.viewState.signature = signature;
  paintSlicerInto(slicer, ui.ctx, zoom, dpr, 1);
}

/** Shared entry so toImageSrc() and the live layer draw with one code path.
 *  `pad` adds CSS pixels of margin (the live canvas uses 1 so the trial's
 *  outer border drawn outside the slicer rect is not clipped). */
export function paintSlicerInto(
  slicer: Slicer,
  ctx: CanvasRenderingContext2D,
  zoom: number,
  dpr = 1,
  pad = 0,
): void {
  const width = Math.max(1, Number(slicer.width()));
  const height = Math.max(1, Number(slicer.height()));
  ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr, pad * dpr, pad * dpr);
  ctx.clearRect(
    -pad / zoom,
    -pad / zoom,
    width + (2 * pad) / zoom,
    height + (2 * pad) / zoom,
  );
  paintSlicer(ctx, slicer.resolvedStyle(), {
    items: slicer.getVisibleItems(),
    hoverItem: slicer.viewState.hoverItem,
    hoverIcon: slicer.viewState.hoverIcon,
    first: slicer.viewState.first,
    filtered: isFiltered(slicer),
    multiSelect: !!slicer.multiSelect(),
    visualNoData: slicer.visuallyNoDataItems() !== false,
    selected: !!slicer.isSelected(),
    zoom,
    width,
    height,
    itemHeight: Number(slicer.itemHeight()),
    columnCount: Number(slicer.columnCount()),
    showHeader: slicer.showHeader() !== false,
    caption: String(slicer.captionName() ?? ''),
  });
}

export function isFiltered(slicer: Slicer): boolean {
  const items = slicer.getVisibleItems();
  return items.length > 0 && items.some((item) => !item.selected);
}
