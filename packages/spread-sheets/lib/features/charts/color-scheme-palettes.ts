/** The trial's default chart palette (accent 1..6 with fixed tint ladder steps). */
export const DEFAULT_COLOR_LIST: string[] = (() => {
  const out: string[] = [];
  for (let a = 1; a <= 6; a++) out.push(`accent ${a} 0`);
  for (const tint of [-40, 20, -20, 40, -50, 30, -30, 50])
    for (let a = 1; a <= 6; a++) out.push(`accent ${a} ${tint}`);
  return out;
})();

const ACCENTS = [1, 2, 3, 4, 5, 6];
const repeat = (tints: number[], accents: number[]): string[] =>
  tints.flatMap((tint) => accents.map((a) => `accent ${a} ${tint}`));

export const COLOR_SCHEMES: Record<string, [number, string[]]> = {
  colorfulPalette1: [
    0,
    repeat([0, -40, 20, -20, 40, -50, 30, -30, 50], ACCENTS),
  ],
  colorfulPalette2: [
    0,
    repeat([0, -40, 20, -20, 40, -50, 30, -30, 50], [1, 3, 5]),
  ],
  colorfulPalette3: [
    0,
    repeat([0, -40, 20, -20, 40, -50, 30, -30, 50], [2, 4, 6]),
  ],
  colorfulPalette4: [
    0,
    repeat([0, -40, 20, -20, 40, -50, 30, -30, 50], [6, 5, 4]),
  ],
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
      'text 1 19',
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
 * Tuple delle palette predefinite dei grafici: un numero ColorRule associato ai token
 * dei colori del tema. Passa una palette a charts.add o chart.colorScheme; copia la lista
 * prima di personalizzarla perché i membri statici condividono array modificabili.
 * @example
 * chart.colorScheme(GC.Spread.Sheets.Charts.ColorSchemes.monochromaticPalette1);
 */
export class ColorSchemes {
  public static colorfulPalette1 = COLOR_SCHEMES.colorfulPalette1;
  public static colorfulPalette2 = COLOR_SCHEMES.colorfulPalette2;
  public static colorfulPalette3 = COLOR_SCHEMES.colorfulPalette3;
  public static colorfulPalette4 = COLOR_SCHEMES.colorfulPalette4;
  public static monochromaticPalette1 = COLOR_SCHEMES.monochromaticPalette1;
  public static monochromaticPalette2 = COLOR_SCHEMES.monochromaticPalette2;
  public static monochromaticPalette3 = COLOR_SCHEMES.monochromaticPalette3;
  public static monochromaticPalette4 = COLOR_SCHEMES.monochromaticPalette4;
  public static monochromaticPalette5 = COLOR_SCHEMES.monochromaticPalette5;
  public static monochromaticPalette6 = COLOR_SCHEMES.monochromaticPalette6;
  public static monochromaticPalette7 = COLOR_SCHEMES.monochromaticPalette7;
  public static monochromaticPalette8 = COLOR_SCHEMES.monochromaticPalette8;
  public static monochromaticPalette9 = COLOR_SCHEMES.monochromaticPalette9;
  public static monochromaticPalette10 = COLOR_SCHEMES.monochromaticPalette10;
  public static monochromaticPalette11 = COLOR_SCHEMES.monochromaticPalette11;
  public static monochromaticPalette12 = COLOR_SCHEMES.monochromaticPalette12;
  public static monochromaticPalette13 = COLOR_SCHEMES.monochromaticPalette13;
}
