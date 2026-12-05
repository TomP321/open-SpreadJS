import React from 'react';
import { P } from './primitives.tsx';

export function registerEditingMenuRefinements(
  icons: Record<string, React.ReactNode>,
): void {
  /* Fill dropdown rows (Down/Right/Up/Left) and Clear dropdown rows (Clear All / Clear Format)
   * and the Custom Sort row — measured DPR3 crops of the trial's Home-tab dropdowns:
   * Fill: dark grey frame #595959 (~5u band) around a white square with a solid orange #fa7541
   * arrow (stem ~5.5u, head ~11u wide). Clear All: a lone pale-red #ef8f89 eraser at ~30°;
   * Clear Format: a Liberation-Serif "%" (glyph generator, SIL OFL 1.1) top-left + eraser
   * bottom-right. Custom Sort: grey frame + white square with a dark down arrow and an orange
   * up arrow. The trial has NO glyph on Series.../Clear Content/Clear Comments (blank spans). */
  const G153_PCT12 =
    'M6.38 3.95Q6.38 4.64 6.18 5.18Q5.97 5.72 5.63 6.1Q5.28 6.47 4.82 6.67Q4.36 6.86 3.86 6.86Q3.33 6.86 2.86 6.67Q2.4 6.47 2.07 6.1Q1.73 5.72 1.54 5.18Q1.35 4.64 1.35 3.95Q1.35 3.25 1.54 2.7Q1.73 2.15 2.07 1.77Q2.4 1.39 2.86 1.2Q3.33 1 3.86 1Q4.39 1 4.86 1.2Q5.32 1.39 5.66 1.77Q6 2.15 6.19 2.7Q6.38 3.25 6.38 3.95ZM5.22 3.95Q5.22 3.41 5.11 3.04Q5.01 2.66 4.82 2.43Q4.64 2.19 4.39 2.08Q4.14 1.98 3.86 1.98Q3.58 1.98 3.33 2.08Q3.09 2.19 2.91 2.43Q2.72 2.66 2.62 3.04Q2.52 3.41 2.52 3.95Q2.52 4.48 2.62 4.85Q2.72 5.22 2.91 5.45Q3.09 5.68 3.33 5.78Q3.58 5.88 3.86 5.88Q4.14 5.88 4.39 5.78Q4.64 5.68 4.82 5.45Q5.01 5.22 5.11 4.85Q5.22 4.48 5.22 3.95ZM12.65 10.08Q12.65 10.77 12.45 11.31Q12.24 11.85 11.9 12.23Q11.55 12.61 11.09 12.8Q10.63 13 10.13 13Q9.6 13 9.13 12.8Q8.67 12.61 8.33 12.23Q7.99 11.85 7.8 11.31Q7.61 10.77 7.61 10.08Q7.61 9.38 7.8 8.83Q7.99 8.28 8.33 7.9Q8.67 7.53 9.13 7.33Q9.6 7.13 10.13 7.13Q10.67 7.13 11.13 7.33Q11.59 7.53 11.93 7.9Q12.26 8.28 12.46 8.83Q12.65 9.38 12.65 10.08ZM11.49 10.08Q11.49 9.55 11.38 9.17Q11.28 8.79 11.09 8.56Q10.9 8.32 10.66 8.22Q10.41 8.11 10.13 8.11Q9.85 8.11 9.61 8.22Q9.36 8.32 9.18 8.56Q8.99 8.79 8.89 9.17Q8.78 9.55 8.78 10.08Q8.78 10.62 8.89 10.98Q8.99 11.35 9.18 11.58Q9.36 11.81 9.61 11.91Q9.85 12.02 10.13 12.02Q10.41 12.02 10.66 11.91Q10.9 11.81 11.09 11.58Q11.28 11.35 11.38 10.98Q11.49 10.62 11.49 10.08ZM3.42 12.41Q3.27 12.68 3.07 12.77Q2.88 12.86 2.63 12.86L1.99 12.86L10.37 1.63Q10.51 1.38 10.7 1.25Q10.9 1.12 11.18 1.12L11.84 1.12Z';
  const fillFrame = (): React.ReactElement => (
    <>
      <rect x={1.5} y={1.5} width={29} height={29} fill="#595959" />
      <rect x={6.5} y={6.5} width={19} height={19} fill={P.white} />
    </>
  );
  const fillArrow = (direction: 'd' | 'r' | 'u' | 'l'): React.ReactElement => {
    let arrowPath: string;
    switch (direction) {
      case 'd':
        arrowPath = 'M13.2 8h5.6v8.4h5L16 26l-7.8-9.6h5z';
        break;
      case 'u':
        arrowPath = 'M13.2 24h5.6v-8.4h5L16 6l-7.8 9.6h5z';
        break;
      case 'r':
        arrowPath = 'M8 13.2v5.6h8.4v5L26 16l-9.6-7.8v5z';
        break;
      default:
        arrowPath = 'M24 13.2v5.6h-8.4v5L6 16l9.6-7.8v5z';
    }
    return <path d={arrowPath} fill={P.orange} />;
  };
  icons['ribbon-button-fill-down'] = (
    <>
      {fillFrame()}
      {fillArrow('d')}
    </>
  );
  icons['ribbon-button-fill-right'] = (
    <>
      {fillFrame()}
      {fillArrow('r')}
    </>
  );
  icons['ribbon-button-fill-up'] = (
    <>
      {fillFrame()}
      {fillArrow('u')}
    </>
  );
  icons['ribbon-button-fill-left'] = (
    <>
      {fillFrame()}
      {fillArrow('l')}
    </>
  );
  /** Pale-red eraser block at ~30° (the trial's Clear glyph). */
  const eraser153 = (x: number, y: number, k = 1): React.ReactElement => (
    <g transform={`translate(${x} ${y}) rotate(-33) scale(${k})`}>
      <path d="M5 2h12a2 2 0 0 1 2 2v5H3V4a2 2 0 0 1 2-2z" fill={P.paleRed} />
      <path d="M3 11h16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill={P.paleRed} />
    </g>
  );
  icons['ribbon-button-clear-all-menu'] = <>{eraser153(7, 7, 1.15)}</>;
  icons['ribbon-button-clear-format-menu'] = (
    <>
      {<path d={G153_PCT12} fill="#666666" />}
      {eraser153(15, 15, 0.85)}
    </>
  );
  icons['ribbon-button-custom-sort-menu'] = (
    <>
      {fillFrame()}
      <path d="M10.8 8h2.6v8.2h2.6L12.1 21 8.1 16.2h2.7z" fill="#595959" />
      <path d="M19.8 21h2.6v-8.2h2.6L21.1 8l-4.3 4.8h2.7z" fill={P.orange} />
    </>
  );
}
