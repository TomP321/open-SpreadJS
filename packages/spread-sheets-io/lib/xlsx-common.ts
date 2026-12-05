import { arr, obj, type IoState, type RecordValue } from './common.ts';
import { descendants, textOf, type XmlNode } from './xml.ts';
export interface XlsxResult {
  json: RecordValue;
  state: IoState;
}
export function putCell(data: RecordValue, r: number, c: number): RecordValue {
  let row = obj(data[r]);
  if (!data[r]) data[r] = row = {};
  let cell = obj(row[c]);
  if (!row[c]) row[c] = cell = {};
  return cell;
}
export function parseSpreadsheetText(n: XmlNode | undefined): string {
  return descendants(n, 't')
    .map(textOf)
    .join('')
    .replace(/_x([\da-f]{4})_/gi, (_, hex: string) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
}
export function spreadsheetText(value: unknown): string {
  return String(value ?? '')
    .replace(/_x[\da-f]{4}_/gi, (m) => '_x005F_' + m.slice(1))
    .replace(
      /[\x00-\x08\x0B\x0C\x0E-\x1F]/g,
      (c) => `_x${c.charCodeAt(0).toString(16).padStart(4, '0')}_`,
    );
}
export function outline(items: unknown): RecordValue {
  return { items: arr(items) };
}
export const knownSheetSections = new Set([
  'sheetPr',
  'dimension',
  'sheetViews',
  'sheetFormatPr',
  'cols',
  'sheetData',
  'sheetProtection',
  'autoFilter',
  'mergeCells',
  'conditionalFormatting',
  'dataValidations',
  'hyperlinks',
  'printOptions',
  'pageMargins',
  'pageSetup',
  'headerFooter',
  'tableParts',
  'legacyDrawing',
  'drawing',
]);
