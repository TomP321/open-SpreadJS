import React from 'react';
import { P, rect, hair, path, line } from './primitives.tsx';

/* --- Shared composite pieces --------------------------------------------- */
export const doc = (tint = P.paper) => (
  <>
    {rect(7, 3, 18, 26, tint, 1, P.gray)}
    {hair('M13 10h9M13 15h9M13 20h6', P.gray, 1.6)}
  </>
);
/** 3x3 spreadsheet grid with header accents — the PivotTable motif. */
export const pivotGrid = (edge: string, corner: string) => (
  <>
    <rect
      x={4}
      y={6}
      width={24}
      height={20}
      rx={1}
      fill={P.white}
      stroke={edge}
      strokeWidth={1.5}
    />
    <rect x={4} y={6} width={8} height={6} fill={edge} />
    <rect x={20} y={12} width={8} height={7} fill={corner} />
    {hair('M12 6v20M20 6v20M4 12h24M4 19h24', edge, 1.2)}
  </>
);
/** 3x3 white table with gray rules, optional filled cells given as [col,row,fill]. */
export const table3 = (
  fills: Array<[number, number, string]> = [],
  stroke = P.gray,
  x0 = 5,
  y0 = 6,
  cell = 7.4,
) => (
  <>
    <rect
      x={x0}
      y={y0}
      width={cell * 3}
      height={cell * 3}
      fill={P.white}
      stroke={stroke}
      strokeWidth={1.5}
    />
    {fills.map(([c, r, f], i) => (
      <rect
        key={i}
        x={x0 + c * cell}
        y={y0 + r * cell}
        width={cell}
        height={cell}
        fill={f}
      />
    ))}
    {hair(
      `M${x0 + cell} ${y0}v${cell * 3}M${x0 + 2 * cell} ${y0}v${cell * 3}M${x0} ${y0 + cell}h${cell * 3}M${x0} ${y0 + 2 * cell}h${cell * 3}`,
      stroke,
      1.1,
    )}
  </>
);
/* Heavy blue merge grid (TASK 67, TASK 150 re-measure to DPR2): crisp ~1.2px blue rules — outer
   frame + full-width horizontals at units 2/9.5/22.5/30, center vertical only in the top and
   bottom rows; the taller middle band is the merged row (official glyph 15x16 px). */
export const mergeTable2 = () => (
  <>
    <rect
      x={1.5}
      y={2}
      width={29}
      height={28}
      fill={P.white}
      stroke={P.blue}
      strokeWidth={2.4}
    />
    {hair('M1.5 9.5h29M1.5 22.5h29', P.blue, 2.4)}
    {hair('M16 2v7.5M16 22.5V30', P.blue, 2.4)}
  </>
);
/* Slim solid orange double-headed arrow across the merged band (Merge & Center), TASK 150. */
export const mergeArrow2 = () => (
  <path
    d="M4.5 16.5L10 13v2.2h12V13l5.5 3.5L22 20v-2.2H10V20Z"
    fill={P.orange}
  />
);
/* Shape Styles quick tile (TASK 55): white rounded tile, colored frame, black "Abc" drawn
   with our own stroke letters (A + b + c). Frame colors follow the trial's seven quick styles. */
export const shapeStyleTile = (color: string) => (
  <>
    <rect
      x={2.5}
      y={5}
      width={27}
      height={22}
      rx={3}
      fill="#ffffff"
      stroke={color}
      strokeWidth={1.8}
    />
    <path
      d="M7 21.8l3.7-9.6 3.7 9.6M8.7 18.9h6.6M17.8 7.6v10.8M17.8 18.4a3 3 0 0 0 0-6M26.8 15c-2.8-1.8-5.9.5-5.9 2.9s3.1 4.7 5.9 2.9"
      fill="none"
      stroke="#262626"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </>
);
export const chartFrame = (content: React.ReactNode) => (
  <>
    {rect(3, 4, 26, 24, P.white, 1, P.gray)}
    {hair('M7 8v16h18', P.gray, 1)}
    {content}
  </>
);
export const pageFrame = (content: React.ReactNode) => (
  <>
    {rect(7, 3, 18, 26, P.white, 1, P.gray)}
    {content}
  </>
);
/** Small cog wheel badge (Settings family). */
export const gear = (cx: number, cy: number, r: number, fill = P.blue) => (
  <g transform={`translate(${cx} ${cy})`}>
    <path
      d={`M0 ${-r} 1.6 ${-r + 0.4} 1.9 ${-r * 0.62} ${r * 0.62} -1.9 ${r - 0.4} -1.6 ${r} 0 ${r - 0.4} 1.6 ${r * 0.62} 1.9 1.9 ${r * 0.62} 1.6 ${r} 0 ${r - 0.4} -1.9 ${r * 0.62} ${-r * 0.62} 1.9 -1.6 ${r * 0.62} -1.9 ${r - 0.4} -1.6 ${r} 0 ${r - 0.4} -1.9 ${-r * 0.62} ${-r * 0.62} -1.9 -1.6 ${-r * 0.62} -1.9 ${-r + 0.4}Z`}
      fill={fill}
    />
    <circle r={r * 0.38} fill={P.white} />
  </g>
);
/** Cog wheel (TASK 150): 8 square teeth — each tooth half the 45° pitch at the outer radius,
    roots at 0.60r with radial flanks — with a white hole; stays a clean gear at 24 px. */
export const gear2 = (cx: number, cy: number, r: number, fill = P.blue) => {
  const p = (a: number, rr: number) =>
    `${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < 8; i++) {
    const m = (i * Math.PI) / 4;
    d += `${i === 0 ? 'M' : 'L'}${p(m - 0.196, r)}L${p(m + 0.196, r)}L${p(m + 0.196, r * 0.6)}L${p(m + 0.589, r * 0.6)}`;
  }
  return (
    <>
      <path d={`${d}Z`} fill={fill} />
      <circle cx={cx} cy={cy} r={r * 0.28} fill={P.white} />
    </>
  );
};
/** Diagonal paintbrush badge (Format Table / Cell Styles / Sheet Binding). */
export const brush = (dx: number, dy: number, handle = P.blue) => (
  <g transform={`translate(${dx} ${dy})`}>
    {path('M15 1 23 9 12 20 4 12Z', P.paleGray, P.gray, 1)}
    {rect(9, 9, 6, 4, handle, 0)}
    {path('M4 12 12 20 6 25 1 20Z', handle)}
  </g>
);
/** 45° paintbrush badge (TASK 150, Format Table / Cell Styles): grey rod with a light core,
    silver ferrule and a blue bristle wedge; (x,y) = ferrule centre, s = scale. */
export const brush45 = (x: number, y: number, s: number) => (
  <g transform={`rotate(45 ${x} ${y}) translate(${x} ${y}) scale(${s})`}>
    {line('M0 -13.5 0 -1.8', '#8c8c8c', 3.4)}
    {line('M0 -12.8 0 -2.6', '#d2d2d2', 1.7)}
    <rect
      x={-3.4}
      y={-2}
      width={6.8}
      height={3.8}
      fill="#efefef"
      stroke="#8c8c8c"
      strokeWidth={1}
    />
    <path d="M-3.4 1.8h6.8L1.2 10.6h-2.9Z" fill={P.blue} />
  </g>
);
