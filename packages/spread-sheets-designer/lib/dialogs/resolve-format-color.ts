/** The Office palette our Fill/Font pickers offer (own values, matching the dialog). */
const OFFICE_PALETTE: Record<string, string> = {
  'Background 1': '#ffffff',
  'Text 1': '#000000',
  'Background 2': '#e7e6e6',
  'Text 2': '#44546a',
  'Accent 1': '#5b9bd5',
  'Accent 2': '#ed7d31',
  'Accent 3': '#a5a5a5',
  'Accent 4': '#ffc000',
  'Accent 5': '#4472c4',
  'Accent 6': '#70ad47',
  red: '#ff0000',
  black: '#000000',
  white: '#ffffff',
  yellow: '#ffff00',
  'light green': '#92d050',
  lightblue: '#00b0f0',
  'dark red': '#c00000',
  purple: '#7030a0',
};

/** A CSS colour for a dialog colour token (hex passes through, names resolve). */
export function resolveColor(name: string): string | undefined {
  if (!name) return undefined;
  if (
    /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(name) ||
    /^(rgb|rgba|hsl)\(/i.test(name)
  )
    return name;
  const direct = OFFICE_PALETTE[name];
  if (direct) return direct;
  // Theme tints like `Accent 1 80` / `Text 1 50`: blend the base with white/black.
  const match = /^(Background \d|Text \d|Accent \d)(?: (-?\d+))?$/.exec(name);
  if (!match) return undefined;
  const base = OFFICE_PALETTE[match[1]];
  if (!base) return undefined;
  if (!match[2]) return base;
  const tint = Number(match[2]);
  const from = (hex: string): number[] =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = tint >= 0 ? 0xffffff : 0x000000;
  const weight = Math.min(0.95, Math.abs(tint) / 100);
  const rgb = from(base).map((c, i) =>
    Math.round(c * (1 - weight) + ((mix >> (16 - i * 8)) & 0xff) * weight),
  );
  return `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}
