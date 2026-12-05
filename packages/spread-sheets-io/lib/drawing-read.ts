import { obj, resolvePart, type RecordValue } from './common.ts';
import { child, children, parseXml } from './xml.ts';
import { type Relationship } from './zip.ts';
import { anchorOf, prefix, toPx, EXT_MIME } from './drawing-common.ts';
import { bytesToBase64 } from './drawing-base64.ts';
import { importChartSpace } from './chart-read.ts';
/* ------------------------------------------------------------------ import */
export interface DrawingImport {
  shapes: RecordValue[];
  floatingObjects: RecordValue[];
}
/** Legge il layer di disegno di un foglio nelle voci `shapes`/`floatingObjects` del JSON del core. */
export function readSheetDrawing(
  drawingXml: string,
  drawingPath: string,
  drawingRels: Relationship[],
  files: Record<string, Uint8Array>,
  xmlOf: (path: string) => string,
  s: RecordValue,
  warnings: string[],
): DrawingImport {
  const out: DrawingImport = { shapes: [], floatingObjects: [] };
  const root = parseXml(drawingXml);
  const defCol = Math.round(Number(obj(s.defaults).colWidth ?? 62));
  const defRow = Math.round(Number(obj(s.defaults).rowHeight ?? 20));
  const abs = (
    col: number,
    colOff: number,
    row: number,
    rowOff: number,
  ): readonly [number, number] => [
    prefix(s.columns, col, defCol) + toPx(colOff),
    prefix(s.rows, row, defRow) + toPx(rowOff),
  ];
  for (const anchorNode of root.children) {
    if (!anchorNode.name.endsWith('Anchor')) continue;
    const a = anchorOf(anchorNode);
    if (!a) continue;
    const [x1, y1] = abs(a.fromCol, a.fromColOff, a.fromRow, a.fromRowOff);
    const [x2, y2] = abs(a.toCol, a.toColOff, a.toRow, a.toRowOff);
    const width = Math.max(0, x2 - x1),
      height = Math.max(0, y2 - y1);
    const frame = anchorNode.children.find((c) => c.name === 'graphicFrame');
    const pic = anchorNode.children.find((c) => c.name === 'pic');
    if (frame) {
      const chartRef = children(child(frame, 'graphic'), 'graphicData').flatMap(
        (gd) => children(gd, 'chart'),
      )[0];
      const rel = drawingRels.find((r) => r.id === chartRef?.attrs['r:id']);
      if (!rel) {
        warnings.push('Chart drawing reference is not resolvable');
        continue;
      }
      const chartPath = resolvePart(drawingPath, rel.target);
      const space = importChartSpace(parseXml(xmlOf(chartPath)), warnings);
      if (!space) continue;
      const name =
        frame.attrs.name ||
        children(child(frame, 'nvGraphicFramePr'), 'cNvPr')[0]?.attrs?.name ||
        `Chart ${out.shapes.length + 1}`;
      out.shapes.push({
        isLocked: false,
        canPrint: true,
        dynamicMove: true,
        dynamicSize: true,
        allowResize: true,
        allowRotate: false,
        allowMove: true,
        showHandle: true,
        alt: '',
        shapeData: {
          anchorType: 0,
          startPoint: {
            row: a.fromRow,
            col: a.fromCol,
            rowOffset: toPx(a.fromRowOff),
            colOffset: toPx(a.fromColOff),
          },
          endPoint: {
            row: a.toRow,
            col: a.toCol,
            rowOffset: toPx(a.toRowOff),
            colOffset: toPx(a.toColOff),
          },
          editAs: 0,
          graphicFrame: {
            shapeType: 8,
            nvGraphicFramePr: {
              cNvPr: {
                id: Number(frame.attrs.id ?? 2),
                name,
                hidden: false,
                title: '',
              },
            },
            xfrm: {
              flipH: false,
              flipV: false,
              rot: 0,
              off: { x: x1, y: y1 },
              ext: { cx: width, cy: height },
            },
            graphic: {
              graphicData: {
                chart: { chartSpace: space, useAnimation: false },
              },
            },
          },
        },
        name,
        shapeType: 8,
      });
    } else if (pic) {
      const blip = children(child(pic, 'blipFill'), 'blip')[0];
      const rel = drawingRels.find(
        (r) => r.id === (blip?.attrs['r:embed'] ?? blip?.attrs['r:id']),
      );
      if (!rel) {
        warnings.push('Picture drawing reference is not resolvable');
        continue;
      }
      const mediaPath = resolvePart(drawingPath, rel.target);
      const bytes = files[mediaPath];
      if (!bytes) {
        warnings.push(`Media part ${mediaPath} is missing`);
        continue;
      }
      const ext = mediaPath.split('.').pop()?.toLowerCase() ?? 'png';
      const mime = EXT_MIME[ext] ?? 'image/png';
      const name =
        children(child(pic, 'nvPicPr'), 'cNvPr')[0]?.attrs?.name ||
        `Picture ${out.floatingObjects.length + 1}`;
      out.floatingObjects.push({
        typeName: '1',
        name,
        x: x1,
        y: y1,
        width,
        height,
        startRow: a.fromRow,
        startColumn: a.fromCol,
        endRow: a.toRow,
        endColumn: a.toCol,
        startColumnOffset: toPx(a.fromColOff),
        startRowOffset: toPx(a.fromRowOff),
        endColumnOffset: toPx(a.toColOff),
        endRowOffset: toPx(a.toRowOff),
        src: `data:${mime};base64,${bytesToBase64(bytes)}`,
        isTakeOriginalSize: false,
      });
    }
  }
  return out;
}
