import { obj, type RecordValue } from './common.ts';
import { child, textOf, type XmlNode } from './xml.ts';
export const XDR =
  'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';
export const A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
export const C = 'http://schemas.openxmlformats.org/drawingml/2006/chart';
/** EMU per pixel CSS (96 dpi). */
const EMU = 9525;
export const emu = (px: number) =>
  Math.round(Math.max(0, Number(px) || 0) * EMU);
export const toPx = (v: unknown) => Math.round((Number(v) || 0) / EMU);
export const textNum = (
  parent: XmlNode | undefined,
  name: string,
  fallback = 0,
): number => {
  const n = child(parent, name);
  if (!n) return fallback;
  if (n.attrs.val !== undefined) return Number(n.attrs.val) || 0;
  return Number(textOf(n)) || fallback;
};
/** Attributo `val` di un elemento figlio (Excel scrive gli scalari come attributi). */
export const attrVal = (parent: XmlNode | undefined, name: string): string => {
  const n = child(parent, name);
  return n ? (n.attrs.val ?? textOf(n)) : '';
};
export const escape = (v: unknown) =>
  String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* ------------------------------------------------------------------ ancoraggi */
export interface Anchor {
  fromCol: number;
  fromColOff: number;
  fromRow: number;
  fromRowOff: number;
  toCol: number;
  toColOff: number;
  toRow: number;
  toRowOff: number;
}
export function anchorXml(a: Anchor): string {
  const part = (
    name: string,
    col: number,
    colOff: number,
    row: number,
    rowOff: number,
  ) =>
    `<xdr:${name}><xdr:col>${Math.max(0, Math.round(col))}</xdr:col><xdr:colOff>${Math.max(0, Math.round(colOff))}</xdr:colOff><xdr:row>${Math.max(0, Math.round(row))}</xdr:row><xdr:rowOff>${Math.max(0, Math.round(rowOff))}</xdr:rowOff></xdr:${name}>`;
  return (
    part('from', a.fromCol, a.fromColOff, a.fromRow, a.fromRowOff) +
    part('to', a.toCol, a.toColOff, a.toRow, a.toRowOff)
  );
}
export function anchorOf(node: XmlNode): Anchor | undefined {
  const from = child(node, 'from'),
    to = child(node, 'to');
  if (!from || !to) return undefined;
  return {
    fromCol: textNum(from, 'col'),
    fromColOff: textNum(from, 'colOff'),
    fromRow: textNum(from, 'row'),
    fromRowOff: textNum(from, 'rowOff'),
    toCol: textNum(to, 'col'),
    toColOff: textNum(to, 'colOff'),
    toRow: textNum(to, 'row'),
    toRowOff: textNum(to, 'rowOff'),
  };
}
/** Offset cumulativo in pixel di una linea della griglia, dalle dimensioni di righe/colonne nel JSON del foglio. */
export function prefix(
  sizes: unknown,
  count: number,
  fallback: number,
): number {
  let sum = 0;
  for (let i = 0; i < count; i++) {
    // Le dimensioni nel JSON del foglio sono record sparsi indicizzati.
    const info = obj((sizes as RecordValue | undefined)?.[String(i)]);
    sum += info.visible === false ? 0 : Number(info.size ?? fallback);
  }
  return Math.round(sum);
}

export const MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpeg',
  'image/gif': 'gif',
};
export const EXT_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
};
export const GROUP_ELEMENT: Record<number, string> = {
  6: 'barChart',
  8: 'lineChart',
  4: 'areaChart',
  1: 'scatterChart',
  10: 'pieChart',
  12: 'doughnutChart',
};
export const ELEMENT_GROUP: Record<string, number> = {
  barChart: 6,
  lineChart: 8,
  areaChart: 4,
  scatterChart: 1,
  pieChart: 10,
  doughnutChart: 12,
};
export const BAR_GROUPING: Record<number, string> = {
  0: 'percentStacked',
  1: 'clustered',
  3: 'stacked',
};
export const LINE_GROUPING: Record<number, string> = {
  0: 'percentStacked',
  1: 'standard',
  2: 'stacked',
};
export const GROUPING_BAR: Record<string, number> = {
  stacked: 3,
  percentStacked: 0,
};
export const GROUPING_LINE: Record<string, number> = {
  stacked: 2,
  percentStacked: 0,
};
