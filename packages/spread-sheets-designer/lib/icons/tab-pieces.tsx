import React from 'react';

/* ================================================================================
 * TASK 69 — re-cut of every non-Home tab icon family from the DPR4 pair re-shoot
 * (.probe/t69/list.txt + sheet-<tab>.png). All geometry hand-drawn here; colours
 * are our own palette values chosen by looking at the reference pairs.
 * Common motif vocabulary learned from the trial:
 *  - "document" glyphs: thin dark frame (~2.2u), folded lower-left corner, pale rules;
 *  - settings family: document + LARGE medium-blue gear with white hub;
 *  - chart previews: grey axis 'L', grey + pale-blue data marks (no frame box);
 *  - function family: thin book with bottom-left fold and a centred coloured symbol;
 *  - comment bubbles: thin sharp bubble with the accent straddling its top-left corner.
 * ================================================================================ */
export const T69 = {
  ink: '#666666',
  mid: '#7f7f7f',
  soft: '#a6a6a6',
  rule: '#bbbbbb',
  faint: '#e2e2e2',
  blue: '#367fc9',
  midBlue: '#81befc',
  paleBlue: '#b3d7fd',
  faintBlue: '#d4e9fe',
  deep: '#367fc9',
  orange: '#ee8815',
  red: '#d9534a',
  redSoft: '#e0704a',
  green: '#45ba6f',
  greenDark: '#2e7d42',
  yellow: '#ffd95d',
  paleYellow: '#f8dfa0',
  gold: '#d19d00',
  graphite: '#4a4a4a',
  silver: '#bbbbbb',
  white: '#ffffff',
  gearBlue: '#4472c4',
};

/** The reference's action blue used by solid gears/accents (TASK 69). */
export const GEARBLUE = '#367fc9';

export const l69 = (d: string, stroke: string, sw = 2): React.ReactElement => (
  <path
    d={d}
    fill="none"
    stroke={stroke}
    strokeWidth={sw}
    strokeLinecap="butt"
    strokeLinejoin="miter"
  />
);

export const l69r = (d: string, stroke: string, sw = 2): React.ReactElement => (
  <path
    d={d}
    fill="none"
    stroke={stroke}
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** Eight-or-more-tooth gear, white hub (Settings family). outline for the lighter 24px variant. */
export const gear69 = (
  cx: number,
  cy: number,
  r = 8.6,
  fill = '#4472b8',
  outline?: string,
  ow = 1.3,
  teeth = 8,
): React.ReactElement => {
  let d = '';
  const p = (ang: number, rad: number): string =>
    `${(Math.cos(ang) * rad).toFixed(2)} ${(Math.sin(ang) * rad).toFixed(2)}`;
  for (let i = 0; i < teeth; i += 1) {
    const step = (Math.PI * 2) / teeth;
    const a = step * i - Math.PI / 2;
    d += `${i ? 'L' : 'M'}${p(a - step * 0.3, r * 0.74)}L${p(a - step * 0.18, r)}L${p(a + step * 0.18, r)}L${p(a + step * 0.3, r * 0.74)}`;
  }
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path
        d={`${d}Z`}
        fill={fill}
        stroke={outline ?? 'none'}
        strokeWidth={outline ? ow : 0}
        strokeLinejoin="round"
      />
      <circle r={r * 0.4} fill={T69.white} />
    </g>
  );
};

/** Thin grey axis 'L' for chart-preview glyphs. */
export const axis69 = (): React.ReactElement =>
  l69('M7 5V27H29', T69.soft, 1.8);

/* Data group family (16px, measured r3): table right-flush outer x16.5..31.2 with 1.9u #666 frame,
   1.7u rules between bar rows at y11/21; bars h2.2 centred in the rows (x20.5 w8). Arms: a 1.9u
   vertical at x9.5 with a short bar to x14.3 at the far end. Medallion: a 12×12 box with 2u frame
   holding a concave four-point #333 star (tips ±4.1, waist ±1.35) with a 2.7u white centre square;
   SUBTOTAL's lower box is a plain solid diamond; UNGROUP drops the medallion and shows a red
   (#e65249) box with a red '/' slash. */
export const outlineTable69 = (
  bars: string[],
  barY: number[],
  rules = [10, 20],
): React.ReactElement => (
  <>
    <rect
      x={17.5}
      y={1.2}
      width={13.4}
      height={30.2}
      fill={T69.white}
      stroke={T69.ink}
      strokeWidth={1.65}
    />
    {l69(`M18.5 ${rules[0]}H30.5M18.5 ${rules[1]}H30.5`, T69.ink, 1.6)}
    {bars.map((c, i) => (
      <rect key={i} x={20.5} y={barY[i]} width={8} height={2.2} fill={c} />
    ))}
  </>
);

export const groupArms69 = (): React.ReactElement =>
  l69('M9.5 10.5V1.5H14.3M9.5 21.5V30.5H14.3', T69.ink, 1.9);

export const diamondBox69 = (
  x: number,
  y: number,
  hollow = true,
): React.ReactElement => {
  const cx = x + 6;
  const cy = y + 6;
  return (
    <>
      <rect
        x={x}
        y={y}
        width={12}
        height={12}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={2}
      />
      {hollow ? (
        <>
          <path
            d={`M${cx} ${cy - 4.1}L${cx + 1.35} ${cy - 1.35}L${cx + 4.1} ${cy}L${cx + 1.35} ${cy + 1.35}L${cx} ${cy + 4.1}L${cx - 1.35} ${cy + 1.35}L${cx - 4.1} ${cy}L${cx - 1.35} ${cy - 1.35}Z`}
            fill="#333333"
          />
          <rect
            x={cx - 1.35}
            y={cy - 1.35}
            width={2.7}
            height={2.7}
            fill={T69.white}
          />
        </>
      ) : (
        <path
          d={`M${cx} ${y + 1}L${x + 11} ${cy}L${cx} ${y + 11}L${x + 1} ${cy}Z`}
          fill="#333333"
        />
      )}
    </>
  );
};

export function registerTabPieces(
  icons: Record<string, React.ReactNode>,
): void {
  /* Thin outlined comment bubble (sharp corners) with a lower-left tail spike; r4 pair re-measure:
     outer x3.5..20.5 y6.5..22.5, tail tip ≈(6.5,27). */
  const bubble69 = (line: string): React.ReactElement => (
    <path
      d="M3.5 6.5H20.5V22.5H10.5L6.5 27V22.5H3.5Z"
      fill={T69.white}
      stroke={line}
      strokeWidth={1.3}
      strokeLinejoin="miter"
    />
  );
  /* Review family accents: thin corner-straddling marks (measured from the DPR4 crops); the green +
     of NEW is small (~8.5u arms, 2u) centred on the bubble's top-left corner. */
  icons['ribbon-button-review-newThreadedComment'] = (
    <>
      {bubble69(T69.ink)}
      {l69('M8 0.6V12.8M1.2 7.6H13.8', T69.green, 2)}
    </>
  );
  icons['ribbon-button-review-deleteThreadedComment'] = (
    <>
      {bubble69('#b1b1b1')}
      {l69('M3 0.5L11.5 9M11.5 0.5L3 9', '#fcb99f', 2.2)}
    </>
  );
  icons['ribbon-button-review-previousThreadedComment'] = (
    <>
      {bubble69('#b1b1b1')}
      {l69('M16 6H2.5', '#99bee3', 2.2)}
      <path
        d="M8 1.5L2.5 6 8 10.5"
        fill="none"
        stroke="#99bee3"
        strokeWidth={1.54}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-review-nextThreadedComment'] = (
    <>
      {bubble69('#b1b1b1')}
      {l69('M3 6H13', '#99bee3', 2.2)}
      <path
        d="M9.5 1.5L15 6 9.5 10.5"
        fill="none"
        stroke="#99bee3"
        strokeWidth={1.54}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-review-showThreadedComments'] = bubble69(T69.ink);
}
