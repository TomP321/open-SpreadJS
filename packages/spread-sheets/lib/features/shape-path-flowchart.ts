import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, roundedRect, ellipse } from './shape-path-primitives.ts';
import { hexagonHorizontal, roundedTriangle } from './shape-path-polygons.ts';
import {
  offlineStorage,
  documentPath,
  stadium,
} from './shape-path-document.ts';
import { cylinder } from './shape-path-solids.ts';

export function shapePathFlowchart(
  g: GeomCtx,
  prst: string,
  a: number,
): boolean {
  switch (prst) {
    case 'flowchartOfflineStorage':
      offlineStorage(g);
      return true;
    case 'flowchartProcess':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'flowchartAlternateProcess':
      roundedRect(g, a * 0.32);
      return true;
    case 'flowchartDecision':
      polygon(g, [
        [0.5, 0],
        [1, 0.5],
        [0.5, 1],
        [0, 0.5],
      ]);
      return true;
    case 'flowchartData':
      polygon(g, [
        [0.2, 0],
        [1, 0],
        [0.8, 1],
        [0, 1],
      ]);
      return true;
    case 'flowchartPredefinedProcess':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      polygon(g, [
        [0.1, 0],
        [0.16, 0],
        [0.16, 1],
        [0.1, 1],
      ]);
      polygon(g, [
        [0.84, 0],
        [0.9, 0],
        [0.9, 1],
        [0.84, 1],
      ]);
      return true;
    case 'flowchartInternalStorage':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      polygon(g, [
        [0.18, 0.18],
        [0.18, 0.82],
        [0.24, 0.82],
        [0.24, 0.18],
        [0.18, 0.18],
        [0.76, 0.18],
        [0.76, 0.24],
        [0.24, 0.24],
        [0.24, 0.76],
        [0.76, 0.76],
        [0.76, 0.18],
      ]);
      return true;
    case 'flowchartDocument':
      documentPath(g);
      return true;
    case 'flowchartMultidocument': {
      const { ctx, x, y, w, h } = g;
      documentPath({ ctx, x: x + 0.16 * w, y, w: 0.84 * w, h: 0.76 * h });
      documentPath({ ctx, x: x + 0.08 * w, y, w: 0.88 * w, h: 0.8 * h });
      documentPath({ ctx, x, y: y + 0.2 * h, w: 0.9 * w, h: 0.8 * h });
      return true;
    }
    case 'flowchartTerminator':
      stadium(g);
      return true;
    case 'flowchartPreparation':
      hexagonHorizontal(g);
      return true;
    case 'flowchartManualInput':
      polygon(g, [
        [0, 0.25],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'flowchartManualOperation':
      polygon(g, [
        [0, 0],
        [1, 0],
        [0.8, 1],
        [0.2, 1],
      ]);
      return true;
    case 'flowchartConnector':
      ellipse(g);
      return true;
    case 'flowchartOffpageConnector':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 0.7],
        [0.5, 1],
        [0, 0.7],
      ]);
      return true;
    case 'flowchartCard':
      polygon(g, [
        [0, 0.3],
        [0.3, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'flowchartPunchedTape': {
      // Rectangle with a sagging wavy top edge and a straight bottom edge (trial measure).
      const { ctx: tctx, x: tx, y: ty, w: tw, h: th } = g;
      tctx.moveTo(tx, ty + 0.02 * th);
      tctx.quadraticCurveTo(
        tx + 0.25 * tw,
        ty + 0.32 * th,
        tx + 0.5 * tw,
        ty + 0.18 * th,
      );
      tctx.quadraticCurveTo(
        tx + 0.75 * tw,
        ty + 0.02 * th,
        tx + tw,
        ty + 0.08 * th,
      );
      tctx.lineTo(tx + tw, ty + th);
      tctx.lineTo(tx, ty + th);
      tctx.closePath();
      return true;
    }
    case 'flowchartSummingJunction': {
      // Circle with an X across it (the plus-in-circle is flowchartOr).
      ellipse(g);
      polygon(g, [
        [0.13, 0.09],
        [0.2, 0.03],
        [0.87, 0.91],
        [0.8, 0.97],
      ]);
      polygon(g, [
        [0.87, 0.09],
        [0.8, 0.03],
        [0.13, 0.91],
        [0.2, 0.97],
      ]);
      return true;
    }
    case 'flowchartOr':
      ellipse(g);
      polygon(g, [
        [0.06, 0.47],
        [0.94, 0.47],
        [0.94, 0.53],
        [0.06, 0.53],
      ]);
      polygon(g, [
        [0.47, 0.06],
        [0.53, 0.06],
        [0.53, 0.94],
        [0.47, 0.94],
      ]);
      return true;
    case 'flowchartCollate':
      polygon(g, [
        [0, 0],
        [1, 0],
        [0.5, 0.5],
        [1, 1],
        [0, 1],
        [0.5, 0.5],
      ]);
      return true;
    case 'flowchartSort': {
      // Diamond with a horizontal chord: the trial's sort reads as a tall diamond crossed
      // by a line in its upper half.
      polygon(g, [
        [0.5, 0],
        [1, 0.5],
        [0.5, 1],
        [0, 0.5],
      ]);
      const { ctx: sctx, x: sx, y: sy, w: sw, h: sh } = g;
      sctx.moveTo(sx + 0.12 * sw, sy + 0.4 * sh);
      sctx.lineTo(sx + 0.88 * sw, sy + 0.4 * sh);
      return true;
    }
    case 'flowchartExtract':
      roundedTriangle(g, 1);
      return true;
    case 'flowchartMerge':
      roundedTriangle(g, -1);
      return true;
    case 'flowchartStoredData': {
      // Rectangle whose right edge bulges out and whose left edge is carved in (trial measure).
      const { ctx: dctx, x: dx, y: dy, w: dw, h: dh } = g;
      dctx.moveTo(dx, dy);
      dctx.lineTo(dx + dw, dy);
      dctx.quadraticCurveTo(dx + 1.1 * dw, dy + 0.5 * dh, dx + dw, dy + dh);
      dctx.lineTo(dx, dy + dh);
      dctx.quadraticCurveTo(dx + 0.3 * dw, dy + 0.5 * dh, dx, dy);
      dctx.closePath();
      return true;
    }
    case 'flowchartDelay':
      polygon(g, [
        [0, 0],
        [0.7, 0],
        [1, 0.5],
        [0.7, 1],
        [0, 1],
      ]);
      return true;
    case 'flowchartSequentialAccessStorage': {
      // "Q": a full-height circle closed by a small rectangular tab at its lower right.
      ellipse(g, 0.42, 0.5, 0.42, 0.5);
      polygon(g, [
        [0.8, 0.7],
        [1, 0.7],
        [1, 1],
        [0.46, 1],
      ]);
      return true;
    }
    case 'flowchartMagneticDisk':
      cylinder(g);
      return true;
    case 'flowchartDirectAccessStorage': {
      // Tall ellipse cut by a vertical chord near its left edge (trial measure 46x60).
      ellipse(g, 0.52, 0.5, 0.48, 0.5);
      const { ctx: cctx, x: cx0, y: cy0, w: cw, h: ch } = g;
      cctx.moveTo(cx0 + 0.32 * cw, cy0 + 0.05 * ch);
      cctx.lineTo(cx0 + 0.32 * cw, cy0 + 0.95 * ch);
      return true;
    }
    case 'flowchartDisplay':
      polygon(g, [
        [0, 0.15],
        [0.12, 0],
        [0.85, 0],
        [1, 0.5],
        [0.85, 1],
        [0.12, 1],
        [0, 0.85],
      ]);
      return true;
  }
  return false;
}
