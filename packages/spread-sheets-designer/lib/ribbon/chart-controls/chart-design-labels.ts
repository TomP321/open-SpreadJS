import {
  chartColorPalettes,
  chartStylePresets,
} from '../../contextual-actions.ts';

/**
 * Tooltip lines of the gallery items, transcribed from the running reference UI
 * (`.probe/t74/measure36.mjs`: each tile's `title` attribute as shown on screen).
 * A Quick Layout tile names every element the layout switches on, a Chart Styles
 * tile shows only its number, and a Change Colors row names its six bands.
 * The wording is ours; the element names are the ones our presets write.
 */
export const quickLayoutTooltips = [
  'Layout1\nChart Title\nLegend(Right)\nHorizontal Axis\nVertical Axis\nMajor Gridlines',
  'Layout2\nChart Title\nLegend(Top)\nHorizontal Axis',
  'Layout3\nChart Title\nLegend(Bottom)\nHorizontal Axis\nVertical Axis\nMajor Gridlines',
  'Layout4\nLegend(Bottom)\nDataLabels(Outside End)\nHorizontal Axis\nVertical Axis',
  'Layout5\nChart Title\nVertical Axis Title\nDataLabels(Outside End)\nHorizontal Axis\nVertical Axis\nMajor Gridlines',
  'Layout6\nLegend(Right)\nHorizontal Axis Title\nVertical Axis Title\nHorizontal Axis\nVertical Axis\nMajor Gridlines\nMinor Gridlines',
  'Layout7\nChart Title\nHorizontal Axis Title\nVertical Axis Title\nHorizontal Axis\nVertical Axis',
  'Layout8\nChart Title\nLegend(Right)\nHorizontal Axis Title\nVertical Axis Title\nHorizontal Axis\nVertical Axis\nMajor Gridlines',
  'Layout9\nChart Title\nLegend(Right)\nDataLabels(Inside End)\nHorizontal Axis\nVertical Axis\nMajor Gridlines',
  'Layout10\nLegend(Right)\nHorizontal Axis\nVertical Axis\nMajor Gridlines',
];

/** Chart Styles tile labels — the trial names them style1..style6 (`.probe/t74/measure36`). */
export const chartStyleTooltips = chartStylePresets.map(
  (_, index) => `style${index + 1}`,
);

/** One Change Colors row label: "Colorful Palette 4" plus the names of its bands. */
export function colorPaletteLabel(
  sectionTitle: string,
  paletteKey: string,
  index: number,
): string {
  return `${sectionTitle} Palette ${index + 1}\n${paletteHint(paletteKey)}`;
}

/** The six theme accents in the order the default workbook lists them. */
const ACCENT_NAMES = ['Blue', 'Orange', 'Gray', 'Gold', 'Blue', 'Green'];
const GRAY_NAMES = [
  'Dark Gray',
  'Light Gray',
  'Gray',
  'Dark Gray',
  'Light Gray',
  'Gray',
];

function tokenName(token: string): string {
  const tinted = /^(accent \d|text 1)\s+(-?\d+)$/.exec(token);
  const base = tinted ? tinted[1] : token;
  const tint = Number(tinted?.[2] ?? 0);
  const accent = /^accent (\d)$/.exec(base);
  const name = accent ? ACCENT_NAMES[Number(accent[1]) - 1] : 'Gray';
  if (tint < 0) return `Dark ${name}`;
  if (tint > 0) return `Light ${name}`;
  return name;
}

/** Second tooltip line of a Change Colors row: the names of its six bands. */
function paletteHint(key: string): string {
  const palette = chartColorPalettes[key];
  if (!palette) return '';
  const tokens = palette[1];
  if (tokens.length === 1) {
    const ramp = palette[0] === 3 ? 'light to dark' : 'dark to light';
    return `${tokenName(tokens[0])} gradient, ${ramp}`;
  }
  const bands = tokens.slice(0, 6).map(tokenName);
  return bands.every((name) => /Gray/.test(name))
    ? GRAY_NAMES.join(', ')
    : bands.join(', ');
}
