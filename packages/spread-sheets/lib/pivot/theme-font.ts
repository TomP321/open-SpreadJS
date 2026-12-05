/** Splits a CSS font shorthand into the parts the style object exposes. */
export function parseFont(value: string): {
  style?: string;
  weight?: string;
  size?: string;
  family?: string;
} {
  const out: {
    style?: string;
    weight?: string;
    size?: string;
    family?: string;
  } = {};
  const tokens = String(value ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  let index = 0;
  fontParts: while (index < tokens.length) {
    const token = tokens[index]!.toLowerCase();
    switch (token) {
      case 'italic':
      case 'oblique':
        out.style = tokens[index];
        break;
      case 'bold':
      case 'bolder':
      case 'lighter':
        out.weight = tokens[index];
        break;
      default:
        if (
          /^[0-9.]+(px|pt|em|%)$/.test(token) ||
          /^x-?(small|large|xx-large)$/.test(token)
        ) {
          out.size = tokens[index];
          index++;
        }
        // Size or family starts here; the remaining tokens form the family.
        break fontParts;
    }
    index++;
  }
  const rest = tokens.slice(index).join(' ');
  if (rest) out.family = rest;
  return out;
}
