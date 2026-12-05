import { type XmlNode } from './xml.ts';
import { unescapeXml } from './xml-text.ts';
import { attrsLite, shortName } from './xml-scan-tag.ts';
/**
 * TASK 119: scanner a indici che produce lo stesso albero XmlNode di `parseXml` per
 * documenti ben formati. Restituisce undefined (il chiamante usa `parseXml`) per
 * ciò che lo scanner non interpreta: commenti, CDATA, istruzioni di elaborazione,
 * entità oltre quelle di unescapeXml, tag non corrispondenti o non terminati. È usato per
 * i milioni di frammenti riga/cella dei fogli grandi, dove la pipeline regex dominava
 * il tempo di importazione.
 */
export function parseXmlFast(xml: string): XmlNode | undefined {
  // Object.create(null) restituisce un dizionario non tipizzato; gli attributi XML sono stringhe.
  const root: XmlNode = {
    name: '',
    attrs: Object.create(null) as Record<string, string>,
    children: [],
    text: '',
  };
  const stack: XmlNode[] = [root];
  let i = 0;
  const n = xml.length;
  while (i < n) {
    const lt = xml.indexOf('<', i);
    if (lt < 0) {
      const t = xml.slice(i);
      if (t) stack[stack.length - 1].text += unescapeXml(t);
      break;
    }
    if (lt > i) stack[stack.length - 1].text += unescapeXml(xml.slice(i, lt));
    const next = xml[lt + 1];
    if (next === undefined) return undefined;
    if (next === '!' || next === '?') return undefined;
    if (next === '/') {
      const gt = xml.indexOf('>', lt);
      if (gt < 0) return undefined;
      const top = stack.pop();
      if (
        !top ||
        stack.length === 0 ||
        top.name !== shortName(xml.slice(lt + 2, gt).trim())
      )
        return undefined;
      i = gt + 1;
      continue;
    }
    let j = lt + 1,
      quote = '';
    while (j < n) {
      const ch = xml[j];
      if (quote) {
        if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '>') break;
      j++;
    }
    if (j >= n || quote) return undefined;
    let k = lt + 1;
    while (k < j) {
      const ch = xml[k];
      if (
        ch === ' ' ||
        ch === '\t' ||
        ch === '\n' ||
        ch === '\r' ||
        ch === '/' ||
        ch === '>'
      )
        break;
      k++;
    }
    if (k === lt + 1) return undefined;
    const selfClosing = xml[j - 1] === '/';
    const attrs = attrsLite(xml, k, selfClosing ? j - 1 : j);
    if (attrs === undefined) return undefined;
    const node: XmlNode = {
      name: shortName(xml.slice(lt + 1, k)),
      attrs,
      children: [],
      text: '',
    };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
    i = j + 1;
  }
  if (stack.length !== 1 || root.children.length !== 1) return undefined;
  return root.children[0];
}
