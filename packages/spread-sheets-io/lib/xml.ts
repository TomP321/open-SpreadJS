/** Small namespace-tolerant XML reader. Worksheet rows are scanned independently. */
export interface XmlNode { name: string; attrs: Record<string, string>; children: XmlNode[]; text: string }
const XML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;', '\r': '&#13;' };
export function escapeXml(value: unknown): string {
  const text = String(value ?? '');
  // TASK 119: one pass over a single alternation beats six sequential replaces (export profile).
  return /[&<>"'\r]/.test(text) ? text.replace(/[&<>"'\r]/g, (ch) => XML_ESCAPES[ch]) : text;
}
export function unescapeXml(text: string): string {
  if (text.indexOf('&') < 0) return text;
  return text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, name: string) => {
    if (name[0] === '#') { const n = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : +name.slice(1); return n <= 0x10ffff && n >= 0 && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '\ufffd'; }
    return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"} as Record<string,string>)[name] ?? _;
  });
}
export function attrs(text: string): Record<string, string> {
  const result: Record<string, string> = Object.create(null) as Record<string,string>;
  for (const m of text.matchAll(/([^\s=<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) result[m[1]] = unescapeXml(m[2] ?? m[3]);
  return result;
}
/** Attribute records of the tag text between `from` and `to` (no fragment copy). */
function attrsLite(text: string, from = 0, to = text.length): Record<string, string> | undefined {
  const result: Record<string, string> = Object.create(null) as Record<string, string>;
  let i = from;
  const n = to;
  while (i < n) {
    const ch = text[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { i++; continue; }
    const ns = i;
    while (i < n && text[i] !== '=' && text[i] !== ' ' && text[i] !== '\t' && text[i] !== '\n' && text[i] !== '\r') i++;
    if (i >= n || text[i] !== '=') return undefined;
    const name = text.slice(ns, i);
    i++;
    while (i < n && (text[i] === ' ' || text[i] === '\t')) i++;
    const q = text[i];
    if (q !== '"' && q !== "'") return undefined;
    const vs = i + 1;
    const ve = text.indexOf(q, vs);
    if (ve < 0) return undefined;
    result[name] = unescapeXml(text.slice(vs, ve));
    i = ve + 1;
  }
  return result;
}
const shortName = (name: string): string => { const ci = name.indexOf(':'); return ci < 0 ? name : name.slice(ci + 1); };
/**
 * TASK 119: index-based scanner producing the same XmlNode tree as `parseXml` for
 * well-formed documents. Returns undefined (the caller falls back to `parseXml`) for
 * anything the scanner will not guess at — comments, CDATA, processing instructions,
 * entities beyond unescapeXml's set, mismatched or unterminated tags. Used for the
 * millions of row/cell fragments of big worksheets, where the regex pipeline dominated
 * import time.
 */
export function parseXmlFast(xml: string): XmlNode | undefined {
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
/** One open tag at `lt` (`<name a="1" b='2'>` or `…/>`): short name, attributes and the index
 *  after the `>`. Undefined for anything malformed or a name/attribute set `attrsLite` rejects. */
interface OpenTag { name: string; attrs: Record<string, string>; end: number; selfClosing: boolean }
function openTag(text: string, lt: number): OpenTag | undefined {
  const n = text.length;
  let j = lt + 1, quote = '';
  while (j < n) {
    const ch = text[j];
    if (quote) { if (ch === quote) quote = ''; }
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '>') break;
    j++;
  }
  if (j >= n || quote) return undefined;
  let k = lt + 1;
  while (k < j) { const ch = text[k]; if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '/' || ch === '>') break; k++; }
  if (k === lt + 1) return undefined;
  const selfClosing = text[j - 1] === '/';
  const attrs = attrsLite(text, k, selfClosing ? j - 1 : j);
  if (attrs === undefined) return undefined;
  return { name: shortName(text.slice(lt + 1, k)), attrs, end: j + 1, selfClosing };
}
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
export function parseXml(xml: string): XmlNode {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('DTD is unsupported');
  const root: XmlNode = {name:'',attrs:{},children:[],text:''}, stack = [root];
  for (const m of xml.matchAll(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<([^>]+)>|([^<]+)/g)) {
    if (m[1] !== undefined) { stack[stack.length - 1].text += m[1]; continue; }
    if (m[3] !== undefined) { stack[stack.length - 1].text += unescapeXml(m[3]); continue; }
    const tag = m[2]; if (!tag) continue;
    if (tag[0] === '/') { const top = stack.pop(); if (stack.length === 0 || top?.name !== tag.slice(1).trim().split(':').pop()) throw new Error('Mismatched XML tag'); continue; }
    if (tag[0] === '!') throw new Error('Unsupported XML declaration');
    const full = tag.match(/^([^\s/]+)/)?.[1]; if (!full) throw new Error('Missing XML tag');
    const node: XmlNode = {name:full.split(':').pop()!,attrs:attrs(tag.slice(full.length)),children:[],text:''};
    stack[stack.length - 1].children.push(node);
    if (!tag.endsWith('/')) stack.push(node);
  }
  if (stack.length !== 1 || root.children.length !== 1) throw new Error('Incomplete XML');
  return root.children[0];
}
export function child(node: XmlNode | undefined, name: string): XmlNode | undefined { return node?.children.find(n => n.name === name); }
export function children(node: XmlNode | undefined, name: string): XmlNode[] { return node?.children.filter(n => n.name === name) ?? []; }
export function descendants(node: XmlNode | undefined, name: string): XmlNode[] { return node ? node.children.flatMap(n => [...(n.name === name ? [n] : []), ...descendants(n,name)]) : []; }
export function textOf(node: XmlNode | undefined): string { return node ? node.text + node.children.map(textOf).join('') : ''; }
export function tag(name: string, attributes: Record<string, unknown> = {}, body?: string): string {
  const a = Object.entries(attributes).filter(([,v]) => v !== undefined && v !== null).map(([k,v]) => ` ${k}="${escapeXml(typeof v === 'boolean' ? +v : v)}"`).join('');
  return body === undefined ? `<${name}${a}/>` : `<${name}${a}>${body}</${name}>`;
}
export const declaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export function* elements(xml: string, name: string): Generator<string> {
  const re = new RegExp(`<(?:[\\w.-]+:)?${name}(?=[\\s/>])[^>]*(?:/>|>[\\s\\S]*?</(?:[\\w.-]+:)?${name}\\s*>)`, 'g');
  for (const match of xml.matchAll(re)) yield match[0];
}
export function section(xml: string, name: string): string { return elements(xml,name).next().value ?? ''; }
