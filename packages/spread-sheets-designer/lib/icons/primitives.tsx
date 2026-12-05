export const P = {
  green: '#45ba6f',
  darkGreen: '#157631',
  paleGreen: '#a1dcb6',
  blue: '#367fc9',
  lightBlue: '#81befc',
  midBlue: '#99bee3',
  paleBlue: '#bfdefd',
  deepBlue: '#244d98',
  cyan: '#00b0f0',
  gray: '#666666',
  midGray: '#999999',
  lightGray: '#b2b2b2',
  paleGray: '#d8d8d8',
  faintGray: '#f2f2f2',
  dark: '#333333',
  black: '#1a1a1a',
  red: '#e65249',
  paleRed: '#ef8f89',
  orange: '#fa7541',
  paleOrange: '#fcb99f',
  yellow: '#ffca00',
  paleYellow: '#ffe47f',
  gold: '#d19d00',
  white: '#ffffff',
  paper: '#f7f7f7',
  brown: '#8c6d3f',
  purple: '#7030a0',
  teal: '#008272',
  pink: '#e83e8c',
  /** Paste-gallery inks measured from the reference dropdown (TASK 63 item 6). */
  ink: '#606060',
  accentBlue: '#3070c0',
  accentRed: '#f07030',
};

export const rect = (
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  rx = 1,
  stroke?: string,
) => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    rx={rx}
    fill={fill}
    stroke={stroke}
    strokeWidth={1.5}
  />
);
export const path = (d: string, fill: string, stroke?: string, sw = 1.5) => (
  <path
    d={d}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
  />
);
export const circle = (
  cx: number,
  cy: number,
  r: number,
  fill: string,
  stroke?: string,
  sw = 1,
) => (
  <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={sw} />
);
export const line = (
  d: string,
  stroke: string,
  sw = 2,
  cap: 'round' | 'butt' | 'square' = 'round',
) => (
  <path
    d={d}
    fill="none"
    stroke={stroke}
    strokeWidth={sw}
    strokeLinecap={cap}
    strokeLinejoin="round"
  />
);
export const oval = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  stroke: string,
  sw = 2,
) => (
  <ellipse
    cx={cx}
    cy={cy}
    rx={rx}
    ry={ry}
    fill="none"
    stroke={stroke}
    strokeWidth={sw}
  />
);
/** Thin dash marker (grid lines etc.). */
export const hair = (d: string, stroke: string, sw = 1) => (
  <path
    d={d}
    fill="none"
    stroke={stroke}
    strokeWidth={sw}
    strokeLinecap="butt"
  />
);

/* --- Stroke letter/number font (cap height 10..26) ----------------------- */
export const GL = {
  A: 'M2 26 9 10l7 16M4.6 20.5h8.8',
  Z: 'M2 11h12L2 25h12',
  F: 'M4 26V10h11M4 17.5h8',
  f: 'M6.5 31C10 22 12 16 13 13.4 13.9 11 15.7 9.4 18.4 9.4c1.9 0 3 .9 3 2.2 0 1.9-1.9 3.3-4.4 3.3',
  x: 'M2 14l11 12M13 14 2 26',
  sigma: 'M25 8.5H8.5L17 16 8.5 23.5H25',
  s: 'M12 14c-1-1.1-2.6-1.7-4.3-1.7-2.4 0-4.2 1.4-4.2 3.3 0 3.9 8.4 2.4 8.4 7.4 0 2.3-2 3.8-4.9 3.8-2 0-3.8-.7-5-1.9',
  dollar:
    'M16 5v22M22 11c-1.3-2.2-3.4-3.3-6-3.3-3.4 0-5.8 2-5.8 4.7 0 4 8.2 2.6 8.2 7.3 0 2.5-2.4 4.4-5.9 4.4-2.7 0-4.9-1.2-6.2-3.4',
  one: 'M4 16l5-6v16',
  two: 'M2.5 15.5a5.2 5 0 1 1 8.8 4.6L2.5 26.5h11',
  three: 'M2.8 15.2a5 5 0 1 1 7.6 4.3 5 5 0 1 1-7.4 5',
  nine: 'M3.5 16a5.2 5 0 1 1 10.4 0 5.2 5 0 1 1-10.4 0M13.9 13v13.5',
  qm: 'M10.5 13a5.4 5.4 0 1 1 9 4c-1.5 1.6-3.5 2.3-3.5 5.2',
  theta: 'oval',
  slash: 'M20 8 8 26',
};
export const g = (d: string, stroke: string, sw = 2.4) => (
  <path
    d={d}
    fill="none"
    stroke={stroke}
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
export const dot = (cx: number, cy: number, r: number, fill: string) => (
  <circle cx={cx} cy={cy} r={r} fill={fill} />
);
