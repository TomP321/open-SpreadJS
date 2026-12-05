import { type Worksheet } from '../worksheet.ts';
import { type WorkbookRenderer } from '../rendering.ts';
import { sparklineRange } from './sparklines.ts';
import { ModelShape } from './shape-model.ts';
import { type ModelShapeState } from './shape-model-state.ts';

export function modelShapePaintCameraChrome(
  receiver: ModelShape,
  view: WorkbookRenderer | undefined,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ModelShapeState;
  // The no-argument fluent getter returns the source rather than the receiver.
  const src = state.src() as string | null;
  if (src) {
    const image = ModelShape.imageCache.get(src);
    if (!image) {
      const loaded = new Image();
      loaded.src = src;
      loaded.onload = (): void => {
        state._sheet?._view()?.schedule();
      };
      ModelShape._rememberImage(src, loaded);
    }
    if (image?.complete && image.naturalWidth) ctx.drawImage(image, 0, 0, w, h);
    return;
  }
  const camera = state._cameraRange(view);
  if (!camera || !view) return;
  const source = view.canvas;
  if (!source || !source.width || !source.clientWidth) return;
  const sdpr = source.width / source.clientWidth;
  const { x0, y0, x1, y1 } = camera;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  const sx = Math.max(0, x0),
    sy = Math.max(0, y0);
  const ex = Math.min(x1, view.viewWidth + view.headerWidth),
    ey = Math.min(y1, view.viewHeight + view.headerHeight);
  if (ex > sx && ey > sy) {
    ctx.drawImage(
      source,
      sx * sdpr,
      sy * sdpr,
      (ex - sx) * sdpr,
      (ey - sy) * sdpr,
      sx - x0,
      sy - y0,
      ex - sx,
      ey - sy,
    );
  }
  // The camera keeps a thin frame around the live snapshot (trial: 0.75 px black).
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 0.75;
  ctx.strokeRect(0.375, 0.375, w - 0.75, h - 0.75);
}

export function modelShapeCameraRange(
  receiver: ModelShape,
  view?: WorkbookRenderer,
): { sheet: Worksheet; x0: number; y0: number; x1: number; y1: number } | null {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ModelShapeState;
  // The no-argument fluent getter returns the range rather than the receiver.
  const reference = state.cellRange() as string | null;
  const sheetView = view ?? state._sheet?._view();
  if (!reference || !sheetView) return null;
  let parsed: {
    range: { row: number; col: number; rowCount: number; colCount: number };
    sheetName: string | null;
  };
  try {
    parsed = sparklineRange(reference.replace(/^=/, ''));
  } catch {
    return null;
  }
  const sheet = parsed.sheetName
    ? state._sheet?.getParent()?.getSheetFromName(parsed.sheetName)
    : state._sheet;
  if (!sheet) return null;
  const rows = sheet._rowLayout(),
    cols = sheet._columnLayout();
  const area = parsed.range;
  const base =
    sheet === sheetView.sheet
      ? {
          scrollX: sheetView.scrollX,
          scrollY: sheetView.scrollY,
          zoom: sheetView.zoom,
        }
      : { scrollX: 0, scrollY: 0, zoom: 1 };
  const ox = sheet === sheetView.sheet ? sheetView.headerWidth : 0,
    oy = sheet === sheetView.sheet ? sheetView.headerHeight : 0;
  return {
    sheet,
    x0: ox + (cols.prefixSum(area.col) - base.scrollX) * base.zoom,
    y0: oy + (rows.prefixSum(area.row) - base.scrollY) * base.zoom,
    x1:
      ox +
      (cols.prefixSum(area.col + area.colCount) - base.scrollX) * base.zoom,
    y1:
      oy +
      (rows.prefixSum(area.row + area.rowCount) - base.scrollY) * base.zoom,
  };
}
