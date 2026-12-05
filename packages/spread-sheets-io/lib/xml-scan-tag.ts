import { unescapeXml } from './xml-text.ts';
/** Record di attributi dal testo del tag tra `from` e `to` (senza copiare il frammento). */
export function attrsLite(
  text: string,
  from = 0,
  to = text.length,
): Record<string, string> | undefined {
  // Object.create(null) non ha un tipo di ritorno preciso per dizionari nella libreria standard.
  const result: Record<string, string> = Object.create(null) as Record<
    string,
    string
  >;
  let i = from;
  const n = to;
  while (i < n) {
    const ch = text[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }
    const ns = i;
    while (
      i < n &&
      text[i] !== '=' &&
      text[i] !== ' ' &&
      text[i] !== '\t' &&
      text[i] !== '\n' &&
      text[i] !== '\r'
    )
      i++;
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
export const shortName = (name: string): string => {
  const ci = name.indexOf(':');
  return ci < 0 ? name : name.slice(ci + 1);
};
/** Un tag di apertura in `lt` (`<name a="1" b='2'>` o `…/>`): nome breve, attributi e indice
 *  dopo `>`. Undefined per struttura non valida o nome/attributi rifiutati da `attrsLite`. */
interface OpenTag {
  name: string;
  attrs: Record<string, string>;
  end: number;
  selfClosing: boolean;
}
export function openTag(text: string, lt: number): OpenTag | undefined {
  const n = text.length;
  let j = lt + 1,
    quote = '';
  while (j < n) {
    const ch = text[j];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '>') break;
    j++;
  }
  if (j >= n || quote) return undefined;
  let k = lt + 1;
  while (k < j) {
    const ch = text[k];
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
  const selfClosing = text[j - 1] === '/';
  const attrs = attrsLite(text, k, selfClosing ? j - 1 : j);
  if (attrs === undefined) return undefined;
  return {
    name: shortName(text.slice(lt + 1, k)),
    attrs,
    end: j + 1,
    selfClosing,
  };
}
