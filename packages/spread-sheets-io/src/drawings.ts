/**
 * TASK 115 — XLSX drawing layer: charts (c:chartSpace) and pictures (xdr:pic) written into
 * `xl/drawings/drawingN.xml` (+ `xl/charts/chartN.xml`, `xl/media/imageN.*`) and read back
 * into the core workbook-JSON shapes (`shapes` shapeType 8 / `floatingObjects` typeName '1').
 * Black-box contract: the trial keeps charts in the sheet's `shapes` section and pictures in
 * `floatingObjects` (probe `.probe/t115`, official charts visible after importing off-obj.xlsx);
 * its own xlsx export places both on a per-sheet drawing anchor layer.
 */
import { arr, obj, range, resolvePart, type RecordValue } from './common.js';
import { child, children, declaration, escapeXml, parseXml, tag, textOf, type XmlNode } from './xml.js';
import { REL, type Relationship } from './zip.js';

const XDR = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';
const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const C = 'http://schemas.openxmlformats.org/drawingml/2006/chart';
/** EMU per CSS pixel (96 dpi). */
const EMU = 9525;
const emu = (px: number) => Math.round(Math.max(0, Number(px) || 0) * EMU);
const toPx = (v: unknown) => Math.round((Number(v) || 0) / EMU);
const textNum = (parent: XmlNode | undefined, name: string, fallback = 0): number => {
  const n = child(parent, name);
  if (!n) return fallback;
  if (n.attrs.val !== undefined) return Number(n.attrs.val) || 0;
  return Number(textOf(n)) || fallback;
};
/** `val` attribute of a child element (Excel writes scalars as attributes). */
const attrVal = (parent: XmlNode | undefined, name: string): string => {
  const n = child(parent, name);
  return n ? n.attrs.val ?? textOf(n) : '';
};
const escape = (v: unknown) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ------------------------------------------------------------------ base64 (isomorphic) */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    out += B64[a >> 2] + B64[((a & 3) << 4) | ((b ?? 0) >> 4)] + (b === undefined ? '' : B64[((b & 15) << 2) | ((c ?? 0) >> 6)]) + (c === undefined ? '' : B64[c & 63]);
  }
  return out + (bytes.length % 3 === 1 ? '==' : bytes.length % 3 === 2 ? '=' : '');
}
export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const out = new Uint8Array(Math.floor(clean.length * 3 / 4));
  let p = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const a = B64.indexOf(clean[i]), b = B64.indexOf(clean[i + 1] ?? ''), c = B64.indexOf(clean[i + 2] ?? ''), d = B64.indexOf(clean[i + 3] ?? '');
    if (a === -1 || b === -1) break;
    out[p++] = (a << 2) | (b >> 4);
    if (c !== -1) out[p++] = ((b & 15) << 4) | (c >> 2);
    if (d !== -1) out[p++] = ((c & 3) << 6) | d;
  }
  return out.subarray(0, p);
}

/* ------------------------------------------------------------------ anchors */
interface Anchor { fromCol: number; fromColOff: number; fromRow: number; fromRowOff: number; toCol: number; toColOff: number; toRow: number; toRowOff: number }
function anchorXml(a: Anchor): string {
  const part = (name: string, col: number, colOff: number, row: number, rowOff: number) =>
    `<xdr:${name}><xdr:col>${Math.max(0, Math.round(col))}</xdr:col><xdr:colOff>${Math.max(0, Math.round(colOff))}</xdr:colOff><xdr:row>${Math.max(0, Math.round(row))}</xdr:row><xdr:rowOff>${Math.max(0, Math.round(rowOff))}</xdr:rowOff></xdr:${name}>`;
  return part('from', a.fromCol, a.fromColOff, a.fromRow, a.fromRowOff) + part('to', a.toCol, a.toColOff, a.toRow, a.toRowOff);
}
function anchorOf(node: XmlNode): Anchor | undefined {
  const from = child(node, 'from'), to = child(node, 'to');
  if (!from || !to) return undefined;
  return {
    fromCol: textNum(from, 'col'), fromColOff: textNum(from, 'colOff'), fromRow: textNum(from, 'row'), fromRowOff: textNum(from, 'rowOff'),
    toCol: textNum(to, 'col'), toColOff: textNum(to, 'colOff'), toRow: textNum(to, 'row'), toRowOff: textNum(to, 'rowOff'),
  };
}
/** Cumulative px offset of a grid line, from the sheet JSON's col/row sizes. */
function prefix(sizes: unknown, count: number, fallback: number): number {
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const info = obj((sizes as RecordValue | undefined)?.[String(i)]);
    sum += info.visible === false ? 0 : Number(info.size ?? fallback);
  }
  return Math.round(sum);
}

/* ------------------------------------------------------------------ export */
export interface DrawingSink {
  /** Add a package part (chart/drawing XML or media bytes). */
  file(path: string, content: string | Uint8Array): void;
  /** Register a `[Content_Types]` Override. */
  override(path: string, type: string): void;
  /** Register a `[Content_Types]` Default for a file extension. */
  default(ext: string, type: string): void;
  /** Next chart part number (1-based, workbook-unique). */
  nextChart(): number;
  /** Next media image number (1-based, workbook-unique). */
  nextImage(): number;
}
const MIME_EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpeg', 'image/jpg': 'jpeg', 'image/gif': 'gif' };
const EXT_MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif' };
const GROUP_ELEMENT: Record<number, string> = { 6: 'barChart', 8: 'lineChart', 4: 'areaChart', 1: 'scatterChart', 10: 'pieChart', 12: 'doughnutChart' };
const ELEMENT_GROUP: Record<string, number> = { barChart: 6, lineChart: 8, areaChart: 4, scatterChart: 1, pieChart: 10, doughnutChart: 12 };
const BAR_GROUPING: Record<number, string> = { 0: 'percentStacked', 1: 'clustered', 3: 'stacked' };
const LINE_GROUPING: Record<number, string> = { 0: 'percentStacked', 1: 'standard', 2: 'stacked' };
const GROUPING_BAR: Record<string, number> = { stacked: 3, percentStacked: 0 };
const GROUPING_LINE: Record<string, number> = { stacked: 2, percentStacked: 0 };

/** Cached value of a sheet-JSON cell (data table keyed by stringified row/col). */
function cellValue(cells: RecordValue, row: number, col: number): unknown {
  return obj(obj(cells[String(row)])[String(col)]).value;
}
/** Values behind a `Sheet!$A$1:$B$2` reference (other sheets yield undefined slots). */
function refValues(f: string, cells: RecordValue): { sheet: string, values: unknown[] } | undefined {
  const m = /^(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_.]*))!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?$/.exec(f.trim());
  if (!m) return undefined;
  const rect = range(`${m[3]}${m[4]}${m[5] ? `:${m[5]}${m[6]}` : ''}`);
  const values: unknown[] = [];
  for (let r = rect.row; r < rect.row + rect.rowCount; r++) for (let c = rect.col; c < rect.col + rect.colCount; c++) values.push(cellValue(cells, r, c));
  return { sheet: m[1] ?? m[2], values };
}
function cacheXml(kind: 'str' | 'num', values: unknown[]): string {
  const pts = values.map((v, i) => (v === undefined || v === null ? '' : tag('c:pt', { idx: i }, tag('c:v', {}, escape(v))))).join('');
  return kind === 'str'
    ? tag('c:strCache', {}, tag('c:ptCount', { val: values.length }) + pts)
    : tag('c:numCache', {}, tag('c:formatCode', {}, 'General') + tag('c:ptCount', { val: values.length }) + pts);
}
const refXml = (wrapper: string, kind: 'str' | 'num', f: string, values: unknown[]) => {
  const ref = kind === 'str' ? 'strRef' : 'numRef';
  return `<c:${wrapper}><c:${ref}><c:f>${escape(f)}</c:f>${cacheXml(kind, values)}</c:${ref}></c:${wrapper}>`;
};

/** One `c:ser` element from the internal chart-space series record. */
type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- chart-space JSON is dynamically shaped
function serXml(ser: J, cells: RecordValue, scatter: boolean): string {
  const tx = String(ser.tx?.strRef?.f ?? ser.tx?.txData?.f?.formula ?? '');
  const catF = String((ser.cat?.strRef ?? ser.cat?.numRef ?? ser.xVal?.numRef ?? ser.xVal?.strRef ?? {}).f ?? '');
  const valF = String((ser.val?.numRef ?? ser.val?.strRef ?? ser.yVal?.numRef ?? {}).f ?? '');
  if (!valF) return '';
  const catRef = catF ? refValues(catF, cells) : undefined;
  const catNum = !!catRef && catRef.values.length > 0 && catRef.values.every(v => v === undefined || typeof v === 'number');
  const valRef = refValues(valF, cells);
  const parts = [
    tag('c:idx', { val: Number(ser.idx ?? 0) }), tag('c:order', { val: Number(ser.order ?? 0) }),
    tx ? `<c:tx><c:strRef><c:f>${escape(tx)}</c:f>${cacheXml('str', [(refValues(tx, cells)?.values[0]) ?? tx.replace(/^.*!/, '').replace(/\$/g, '')])}</c:strRef></c:tx>` : '',
    catF ? refXml(scatter ? 'xVal' : 'cat', catNum ? 'num' : 'str', catF, catRef?.values ?? []) : '',
    refXml(scatter ? 'yVal' : 'val', 'num', valF, valRef?.values ?? []),
    Number(ser.seriesType) === 2 ? tag('c:smooth', { val: ser.smooth ? 1 : 0 }) : '',
  ];
  return tag('c:ser', {}, parts.join(''));
}
function axisXml(id: number, other: number, kind: 'cat' | 'val'): string {
  const inner =
    tag('c:axId', { val: id }) +
    tag('c:scaling', {}, tag('c:orientation', { val: 'minMax' })) +
    tag('c:delete', { val: 0 }) +
    tag('c:axPos', { val: kind === 'cat' ? 'b' : 'l' }) +
    (kind === 'val' ? tag('c:majorGridlines', {}, tag('c:spPr', {}, tag('a:ln', {}, tag('a:solidFill', {}, tag('a:schemeClr', { val: 'tx1' }, tag('a:lumMod', { val: 15000 }) + tag('a:lumOff', { val: 85000 }))) + tag('a:headEnd', { type: 'none', w: 'med', len: 'med' }) + tag('a:tailEnd', { type: 'none', w: 'med', len: 'med' })))) : '') +
    tag('c:majorTickMark', { val: 'out' }) + tag('c:minorTickMark', { val: 'none' }) + tag('c:tickLblPos', { val: 'nextTo' }) +
    (kind === 'cat' ? tag('c:auto', { val: 1 }) + tag('c:lblAlgn', { val: 'ctr' }) + tag('c:lblOffset', { val: 100 }) : '') +
    tag('c:crossAx', { val: other });
  return `<c:${kind}Ax>${inner}</c:${kind}Ax>`;
}
const hasAxes = (groupType: number) => groupType === 6 || groupType === 8 || groupType === 4 || groupType === 1;

/**
 * Write one chart part (xl/charts/chartN.xml) from a chart shape's internal chartSpace JSON.
 * Returns undefined when no group family is serializable (the caller keeps a warning).
 */
export function chartPartXml(chartSpace: RecordValue, cells: RecordValue, warnings: string[]): { xml: string } | undefined {
  const chart = obj(chartSpace.chart);
  const plotArea = obj(chart.plotArea);
  const allGroups = arr(plotArea.chartGroups).map(obj);
  const groups = allGroups.filter(g => GROUP_ELEMENT[Number(g.chartType)]);
  if (!groups.length) return undefined;
  if (groups.length !== allGroups.length) warnings.push('Chart contains a group type that is not mapped on export');
  const titleText = (() => {
    const p = arr(obj(obj(chart.title).txPr).p)[0];
    return p ? arr(obj(p).elements).map(obj).map(e => String(e.t ?? '')).join('') : '';
  })();
  // (TASK 115 trial probe off-obj chart1.xml): an auto-titled chart exports the DERIVED title
  // (the single series' name), never `autoTitleDeleted` — reproduce that so the official
  // re-import shows the same chart title.
  const sers0 = arr(obj(groups[0]).ser);
  const firstTx = String(obj(obj(obj(sers0[0]).tx).strRef).f ?? '');
  const derivedTitle = titleText || (sers0.length === 1 && firstTx
    ? String(refValues(firstTx, cells)?.values[0] ?? firstTx.replace(/^.*!/, '').replace(/\$/g, '')) : '');
  const axes = arr(plotArea.axes).map(obj);
  const catId = Number(axes.find(a => Number(a.axisType) === 0)?.axId ?? 11000011);
  const valId = Number(axes.find(a => Number(a.axisType) === 3)?.axId ?? catId + 1);
  const body = groups.map(g => {
    const gt = Number(g.chartType);
    const sers = arr(g.ser).map(s => serXml(obj(s), cells, gt === 1)).filter(Boolean).join('');
    const grouping = gt === 6 ? (BAR_GROUPING[Number(g.grouping ?? 1)] ?? 'clustered') : (LINE_GROUPING[Number(g.grouping ?? 1)] ?? 'standard');
    const head = gt === 6 ? tag('c:barDir', { val: Number(g.barDir ?? 1) === 1 ? 'col' : 'bar' }) : gt === 1 ? tag('c:scatterStyle', { val: 'marker' }) : '';
    const tail = gt === 6 ? tag('c:gapWidth', { val: Number(g.gapWidth ?? 150) }) + tag('c:overlap', { val: Number(g.overlap ?? -27) }) : '';
    const ids = hasAxes(gt) ? tag('c:axId', { val: catId }) + tag('c:axId', { val: valId }) : '';
    return `<c:${GROUP_ELEMENT[gt]}>${head}${tag('c:grouping', { val: grouping })}${tag('c:varyColors', { val: Number(g.varyColors) ? 1 : 0 })}${sers}${tail}${ids}</c:${GROUP_ELEMENT[gt]}>`;
  }).join('');
  const legend = obj(chart.legend);
  const inner =
    (derivedTitle
      // (TASK 115 probe off-obj chart1.xml): the trial writes the title run with sz 1400,
      // schemeClr tx1 lumMod 65%/lumOff 35% and +mn-lt — reproduce it so the official's
      // re-imported chart reports the same `title()` object (color 'text 1 35', 18.67px).
      ? (() => {
          const props = `<a:solidFill><a:schemeClr val="tx1"><a:lumMod val="65000"/><a:lumOff val="35000"/></a:schemeClr></a:solidFill><a:latin typeface="+mn-lt"/>`;
          return tag('c:title', {}, tag('c:tx', {}, tag('c:rich', {}, tag('a:bodyPr') + tag('a:lstStyle') + `<a:p><a:pPr><a:defRPr sz="1400" b="0">${props}</a:defRPr></a:pPr><a:r><a:rPr sz="1400" b="0">${props}</a:rPr><a:t>${escape(derivedTitle)}</a:t></a:r></a:p>`)) + tag('c:overlay', { val: 0 }));
        })()
      : tag('c:autoTitleDeleted', { val: 1 })) +
    tag('c:plotArea', {}, tag('c:layout') + body + (groups.some(g => hasAxes(Number(g.chartType))) ? axisXml(catId, valId, 'cat') + axisXml(valId, catId, 'val') : '') + tag('c:spPr', {}, tag('a:noFill') + tag('a:ln', {}, tag('a:noFill')))) +
    (Object.keys(legend).length ? tag('c:legend', {}, tag('c:legendPos', { val: ({ 0: 'b', 1: 'tr', 3: 't', 5: 'l' } as Record<string, string>)[String(legend.legendPos)] ?? 'r' }) + tag('c:overlay', { val: 0 })) : '') +
    tag('c:plotVisOnly', { val: 1 }) +
    tag('c:dispBlanksAs', { val: Number(chart.dispBlanksAs) === 2 ? 'zero' : Number(chart.dispBlanksAs) === 3 ? 'span' : 'gap' });
  return { xml: declaration + tag('c:chartSpace', { 'xmlns:c': C, 'xmlns:a': A, 'xmlns:r': REL }, tag('c:date1904', { val: 0 }) + tag('c:lang', { val: 'en-US' }) + tag('c:chart', {}, inner)) };
}

/**
 * Build `xl/drawings/drawingN.xml` (+ chart/media parts) for one sheet's JSON.
 * Returns undefined when the sheet has neither charts nor pictures.
 */
export function writeSheetDrawing(s: RecordValue, sink: DrawingSink, warnings: string[]): { xml: string; rels: Relationship[] } | undefined {
  const isChartShape = (sh: RecordValue) => Number(sh.shapeType) === 8 || Number(obj(obj(sh.shapeData).graphicFrame).shapeType) === 8;
  const charts = arr(s.shapes).map(obj).filter(isChartShape);
  const pictures = arr(s.floatingObjects).map(obj).filter(o => String(o.typeName) === '1' && /^data:image\/(png|jpe?g|gif);base64,/.test(String(o.src ?? '')));
  if (!charts.length && !pictures.length) return undefined;
  const cells = obj(obj(s.data).dataTable);
  const anchors: string[] = [];
  const rels: Relationship[] = [];
  let id = 1;
  // Absolute px of an anchor corner (for the xfrm the trial writes on every frame).
  const defCol = Math.round(Number(obj(s.defaults).colWidth ?? 62));
  const defRow = Math.round(Number(obj(s.defaults).rowHeight ?? 20));
  for (const sh of charts) {
    const shapeData = obj(sh.shapeData);
    const frame = obj(shapeData.graphicFrame);
    const space = obj(obj(obj(frame.graphic).graphicData).chart).chartSpace;
    if (!space) continue;
    const part = chartPartXml(obj(space), cells, warnings);
    if (!part) { warnings.push(`${sh.name}: chart type not mapped on export`); continue; }
    const n = sink.nextChart();
    const chartPath = `xl/charts/chart${n}.xml`;
    sink.file(chartPath, part.xml);
    sink.override('/' + chartPath, 'application/vnd.openxmlformats-officedocument.drawingml.chart+xml');
    const relId = `rId${rels.length + 1}`;
    rels.push({ id: relId, type: REL + '/chart', target: `../charts/chart${n}.xml` });
    const start = obj(shapeData.startPoint), end = obj(shapeData.endPoint);
    const xfrm = obj(frame.xfrm), off = obj(xfrm.off), ext = obj(xfrm.ext);
    const hasAnchors = start.row !== undefined && end.row !== undefined;
    const from = hasAnchors ? { col: Number(start.col ?? 0), colOff: emu(Number(start.colOffset ?? 0)), row: Number(start.row ?? 0), rowOff: emu(Number(start.rowOffset ?? 0)) } : undefined;
    const to = hasAnchors ? { col: Number(end.col ?? 0), colOff: emu(Number(end.colOffset ?? 0)), row: Number(end.row ?? 0), rowOff: emu(Number(end.rowOffset ?? 0)) } : undefined;
    const [ax1, ay1] = from ? [prefix(s.columns, from.col, defCol) + toPx(from.colOff), prefix(s.rows, from.row, defRow) + toPx(from.rowOff)] : [Number(off.x ?? 0), Number(off.y ?? 0)];
    const [ax2, ay2] = to ? [prefix(s.columns, to.col, defCol) + toPx(to.colOff), prefix(s.rows, to.row, defRow) + toPx(to.rowOff)] : [ax1 + Number(ext.cx ?? 300), ay1 + Number(ext.cy ?? 200)];
    const anchor = from && to ? anchorXml({ fromCol: from.col, fromColOff: from.colOff, fromRow: from.row, fromRowOff: from.rowOff, toCol: to.col, toColOff: to.colOff, toRow: to.row, toRowOff: to.rowOff }) : anchorXml({ fromCol: 0, fromColOff: 0, fromRow: 0, fromRowOff: 0, toCol: 0, toColOff: 0, toRow: 0, toRowOff: 0 });
    anchors.push('<xdr:twoCellAnchor>' + anchor
      + '<xdr:graphicFrame><xdr:nvGraphicFramePr><xdr:cNvPr id="' + ++id + '" name="' + escapeXml(String(sh.name ?? `Chart ${n}`)) + '"/><xdr:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="0"/></xdr:cNvGraphicFramePr></xdr:nvGraphicFramePr>'
      + `<xdr:xfrm><a:off x="${emu(ax1)}" y="${emu(ay1)}"/><a:ext cx="${emu(Math.max(0, ax2 - ax1))}" cy="${emu(Math.max(0, ay2 - ay1))}"/></xdr:xfrm>`
      + `<a:graphic><a:graphicData uri="${C}"><c:chart xmlns:c="${C}" xmlns:r="${REL}" r:id="${relId}"/></a:graphicData></a:graphic></xdr:graphicFrame></xdr:twoCellAnchor>`);
  }
  for (const pic of pictures) {
    const m = /^data:(image\/(?:png|jpe?g|gif));base64,(.*)$/.exec(String(pic.src));
    if (!m) continue;
    const mime = m[1] === 'image/jpg' ? 'image/jpeg' : m[1];
    const extName = MIME_EXT[mime] ?? 'png';
    const n = sink.nextImage();
    const mediaPath = `xl/media/image${n}.${extName}`;
    sink.file(mediaPath, base64ToBytes(m[2]));
    sink.default(extName, mime);
    const relId = `rId${rels.length + 1}`;
    rels.push({ id: relId, type: REL + '/image', target: `../media/image${n}.${extName}` });
    const anchor = anchorXml({
      fromCol: Number(pic.startColumn ?? 0), fromColOff: emu(Number(pic.startColumnOffset ?? 0)), fromRow: Number(pic.startRow ?? 0), fromRowOff: emu(Number(pic.startRowOffset ?? 0)),
      toCol: Number(pic.endColumn ?? 0), toColOff: emu(Number(pic.endColumnOffset ?? 0)), toRow: Number(pic.endRow ?? 0), toRowOff: emu(Number(pic.endRowOffset ?? 0)),
    });
    anchors.push(tag('xdr:twoCellAnchor', { editAs: 'twoCell' }, anchor
      + tag('xdr:pic', {},
        tag('xdr:nvPicPr', {}, tag('xdr:cNvPr', { id: ++id, name: String(pic.name ?? `Picture ${n}`) }) + tag('xdr:cNvPicPr', {}, tag('a:picLocks', { noChangeAspect: 1 })))
        + tag('xdr:blipFill', {}, `<a:blip xmlns:r="${REL}" r:embed="${relId}"/>` + tag('a:stretch', {}, tag('a:fillRect')))
        + tag('xdr:spPr', {}, tag('a:xfrm', {}, tag('a:off', { x: emu(Number(pic.x ?? 0)), y: emu(Number(pic.y ?? 0)) }) + tag('a:ext', { cx: emu(Number(pic.width ?? 100)), cy: emu(Number(pic.height ?? 100)) })) + tag('a:prstGeom', { prst: 'rect' }, tag('a:avLst'))))
      + tag('xdr:clientData')));
  }
  if (!anchors.length) return undefined;
  const xml = declaration + `<xdr:wsDr xmlns:xdr="${XDR}" xmlns:a="${A}">${anchors.join('')}</xdr:wsDr>`;
  return { xml, rels };
}

/* ------------------------------------------------------------------ import */
export interface DrawingImport { shapes: RecordValue[]; floatingObjects: RecordValue[] }

/** Convert an imported c:chartSpace element tree into the core's minimal `__rebuild` chartSpace:
 *  the core regenerates the full trial-style layout from the recovered type + series ranges. */
function importChartSpace(root: XmlNode, warnings: string[]): RecordValue | undefined {
  const plotArea = child(child(root, 'chart'), 'plotArea');
  if (!plotArea) { warnings.push('Chart part has no plot area'); return undefined; }
  const groupNode = plotArea.children.find(c => ELEMENT_GROUP[c.name] !== undefined);
  if (!groupNode) { warnings.push('Chart group type not mapped on import'); return undefined; }
  const internal = ELEMENT_GROUP[groupNode.name];
  const groupingTxt = attrVal(groupNode, 'grouping');
  const group: RecordValue = { chartType: internal };
  if (internal === 6) {
    group.barDir = attrVal(groupNode, 'barDir') === 'bar' ? 0 : 1;
    group.grouping = GROUPING_BAR[groupingTxt] ?? 1;
    group.gapWidth = textNum(groupNode, 'gapWidth', 150);
    if (groupingTxt === 'percentStacked') group.overlap = 100;
    else if (child(groupNode, 'overlap')) group.overlap = textNum(groupNode, 'overlap');
  } else if (internal === 8 || internal === 4) {
    group.grouping = GROUPING_LINE[groupingTxt] ?? 1;
  } else if (internal === 1) {
    const st = attrVal(groupNode, 'scatterStyle');
    group.scatterStyle = st === 'line' ? 4 : st === 'lineMarker' ? 1 : st === 'smooth' ? 3 : st === 'smoothMarker' ? 5 : 2;
  }
  group.ser = groupNode.children.filter(c => c.name === 'ser').map((ser, i) => {
    const fOf = (...path: string[]) => { let n: XmlNode | undefined = ser; for (const p of path) n = n && child(n, p); return n ? textOf(n).trim() : ''; };
    const out: RecordValue = { idx: textNum(ser, 'idx', i), order: textNum(ser, 'order', i) };
    const txF = fOf('tx', 'strRef', 'f') || (child(ser, 'tx') ? textOf(child(child(ser, 'tx')!, 'v')) : '');
    if (txF) out.tx = { strRef: { f: txF } };
    const catNode = child(ser, 'cat') ?? child(ser, 'xVal');
    const catF = catNode ? fOf(catNode.name, 'strRef', 'f') || fOf(catNode.name, 'numRef', 'f') : '';
    if (catF) {
      const isNum = !!(catNode && (child(catNode, 'numRef') || child(catNode, 'numCache')));
      out[internal === 1 ? 'xVal' : 'cat'] = isNum ? { numRef: { f: catF } } : { strRef: { f: catF } };
    }
    const valNode = child(ser, 'val') ?? child(ser, 'yVal');
    const valF = valNode ? fOf(valNode.name, 'numRef', 'f') || fOf(valNode.name, 'strRef', 'f') : '';
    if (valF) out[internal === 1 ? 'yVal' : 'val'] = { numRef: { f: valF } };
    return out;
  }).filter(ser => (ser.val ?? ser.yVal) !== undefined);
  if (!(group.ser as unknown[]).length) { warnings.push('Chart has no usable series'); return undefined; }
  return { __rebuild: true, chart: { plotArea: { chartGroups: [group] }, legend: { legendPos: 4 } } };
}

/** Read one sheet's drawing layer into core-JSON `shapes`/`floatingObjects` entries. */
export function readSheetDrawing(drawingXml: string, drawingPath: string, drawingRels: Relationship[], files: Record<string, Uint8Array>, xmlOf: (path: string) => string, s: RecordValue, warnings: string[]): DrawingImport {
  const out: DrawingImport = { shapes: [], floatingObjects: [] };
  const root = parseXml(drawingXml);
  const defCol = Math.round(Number(obj(s.defaults).colWidth ?? 62));
  const defRow = Math.round(Number(obj(s.defaults).rowHeight ?? 20));
  const abs = (col: number, colOff: number, row: number, rowOff: number) => [prefix(s.columns, col, defCol) + toPx(colOff), prefix(s.rows, row, defRow) + toPx(rowOff)] as const;
  for (const anchorNode of root.children) {
    if (!anchorNode.name.endsWith('Anchor')) continue;
    const a = anchorOf(anchorNode);
    if (!a) continue;
    const [x1, y1] = abs(a.fromCol, a.fromColOff, a.fromRow, a.fromRowOff);
    const [x2, y2] = abs(a.toCol, a.toColOff, a.toRow, a.toRowOff);
    const width = Math.max(0, x2 - x1), height = Math.max(0, y2 - y1);
    const frame = anchorNode.children.find(c => c.name === 'graphicFrame');
    const pic = anchorNode.children.find(c => c.name === 'pic');
    if (frame) {
      const chartRef = children(child(frame, 'graphic'), 'graphicData').flatMap(gd => children(gd, 'chart'))[0];
      const rel = drawingRels.find(r => r.id === chartRef?.attrs['r:id']);
      if (!rel) { warnings.push('Chart drawing reference is not resolvable'); continue; }
      const chartPath = resolvePart(drawingPath, rel.target);
      const space = importChartSpace(parseXml(xmlOf(chartPath)), warnings);
      if (!space) continue;
      const name = frame.attrs.name || children(child(frame, 'nvGraphicFramePr'), 'cNvPr')[0]?.attrs?.name || `Chart ${out.shapes.length + 1}`;
      out.shapes.push({
        isLocked: false, canPrint: true, dynamicMove: true, dynamicSize: true, allowResize: true, allowRotate: false, allowMove: true, showHandle: true, alt: '',
        shapeData: {
          anchorType: 0,
          startPoint: { row: a.fromRow, col: a.fromCol, rowOffset: toPx(a.fromRowOff), colOffset: toPx(a.fromColOff) },
          endPoint: { row: a.toRow, col: a.toCol, rowOffset: toPx(a.toRowOff), colOffset: toPx(a.toColOff) },
          editAs: 0,
          graphicFrame: {
            shapeType: 8,
            nvGraphicFramePr: { cNvPr: { id: Number(frame.attrs.id ?? 2), name, hidden: false, title: '' } },
            xfrm: { flipH: false, flipV: false, rot: 0, off: { x: x1, y: y1 }, ext: { cx: width, cy: height } },
            graphic: { graphicData: { chart: { chartSpace: space, useAnimation: false } } },
          },
        },
        name, shapeType: 8,
      });
    } else if (pic) {
      const blip = children(child(pic, 'blipFill'), 'blip')[0];
      const rel = drawingRels.find(r => r.id === (blip?.attrs['r:embed'] ?? blip?.attrs['r:id']));
      if (!rel) { warnings.push('Picture drawing reference is not resolvable'); continue; }
      const mediaPath = resolvePart(drawingPath, rel.target);
      const bytes = files[mediaPath];
      if (!bytes) { warnings.push(`Media part ${mediaPath} is missing`); continue; }
      const ext = mediaPath.split('.').pop()?.toLowerCase() ?? 'png';
      const mime = EXT_MIME[ext] ?? 'image/png';
      const name = children(child(pic, 'nvPicPr'), 'cNvPr')[0]?.attrs?.name || `Picture ${out.floatingObjects.length + 1}`;
      out.floatingObjects.push({
        typeName: '1', name, x: x1, y: y1, width, height,
        startRow: a.fromRow, startColumn: a.fromCol, endRow: a.toRow, endColumn: a.toCol,
        startColumnOffset: toPx(a.fromColOff), startRowOffset: toPx(a.fromRowOff), endColumnOffset: toPx(a.toColOff), endRowOffset: toPx(a.toRowOff),
        src: `data:${mime};base64,${bytesToBase64(bytes)}`, isTakeOriginalSize: false,
      });
    }
  }
  return out;
}
