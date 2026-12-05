/* --- preview glyphs -------------------------------------------------------
   Series colours sampled from the trial gallery rendering: a light-blue primary
   series, a mid-grey secondary series and a white third series with a grey outline;
   grey axis strokes (measured #81befc / #d0d0d0 / #666666). */
export const AX = '#666666';
export const C1 = '#81befc';
export const C1P = '#b4d8fb';
export const C2 = '#d0d0d0';
export const C2P = '#e7e7e7';
export const WH = '#ffffff';
export const DK = '#404040';

export const fill = (d: string, color: string) => (
  <path d={d} fill={color} stroke="none" />
);
export const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  stroke?: string,
) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    fill={color}
    stroke={stroke}
    strokeWidth={stroke ? 1 : 0}
  />
);
export const hair = (d: string, color = AX, width = 1.2) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} />
);
export const strokePath = (d: string, color: string, width = 1.6) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeLinejoin="round"
    strokeLinecap="round"
  />
);
export const dot = (
  cx: number,
  cy: number,
  r: number,
  color: string,
  stroke?: string,
) => (
  <circle
    cx={cx}
    cy={cy}
    r={r}
    fill={color}
    stroke={stroke}
    strokeWidth={stroke ? 1 : 0}
  />
);
export const square = (cx: number, cy: number, s: number, color: string) => (
  <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} fill={color} />
);

/** L-shaped value/category axes used by every cartesian preview. */
export const axes = (
  <>
    {hair('M7 6v21h18')}
    {hair('M7 6h2.2', AX, 1.2)}
  </>
);
