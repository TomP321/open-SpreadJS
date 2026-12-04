const QUOTED = /^['"](.*)['"]$/;
/** `'Segoe UI'` -> `"'Segoe UI'"`; a double-quoted name becomes single-quoted like the trial, and
 *  quoted names and comma lists are otherwise left as written. */
const quotedFamilies = new Map<string, string>();
export function quoteFontFamily(family: string): string {
  const hit = quotedFamilies.get(family);
  if (hit !== undefined) return hit;
  const out = quoteFontFamilyUncached(family);
  if (quotedFamilies.size > 4096) quotedFamilies.clear();
  quotedFamilies.set(family, out);
  return out;
}
function quoteFontFamilyUncached(family: string): string {
  return family
    .split(',')
    .map((part) => {
      const text = part.trim();
      if (!text) return text;
      const double = /^"(.*)"$/.exec(text);
      if (double) return `'${double[1]}'`;
      return !QUOTED.test(text) && /\s/.test(text) ? `'${text}'` : text;
    })
    .join(', ');
}
