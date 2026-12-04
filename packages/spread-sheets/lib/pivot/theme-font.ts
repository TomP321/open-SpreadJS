/** Splits a CSS font shorthand into the parts the style object exposes. */
export function parseFont(value: string): { style?: string; weight?: string; size?: string; family?: string } {
  const out: { style?: string; weight?: string; size?: string; family?: string } = {};
  const tokens = String(value ?? '').trim().split(/\s+/).filter(Boolean);
  let index = 0;
  while (index < tokens.length) {
    const token = tokens[index]!.toLowerCase();
    if (token === 'italic' || token === 'oblique') out.style = tokens[index];
    else if (token === 'bold' || token === 'bolder' || token === 'lighter') out.weight = tokens[index];
    else if (/^[0-9.]+(px|pt|em|%)$/.test(token) || /^x-?(small|large|xx-large)$/.test(token)) { out.size = tokens[index]; index++; break; }
    else break;
    index++;
  }
  const rest = tokens.slice(index).join(' ');
  if (rest) out.family = rest;
  return out;
}
