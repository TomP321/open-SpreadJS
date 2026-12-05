import { arr, obj, type RecordValue } from './common.ts';
import { declaration, escapeXml, tag } from './xml.ts';
import { REL, type Relationship } from './zip.ts';
import {
  XDR,
  A,
  C,
  emu,
  toPx,
  prefix,
  anchorXml,
  MIME_EXT,
} from './drawing-common.ts';
import { base64ToBytes } from './drawing-base64.ts';
import { chartPartXml } from './chart-write.ts';
/* ------------------------------------------------------------------ export */
export interface DrawingSink {
  /** Aggiunge una parte al pacchetto (XML di grafico/disegno o byte multimediali). */
  file(path: string, content: string | Uint8Array): void;
  /** Registra un Override in `[Content_Types]`. */
  override(path: string, type: string): void;
  /** Registra un Default in `[Content_Types]` per un'estensione di file. */
  default(ext: string, type: string): void;
  /** Numero della prossima parte grafico (base uno, univoco nel workbook). */
  nextChart(): number;
  /** Numero della prossima immagine (base uno, univoco nel workbook). */
  nextImage(): number;
}
/**
 * Costruisce `xl/drawings/drawingN.xml` (e parti grafiche/multimediali) dal JSON di un foglio.
 * Restituisce undefined se il foglio non contiene né grafici né immagini.
 */
export function writeSheetDrawing(
  s: RecordValue,
  sink: DrawingSink,
  warnings: string[],
): { xml: string; rels: Relationship[] } | undefined {
  const isChartShape = (sh: RecordValue) =>
    Number(sh.shapeType) === 8 ||
    Number(obj(obj(sh.shapeData).graphicFrame).shapeType) === 8;
  const charts = arr(s.shapes).map(obj).filter(isChartShape);
  const pictures = arr(s.floatingObjects)
    .map(obj)
    .filter(
      (o) =>
        String(o.typeName) === '1' &&
        /^data:image\/(png|jpe?g|gif);base64,/.test(String(o.src ?? '')),
    );
  if (!charts.length && !pictures.length) return undefined;
  const cells = obj(obj(s.data).dataTable);
  const anchors: string[] = [];
  const rels: Relationship[] = [];
  let id = 1;
  // Coordinate assolute in pixel dell'angolo di ancoraggio (per xfrm, scritto su ogni frame dal riferimento).
  const defCol = Math.round(Number(obj(s.defaults).colWidth ?? 62));
  const defRow = Math.round(Number(obj(s.defaults).rowHeight ?? 20));
  for (const sh of charts) {
    const shapeData = obj(sh.shapeData);
    const frame = obj(shapeData.graphicFrame);
    const space = obj(obj(obj(frame.graphic).graphicData).chart).chartSpace;
    if (!space) continue;
    const part = chartPartXml(obj(space), cells, warnings);
    if (!part) {
      warnings.push(`${sh.name}: chart type not mapped on export`);
      continue;
    }
    const n = sink.nextChart();
    const chartPath = `xl/charts/chart${n}.xml`;
    sink.file(chartPath, part.xml);
    sink.override(
      '/' + chartPath,
      'application/vnd.openxmlformats-officedocument.drawingml.chart+xml',
    );
    const relId = `rId${rels.length + 1}`;
    rels.push({
      id: relId,
      type: REL + '/chart',
      target: `../charts/chart${n}.xml`,
    });
    const start = obj(shapeData.startPoint),
      end = obj(shapeData.endPoint);
    const xfrm = obj(frame.xfrm),
      off = obj(xfrm.off),
      ext = obj(xfrm.ext);
    const hasAnchors = start.row !== undefined && end.row !== undefined;
    const from = hasAnchors
      ? {
          col: Number(start.col ?? 0),
          colOff: emu(Number(start.colOffset ?? 0)),
          row: Number(start.row ?? 0),
          rowOff: emu(Number(start.rowOffset ?? 0)),
        }
      : undefined;
    const to = hasAnchors
      ? {
          col: Number(end.col ?? 0),
          colOff: emu(Number(end.colOffset ?? 0)),
          row: Number(end.row ?? 0),
          rowOff: emu(Number(end.rowOffset ?? 0)),
        }
      : undefined;
    const [ax1, ay1] = from
      ? [
          prefix(s.columns, from.col, defCol) + toPx(from.colOff),
          prefix(s.rows, from.row, defRow) + toPx(from.rowOff),
        ]
      : [Number(off.x ?? 0), Number(off.y ?? 0)];
    const [ax2, ay2] = to
      ? [
          prefix(s.columns, to.col, defCol) + toPx(to.colOff),
          prefix(s.rows, to.row, defRow) + toPx(to.rowOff),
        ]
      : [ax1 + Number(ext.cx ?? 300), ay1 + Number(ext.cy ?? 200)];
    const anchor =
      from && to
        ? anchorXml({
            fromCol: from.col,
            fromColOff: from.colOff,
            fromRow: from.row,
            fromRowOff: from.rowOff,
            toCol: to.col,
            toColOff: to.colOff,
            toRow: to.row,
            toRowOff: to.rowOff,
          })
        : anchorXml({
            fromCol: 0,
            fromColOff: 0,
            fromRow: 0,
            fromRowOff: 0,
            toCol: 0,
            toColOff: 0,
            toRow: 0,
            toRowOff: 0,
          });
    anchors.push(
      '<xdr:twoCellAnchor>' +
        anchor +
        '<xdr:graphicFrame><xdr:nvGraphicFramePr><xdr:cNvPr id="' +
        ++id +
        '" name="' +
        escapeXml(String(sh.name ?? `Chart ${n}`)) +
        '"/><xdr:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="0"/></xdr:cNvGraphicFramePr></xdr:nvGraphicFramePr>' +
        `<xdr:xfrm><a:off x="${emu(ax1)}" y="${emu(ay1)}"/><a:ext cx="${emu(Math.max(0, ax2 - ax1))}" cy="${emu(Math.max(0, ay2 - ay1))}"/></xdr:xfrm>` +
        `<a:graphic><a:graphicData uri="${C}"><c:chart xmlns:c="${C}" xmlns:r="${REL}" r:id="${relId}"/></a:graphicData></a:graphic></xdr:graphicFrame></xdr:twoCellAnchor>`,
    );
  }
  for (const pic of pictures) {
    const m = /^data:(image\/(?:png|jpe?g|gif));base64,(.*)$/.exec(
      String(pic.src),
    );
    if (!m) continue;
    const mime = m[1] === 'image/jpg' ? 'image/jpeg' : m[1];
    const extName = MIME_EXT[mime] ?? 'png';
    const n = sink.nextImage();
    const mediaPath = `xl/media/image${n}.${extName}`;
    sink.file(mediaPath, base64ToBytes(m[2]));
    sink.default(extName, mime);
    const relId = `rId${rels.length + 1}`;
    rels.push({
      id: relId,
      type: REL + '/image',
      target: `../media/image${n}.${extName}`,
    });
    const anchor = anchorXml({
      fromCol: Number(pic.startColumn ?? 0),
      fromColOff: emu(Number(pic.startColumnOffset ?? 0)),
      fromRow: Number(pic.startRow ?? 0),
      fromRowOff: emu(Number(pic.startRowOffset ?? 0)),
      toCol: Number(pic.endColumn ?? 0),
      toColOff: emu(Number(pic.endColumnOffset ?? 0)),
      toRow: Number(pic.endRow ?? 0),
      toRowOff: emu(Number(pic.endRowOffset ?? 0)),
    });
    anchors.push(
      tag(
        'xdr:twoCellAnchor',
        { editAs: 'twoCell' },
        anchor +
          tag(
            'xdr:pic',
            {},
            tag(
              'xdr:nvPicPr',
              {},
              tag('xdr:cNvPr', {
                id: ++id,
                name: String(pic.name ?? `Picture ${n}`),
              }) +
                tag(
                  'xdr:cNvPicPr',
                  {},
                  tag('a:picLocks', { noChangeAspect: 1 }),
                ),
            ) +
              tag(
                'xdr:blipFill',
                {},
                `<a:blip xmlns:r="${REL}" r:embed="${relId}"/>` +
                  tag('a:stretch', {}, tag('a:fillRect')),
              ) +
              tag(
                'xdr:spPr',
                {},
                tag(
                  'a:xfrm',
                  {},
                  tag('a:off', {
                    x: emu(Number(pic.x ?? 0)),
                    y: emu(Number(pic.y ?? 0)),
                  }) +
                    tag('a:ext', {
                      cx: emu(Number(pic.width ?? 100)),
                      cy: emu(Number(pic.height ?? 100)),
                    }),
                ) + tag('a:prstGeom', { prst: 'rect' }, tag('a:avLst')),
              ),
          ) +
          tag('xdr:clientData'),
      ),
    );
  }
  if (!anchors.length) return undefined;
  const xml =
    declaration +
    `<xdr:wsDr xmlns:xdr="${XDR}" xmlns:a="${A}">${anchors.join('')}</xdr:wsDr>`;
  return { xml, rels };
}
