const NAMED_COLORS: Record<string, string> = {
  black: '#000000',
  silver: '#c0c0c0',
  gray: '#808080',
  grey: '#808080',
  white: '#ffffff',
  maroon: '#800000',
  red: '#ff0000',
  purple: '#800080',
  fuchsia: '#ff00ff',
  green: '#008000',
  lime: '#00ff00',
  olive: '#808000',
  yellow: '#ffff00',
  navy: '#000080',
  blue: '#0000ff',
  teal: '#008080',
  aqua: '#00ffff',
};

/**
 * A CSS colour becomes `rgb(r, g, b)` — measured on the trial, which stores `color:red` as
 * `rgb(255, 0, 0)` and `background:#00ff00` as `rgb(0, 255, 0)`. A `<font color=…>` ATTRIBUTE is
 * different: the trial keeps its text verbatim (`#ff0000` stays `#ff0000`), see `fontTagColor`.
 */
export function toRgb(value: string): string {
  const text = value.trim().toLowerCase();
  const named = NAMED_COLORS[text];
  const hex = (named ?? text).match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (hex) {
    const digits =
      hex[1].length === 3
        ? hex[1]
            .split('')
            .map((d) => d + d)
            .join('')
        : hex[1];
    return `rgb(${parseInt(digits.slice(0, 2), 16)}, ${parseInt(digits.slice(2, 4), 16)}, ${parseInt(digits.slice(4, 6), 16)})`;
  }
  const rgb = text.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = rgb[1].split(',').map((part) => Number(part.trim()));
    if (
      parts.length >= 3 &&
      parts.slice(0, 3).every((part) => Number.isFinite(part))
    )
      return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
  }
  return text;
}

/**
 * The `<font color="#ff0000">` Excel writes for a coloured run wins over the cell's own colour.
 * Its text goes in VERBATIM (measured: `foreColor: "#ff0000"`, not normalised like a CSS colour).
 */
export function fontTagColor(cell: Element): string | undefined {
  for (const font of cell.querySelectorAll('font[color]')) {
    const color = font.getAttribute('color');
    if (color) return color.trim();
  }
  return undefined;
}
