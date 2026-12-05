import { arr, obj, type RecordValue } from './common.ts';
import { escapeXml, tag, type XmlNode } from './xml.ts';
export function toNode(n: XmlNode): RecordValue {
  const node: RecordValue = { n_: n.name, ...n.attrs };
  if (n.children.length || n.text)
    node.c_ = [...(n.text ? [n.text] : []), ...n.children.map(toNode)];
  return node;
}
export function fromNode(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'object') return escapeXml(value);
  const n = obj(value);
  if (!n.n_) throw new Error('Invalid SJS XML node');
  return tag(
    String(n.n_),
    Object.fromEntries(
      Object.entries(n).filter(
        ([k, v]) =>
          !['n_', 'c_', 'r_', 'lossless', 'rels', 'order'].includes(k) &&
          typeof v !== 'object',
      ),
    ),
    arr(n.c_).map(fromNode).join(''),
  );
}
export function nodeChildren(n: unknown, name: string): RecordValue[] {
  return arr(obj(n).c_)
    .map(obj)
    .filter((n) => n.n_ === name);
}
export function numbers(n: RecordValue): [string, RecordValue][] {
  return Object.entries(n)
    .filter(([k, v]) => /^\d+$/.test(k) && v && typeof v === 'object')
    .map(([k, v]) => [k, obj(v)]);
}
export function jsonPath(path: string): string {
  if (path === 'xl/workbook.xml') return 'workbook.json';
  if (/\/theme\/theme\d+\.xml$/.test(path)) return 'theme.json';
  if (path === 'xl/styles.xml') return 'styles.json';
  if (path === 'xl/sharedStrings.xml') return 'sharedStrings.json';
  return path
    .replace(/^xl\//, '')
    .replace(/^worksheets\//, 'sheets/')
    .replace(/\.(?:xml|vml)$/, '.json');
}
export function xmlPath(path: string): string {
  if (path === 'workbook.json') return 'xl/workbook.xml';
  if (path === 'theme.json') return 'xl/theme/theme1.xml';
  return (
    (path.startsWith('docProps/') ? '' : 'xl/') +
    path.replace(/^sheets\//, 'worksheets/').replace(/\.json$/, '.xml')
  );
}
