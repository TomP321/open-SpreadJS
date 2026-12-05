import React from 'react';
import { P, line, rect, hair, g } from './primitives.tsx';

export function registerNumberMenuRefinements(
  icons: Record<string, React.ReactNode>,
): void {
  /* Number Format combo menu (16px, DPR3 crops 2026-12-02).
   * General: official = blue open ring (gap in the lower-right quadrant) + a dark-gray L-shaped
   * clock hand + gray "123" sitting in the gap. "123" set from Carlito outlines (glyph generator). */
  const G153_123G =
    'M9.57 25.39L11.58 25.39L11.58 18.87Q11.58 18.59 11.6 18.28L9.96 19.72Q9.79 19.87 9.62 19.82Q9.46 19.77 9.39 19.67L9 19.14L11.81 16.65L12.81 16.65L12.81 25.39L14.65 25.39L14.65 26.33L9.57 26.33ZM16 26.33ZM19.28 16.57Q19.89 16.57 20.41 16.75Q20.94 16.93 21.32 17.28Q21.7 17.63 21.92 18.12Q22.13 18.62 22.13 19.26Q22.13 19.8 21.98 20.26Q21.82 20.72 21.55 21.14Q21.28 21.56 20.93 21.96Q20.58 22.36 20.19 22.76L17.71 25.34Q17.99 25.26 18.27 25.21Q18.56 25.17 18.81 25.17L21.88 25.17Q22.07 25.17 22.19 25.28Q22.31 25.4 22.31 25.59L22.31 26.33L16 26.33L16 25.91Q16 25.79 16.05 25.64Q16.1 25.5 16.23 25.38L19.22 22.3Q19.6 21.91 19.9 21.55Q20.21 21.19 20.42 20.82Q20.63 20.46 20.75 20.09Q20.87 19.71 20.87 19.29Q20.87 18.87 20.74 18.56Q20.61 18.24 20.39 18.03Q20.17 17.82 19.87 17.72Q19.57 17.62 19.22 17.62Q18.87 17.62 18.58 17.72Q18.28 17.83 18.06 18.02Q17.83 18.21 17.67 18.47Q17.51 18.73 17.43 19.04Q17.37 19.29 17.23 19.36Q17.09 19.44 16.83 19.4L16.19 19.3Q16.28 18.63 16.55 18.12Q16.82 17.61 17.22 17.27Q17.62 16.92 18.15 16.74Q18.67 16.57 19.28 16.57ZM23.65 26.33ZM27.03 16.57Q27.63 16.57 28.14 16.74Q28.65 16.92 29.02 17.24Q29.38 17.57 29.58 18.02Q29.79 18.48 29.79 19.04Q29.79 19.5 29.67 19.86Q29.56 20.22 29.35 20.49Q29.13 20.76 28.83 20.95Q28.53 21.14 28.16 21.25Q29.07 21.5 29.54 22.09Q30 22.67 30 23.55Q30 24.22 29.75 24.75Q29.5 25.29 29.07 25.66Q28.64 26.04 28.07 26.23Q27.5 26.43 26.85 26.43Q26.1 26.43 25.57 26.25Q25.04 26.06 24.67 25.72Q24.29 25.38 24.05 24.93Q23.81 24.47 23.65 23.93L24.18 23.7Q24.39 23.61 24.58 23.65Q24.78 23.69 24.87 23.87Q24.95 24.06 25.08 24.32Q25.21 24.58 25.43 24.82Q25.65 25.06 25.99 25.22Q26.33 25.39 26.83 25.39Q27.32 25.39 27.68 25.22Q28.04 25.06 28.28 24.8Q28.52 24.54 28.64 24.22Q28.77 23.9 28.77 23.59Q28.77 23.21 28.67 22.88Q28.58 22.55 28.31 22.32Q28.05 22.09 27.58 21.96Q27.11 21.83 26.38 21.83L26.38 20.94Q26.98 20.93 27.4 20.8Q27.82 20.67 28.08 20.45Q28.35 20.23 28.46 19.92Q28.58 19.62 28.58 19.25Q28.58 18.84 28.46 18.53Q28.34 18.23 28.12 18.02Q27.91 17.82 27.61 17.72Q27.31 17.62 26.96 17.62Q26.61 17.62 26.32 17.72Q26.03 17.83 25.8 18.02Q25.57 18.21 25.41 18.47Q25.25 18.73 25.17 19.04Q25.12 19.29 24.97 19.36Q24.83 19.44 24.57 19.4L23.93 19.3Q24.02 18.63 24.29 18.12Q24.55 17.61 24.96 17.27Q25.37 16.92 25.89 16.74Q26.42 16.57 27.03 16.57Z';
  icons['number-format-general'] = (
    <>
      <path
        d="M27 9.5a11.5 11.5 0 1 0 3 9"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      {line('M16 7.5v8h5.5', P.ink, 2.4, 'square')}
      <path d={G153_123G} fill={P.ink} />
    </>
  );
  /* Currency / Accounting (official DPR3 crops): a gray card frame open at its lower-right, a blue
   * money glyph inside and a gold coin stack (three coins, white gaps) overlapping the opening. */
  const coinStack153 = (cx: number, cy: number, r: number) => (
    <>
      <path
        d={`M${cx - r} ${cy}v5c0 2.2 ${r * 0.9} 4 ${r} 4s${r} -1.8 ${r} -4v-5`}
        fill="#ef9c12"
        stroke="#e8940f"
        strokeWidth={1.2}
      />
      {line(
        `M${cx - r + 0.4} ${cy + 3}h${2 * r - 0.8}M${cx - r + 1} ${cy + 6}h${2 * r - 2}`,
        P.white,
        1.5,
        'butt',
      )}
      <ellipse
        cx={cx}
        cy={cy}
        rx={r}
        ry={r * 0.5}
        fill="#f8c44c"
        stroke="#e8940f"
        strokeWidth={1.2}
      />
    </>
  );
  icons['number-format-currency'] = (
    <>
      {line('M18 28H3V4h26v13', '#595959', 2.4, 'square')}
      <path
        d="M21 8.6c-1-1.3-2.9-2-5-2-3 0-5 1.6-5 3.8 0 4.4 10 2.5 10 7.2 0 2.6-2.4 4.2-5.6 4.2-2.6 0-4.7-.8-5.9-2.4"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {line('M15.5 4.5v17', P.blue, 2, 'butt')}
      {coinStack153(22.5, 19.5, 8)}
    </>
  );
  icons['number-format-accounting'] = (
    <>
      {line('M20 28H3V4h26v12', '#595959', 2.4, 'square')}
      <rect x={6.5} y={6.5} width={16} height={7.5} fill="#3b72b8" />
      <rect x={8.5} y={8.8} width={11} height={2.6} fill="#a6c8f0" />
      {rect(6.5, 16, 4.5, 4, '#595959')}
      {rect(6.5, 21.5, 4.5, 4, '#595959')}
      {hair('M13 18h4M13 23.5h3', '#9e9e9e', 1.4)}
      {coinStack153(23, 20.5, 8.5)}
    </>
  );
  /* Top/Bottom Rules: the official white badge holds a thin gray "10" (measured DPR3 crop) — set
   * from Carlito outlines instead of the old hand strokes; grid/column/arrow unchanged. */
  const G153_TEN =
    'M21.88 28.33L23.21 28.33L23.21 24.01Q23.21 23.82 23.23 23.61L22.14 24.57Q22.02 24.67 21.91 24.63Q21.8 24.6 21.76 24.54L21.5 24.18L23.37 22.53L24.03 22.53L24.03 28.33L25.25 28.33L25.25 28.96L21.88 28.96ZM30.5 25.75Q30.5 26.59 30.32 27.21Q30.15 27.82 29.84 28.23Q29.53 28.63 29.12 28.83Q28.7 29.02 28.22 29.02Q27.75 29.02 27.33 28.83Q26.92 28.63 26.61 28.23Q26.31 27.82 26.13 27.21Q25.96 26.59 25.96 25.75Q25.96 24.91 26.13 24.3Q26.31 23.68 26.61 23.28Q26.92 22.87 27.33 22.67Q27.75 22.48 28.22 22.48Q28.7 22.48 29.12 22.67Q29.53 22.87 29.84 23.28Q30.15 23.68 30.32 24.3Q30.5 24.91 30.5 25.75ZM29.65 25.75Q29.65 25.02 29.53 24.53Q29.42 24.03 29.22 23.73Q29.02 23.43 28.76 23.3Q28.51 23.16 28.22 23.16Q27.94 23.16 27.68 23.3Q27.43 23.43 27.23 23.73Q27.03 24.03 26.92 24.53Q26.8 25.02 26.8 25.75Q26.8 26.48 26.92 26.98Q27.03 27.47 27.23 27.78Q27.43 28.08 27.68 28.21Q27.94 28.34 28.22 28.34Q28.51 28.34 28.76 28.21Q29.02 28.08 29.22 27.78Q29.42 27.47 29.53 26.98Q29.65 26.48 29.65 25.75Z';
  icons['ribbon-button-topbottomrules'] = (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 21.5V10.2m-3.7 3.7L16 8.3l3.7 5.6', '#4a4a4a', 2.1)}
      <rect
        x={20.8}
        y={20.8}
        width={10.4}
        height={10.4}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      <path d={G153_TEN} fill="#595959" />
    </>
  );
  /* Column Width row of the Cells ▸ Format dropdown (DPR3 pair): the trial mirrors its Row Height
   * glyph — same white/blue blocks and the SAME orange double arrow turned horizontal (ours had a
   * blue arrow). Re-cut as the exact mirror of ribbon-button-row-height. */
  icons['ribbon-button-column-width'] = (
    <>
      {rect(5, 9, 6, 18, P.white, 0.5, P.blue)}
      {rect(21, 9, 6, 18, P.white, 0.5, P.blue)}
      {g('M8 4h16M11 1L8 4l3 3M21 1l3 3-3 3', P.orange, 1.8)}
    </>
  );
}
