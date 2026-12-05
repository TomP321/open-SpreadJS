import { activeSheet } from '../commands/base.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { tabSwatchColor, tabThemeBases } from '../ribbon/colors.ts';

/**
 * Change Colors palettes written in the core's own colour-token language
 * (`accent N tint`), so `chart.colorScheme()` feeds the palette straight into
 * the renderer's token resolver.
 */
const accents = [1, 2, 3, 4, 5, 6];
const ladder = (tints: number[], picks: number[]): string[] =>
  tints.flatMap((tint) => picks.map((accent) => `accent ${accent} ${tint}`));
export const chartColorPalettes: Record<string, [number, string[]]> = {
  colorfulPalette1: [0, ladder([0, -40, 20, -20, 40, -50], accents)],
  colorfulPalette2: [0, ladder([0, -40, 20, -20, 40, -50], [1, 3, 5])],
  colorfulPalette3: [0, ladder([0, -40, 20, -20, 40, -50], [2, 4, 6])],
  colorfulPalette4: [0, ladder([0, -40, 20, -20, 40, -50], [6, 5, 4])],
  monochromaticPalette1: [1, ['accent 1']],
  monochromaticPalette2: [1, ['accent 2']],
  monochromaticPalette3: [1, ['accent 3']],
  monochromaticPalette4: [1, ['accent 4']],
  monochromaticPalette5: [1, ['accent 5']],
  monochromaticPalette6: [1, ['accent 6']],
  monochromaticPalette7: [
    0,
    [
      'text 1 11',
      'text 1 44',
      'text 1 25',
      'text 1 1',
      'text 1 70',
      'text 1 40',
    ],
  ],
  monochromaticPalette8: [3, ['accent 1']],
  monochromaticPalette9: [3, ['accent 2']],
  monochromaticPalette10: [3, ['accent 3']],
  monochromaticPalette11: [3, ['accent 4']],
  monochromaticPalette12: [3, ['accent 5']],
  monochromaticPalette13: [3, ['accent 6']],
};

/**
 * The first six swatch colors of one Change Colors palette, resolved from the
 * token language (`accent N tint`) through the theme table — the Change Colors
 * rows paint them as their color strips (ribbon menu renderer).
 */
export function paletteStripColors(d: Designer, key: string): string[] {
  const palette = chartColorPalettes[key];
  const bases = tabThemeBases(activeSheet(d));
  const columns: Record<string, number> = {
    'background 1': 0,
    'text 1': 1,
    'background 2': 2,
    'text 2': 3,
  };
  const resolve = (token: string, tint = 0): string => {
    const tinted =
      /^(background 1|text 1|background 2|text 2|accent \d)\s+(-?\d+)$/.exec(
        token,
      );
    if (tinted) {
      const accent = /^accent (\d)$/.exec(tinted[1]);
      const column = accent
        ? 4 + Number(accent[1]) - 1
        : (columns[tinted[1]] ?? 1);
      return tabSwatchColor(bases, column, Number(tinted[2]) + tint);
    }
    const accent = /^accent (\d)$/.exec(token);
    if (accent) return tabSwatchColor(bases, 4 + Number(accent[1]) - 1, tint);
    const column = token in columns ? columns[token] : 1;
    return tabSwatchColor(bases, column, tint);
  };
  const tokens = palette?.[1] ?? [];
  const out = tokens.slice(0, 6).map((token) => resolve(token));
  // Single-token palettes are monochrome GRADIENTS: the trial row paints six
  // bands of the same accent from tinted to shaded (tips "…gradient, dark to light").
  if (tokens.length === 1 && out.length) {
    const ladder = [-50, -25, 0, 20, 40, 60];
    return ladder.map((tint) => resolve(tokens[0], tint));
  }
  return out;
}
