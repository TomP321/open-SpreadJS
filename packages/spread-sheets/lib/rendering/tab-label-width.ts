/**
 * Width of one sheet-tab cell (TASK 56 `t56-tabs` probe).
 *
 * The trial sizes tabs from its own glyph metrics, not from the host font: renaming the single sheet
 * and reading the tab's hit rectangle through the public `Spread.hitTest` gives 'Sheet1'..'Sheet9' 62,
 * 'Sheet10'..'Sheet12' 68, 'Sheet 1'..'Sheet 9' 65, 'Sheet 10'/'Sheet 12' 72, 'Sheet' 55, 'Shee' 51,
 * 'Overview' 79, 'Details' 63, 'Values' 61, 'Model' 60 (probe data `.probe/t56/tab-data.mjs`,
 * `.probe/t56/tab-pairs.mjs`; staircase probes of repeated glyphs 'aaaa'..'aaaaaaaaaa' etc. give the
 * per-glyph advances, the two-letter probe gives the pair corrections).
 *
 * Advance table: the trial's own glyph advances (probe staircases 'aaaa'..'aaaaaaaaaa',
 * '00'..'0000000000', …), plus the measured pair corrections for the kerning capital families
 * T/V/W/Y. Padding 24.6 with whole-pixel truncation reproduces every sheet name measured on the
 * trial. A name containing a glyph the probe did not cover falls back to local `measureText` metrics.
 * The trial is not perfectly additive for a few cases ('Sheet 11' measures 71, a repeated '1' staircase
 * is narrower than a single '1'), which is recorded in docs/STATUS.md instead of being hidden.
 */
const TAB_ADVANCES: Record<string, number> = {
  ' ': 3.3,
  '0': 6.66,
  '1': 6.66,
  '2': 6.66,
  '3': 6.66,
  '4': 6.66,
  '5': 6.66,
  '6': 6.66,
  '7': 6.66,
  '8': 6.66,
  '9': 6.66,
  a: 6.66,
  b: 7.4,
  c: 5.86,
  d: 7.36,
  e: 5.86,
  f: 4.36,
  g: 6.66,
  h: 7.36,
  i: 3.66,
  j: 4.36,
  k: 7.36,
  l: 3.66,
  m: 11.09,
  n: 7.36,
  o: 6.66,
  p: 7.36,
  q: 7.36,
  r: 5.86,
  s: 5.16,
  t: 4.36,
  u: 7.36,
  v: 6.66,
  w: 9.57,
  x: 6.66,
  y: 6.66,
  z: 5.86,
  A: 9.57,
  B: 8.82,
  C: 9.57,
  D: 9.57,
  E: 8.82,
  F: 8.07,
  G: 10.37,
  H: 10.37,
  I: 5.16,
  J: 6.66,
  K: 10.37,
  L: 8.82,
  M: 12.43,
  N: 9.57,
  O: 10.37,
  P: 8.07,
  Q: 10.37,
  R: 9.57,
  S: 7.36,
  T: 8.82,
  U: 9.57,
  V: 9.57,
  W: 13.32,
  X: 9.57,
  Y: 9.57,
  Z: 8.82,
};
const TAB_PADDING = 24.6;
/** Pair corrections measured on the trial (two-letter sheet names 'Ta'..'Rd'); only the negative
 * kernings that the trial applies consistently for the T/V/W/Y capital families are used. */
const TAB_PAIRS: Record<string, number> = {
  Ta: -1,
  Te: -1,
  Ti: -1,
  To: -1,
  Tu: -1,
  Ty: -1,
  Tc: -1,
  Tt: -1,
  Tr: -1,
  Ts: -1,
  Td: -1,
  Va: -1,
  Ve: -1,
  Vi: -1,
  Vo: -1,
  Vu: -1,
  Vy: -1,
  Vc: -1,
  Vt: -1,
  Vr: -1,
  Vs: -1,
  Vd: -1,
  Ya: -1,
  Ye: -1,
  Yi: -1,
  Yo: -1,
  Yu: -1,
  Yy: -1,
  Yc: -1,
  Yt: -1,
  Yr: -1,
  Ys: -1,
  Yd: -1,
  Wa: -1,
  We: -1,
  Wi: -1,
  Wo: -1,
  Wu: -1,
  Wy: -1,
  Wc: -1,
  Wt: -1,
  Wr: -1,
  Ws: -1,
  Wd: -1,
};
let tabContext: CanvasRenderingContext2D | undefined;
export function sheetTabLabelWidth(name: string): number {
  let total = TAB_PADDING;
  for (let i = 0; i < name.length; i++) {
    const advance = TAB_ADVANCES[name[i]];
    if (advance === undefined) {
      // Glyph the probe did not cover: fall back to the local font metrics with the old constant.
      if (!tabContext) {
        const context = document.createElement('canvas').getContext('2d');
        if (!context) return Math.max(24, Math.floor(total));
        tabContext = context;
        tabContext.font = '10pt "Segoe UI"';
      }
      return Math.floor(tabContext.measureText(name).width + 26);
    }
    total += advance;
    if (i) total += TAB_PAIRS[name.slice(i - 1, i + 1)] ?? 0;
  }
  return Math.floor(total + 1e-9);
}
