import { type XmlNode } from './xml.ts';
import { unescapeXml } from './xml-text.ts';
import { attrsLite, shortName, openTag } from './xml-scan-tag.ts';
/**
 * TASK 119: the row reader for a worksheet's `<sheetData>` — the same XmlNode `parseXmlFast`
 * answers for `<row …><c …><v>…</v><f …>…</f></c></row>`, built in one pass without the
 * generic tree machinery (no per-fragment re-scan, no node for text-only children) and without
 * an allocation per scanned tag: the cell tag — the one a million cells hit — is read by the
 * inlined loop below, which writes the attributes it needs straight into the attribute record.
 * Returns undefined for anything outside that shape (other children than `c` in the row, `is`/
 * inline strings or nested elements in a cell, stray text, trailing junk), and the caller falls
 * back to `parseXmlFast`/`parseXml` for the row.
 */
export function scanRowXml(xml: string): XmlNode | undefined {
  const head = openTag(xml, 0);
  if (!head || head.name !== 'row') return undefined;
  const row: XmlNode = { name: head.name, attrs: head.attrs, children: [], text: '' };
  if (head.selfClosing) return row;
  const n = xml.length;
  let i = head.end;
  for (;;) {
    const lt = xml.indexOf('<', i);
    if (lt < 0) return undefined;
    for (let k = i; k < lt; k++) { const ch = xml[k]; if (ch !== ' ' && ch !== '\t' && ch !== '\n' && ch !== '\r') return undefined; }
    const next = xml[lt + 1];
    if (next === '/') {
      const gt = xml.indexOf('>', lt);
      if (gt < 0 || shortName(xml.slice(lt + 2, gt).trim()) !== 'row' || gt + 1 !== n) return undefined;
      return row;
    }
    if (next === '!' || next === '?') return undefined;
    // --- `<c r="B5" s="12" t="s">` / `<c/>`: read in place (attributes are copied per name) ---
    let j = lt + 1, quote = '', name = '';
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
    const colon = xml.indexOf(':', lt + 1);
    name = colon > 0 && colon < k ? xml.slice(colon + 1, k) : xml.slice(lt + 1, k);
    if (name !== 'c') return undefined;
    const selfClosing = xml[j - 1] === '/';
    const attrs = attrsLite(xml, k, selfClosing ? j - 1 : j);
    if (attrs === undefined) return undefined;
    const node: XmlNode = { name: 'c', attrs, children: [], text: '' };
    row.children.push(node);
    if (selfClosing) { i = j + 1; continue; }
    let p = j + 1;
    for (;;) {
      const clt = xml.indexOf('<', p);
      if (clt < 0) return undefined;
      for (let q = p; q < clt; q++) { const ch = xml[q]; if (ch !== ' ' && ch !== '\t' && ch !== '\n' && ch !== '\r') return undefined; }
      if (xml[clt + 1] === '/') {
        const gt = xml.indexOf('>', clt);
        if (gt < 0 || shortName(xml.slice(clt + 2, gt).trim()) !== 'c') return undefined;
        p = gt + 1;
        break;
      }
      const kid = openTag(xml, clt);
      if (!kid || (kid.name !== 'v' && kid.name !== 'f')) return undefined;
      if (kid.selfClosing) { node.children.push({ name: kid.name, attrs: kid.attrs, children: [], text: '' }); p = kid.end; continue; }
      // the matching `</v>`/`</f>` in place: anything else (a nested element, an unterminated or
      // mismatched tag, no closing tag at all) falls back to the generic reader.
      const klt = xml.indexOf('<', kid.end);
      if (klt < 0 || xml[klt + 1] !== '/') return undefined;
      const kgt = xml.indexOf('>', klt);
      if (kgt < 0 || shortName(xml.slice(klt + 2, kgt).trim()) !== kid.name) return undefined;
      node.children.push({ name: kid.name, attrs: kid.attrs, children: [], text: unescapeXml(xml.slice(kid.end, klt)) });
      p = kgt + 1;
    }
    i = p;
  }
}
