export function createBaselineOffset(
  typoAscender: number,
  typoDescender: number,
  ascender: number,
  descender: number,
  unitsPerEm: number,
) {
  /** Blink's LayoutUnit quantization: round to the nearest 1/64 (round-half-even there, half-up here). */
  const snap = (value: number): number => Math.round(value * 64) / 64;
  /**
   * The offset from canvas `fillText`'s `y` down to the alphabetic baseline,
   * reproducing Blink's `TextMetrics::GetFontBaseline` +
   * `SimpleFontData::NormalizedTypoAscentAndDescent`: use `OS/2`
   * sTypoAscender/sTypoDescender (hhea as Blink's fallback), scale them so
   * their sum is exactly one em keeping the ratio, and quantize through
   * LayoutUnit (1/64 px) like the browser does. Verified against Chromium by
   * measuring the ink edge of 'H' at 1000px for many font files.
   */
  const baselineOffset = (
    sizePx: number,
    kind: 'top' | 'middle' | 'bottom',
  ): number => {
    const useTypo =
      typoAscender > 0 &&
      typoAscender + -typoDescender > 0 &&
      typoAscender <= typoAscender - typoDescender;
    const asc = useTypo ? typoAscender : ascender;
    const desc = useTypo ? -typoDescender : -descender;
    const em = snap(sizePx);
    const height = asc + desc;
    let a: number;
    let d: number;
    if (height > 0 && asc >= 0 && asc <= height) {
      a = snap((asc * em) / height);
      d = snap(em) - a;
    } else {
      a = snap((asc * em) / unitsPerEm);
      d = snap((-desc * em) / unitsPerEm);
    }
    if (kind === 'top') return a;
    return kind === 'middle' ? (a - d) / 2 : -d;
  };
  return baselineOffset;
}
