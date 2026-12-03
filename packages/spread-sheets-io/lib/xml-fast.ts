import { type XmlNode } from './xml.ts';
import { unescapeXml } from './xml-text.ts';
import { attrsLite, shortName } from './xml-scan-tag.ts';
/**
 * TASK 119: index-based scanner producing the same XmlNode tree as `parseXml` for
 * well-formed documents. Returns undefined (the caller falls back to `parseXml`) for
 * anything the scanner will not guess at — comments, CDATA, processing instructions,
 * entities beyond unescapeXml's set, mismatched or unterminated tags. Used for the
 * millions of row/cell fragments of big worksheets, where the regex pipeline dominated
 * import time.
 */
export function parseXmlFast(xml: string): XmlNode | undefined {
  // Object.create(null) returns an untyped dictionary; XML attribute values are strings.
  const root: XmlNode = { name: '', attrs: Object.create(null) as Record<string, string>, children: [], text: '' };
  const stack: XmlNode[] = [root];
  let i = 0;
  const n = xml.length;
  while (i < n) {
    const lt = xml.indexOf('<', i);
    if (lt < 0) { const t = xml.slice(i); if (t) stack[stack.length - 1].text += unescapeXml(t); break; }
    if (lt > i) stack[stack.length - 1].text += unescapeXml(xml.slice(i, lt));
    const next = xml[lt + 1];
    if (next === undefined) return undefined;
    if (next === '!' || next === '?') return undefined;
    if (next === '/') {
      const gt = xml.indexOf('>', lt);
      if (gt < 0) return undefined;
      const top = stack.pop();
      if (!top || stack.length === 0 || top.name !== shortName(xml.slice(lt + 2, gt).trim())) return undefined;
      i = gt + 1;
      continue;
    }
    let j = lt + 1, quote = '';
    while (j < n) {
      const ch = xml[j];
      if (quote) { if (ch === quote) quote = ''; }
      else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') break;
      j++;
    }
    if (j >= n || quote) return undefined;
    let k = lt + 1;
    while (k < j) { const ch = xml[k]; if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '/' || ch === '>') break; k++; }
    if (k === lt + 1) return undefined;
    const selfClosing = xml[j - 1] === '/';
    const attrs = attrsLite(xml, k, selfClosing ? j - 1 : j);
    if (attrs === undefined) return undefined;
    const node: XmlNode = { name: shortName(xml.slice(lt + 1, k)), attrs, children: [], text: '' };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
    i = j + 1;
  }
  if (stack.length !== 1 || root.children.length !== 1) return undefined;
  return root.children[0];
}
