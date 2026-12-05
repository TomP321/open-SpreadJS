import React from 'react';
import {
  box,
  strokePath,
  square,
  fill,
  C1,
  C2,
  C2P,
  WH,
} from './chart-glyph-primitives.tsx';

/* Cartesian builders. Columns/bar rows sit on the axis corner (7,27). */
export const columnSet = (
  clusters: Array<{ x: number; h1: number; h2: number; h3: number }>,
) =>
  clusters.map((c, i) => (
    <React.Fragment key={i}>
      {box(c.x, 27 - c.h1, 2.4, c.h1, C1)}
      {box(c.x + 2.6, 27 - c.h2, 2.4, c.h2, C2)}
      {box(c.x + 5.2, 27 - c.h3, 2.4, c.h3, WH, C2)}
    </React.Fragment>
  ));
export const barSet = (
  rows: Array<{ y: number; l1: number; l2: number; l3: number }>,
) =>
  rows.map((r, i) => (
    <React.Fragment key={i}>
      {box(7, r.y, r.l1, 2.4, C1)}
      {box(7, r.y + 2.6, r.l2, 2.4, C2)}
      {box(7, r.y + 5.2, r.l3, 2.4, WH, C2)}
    </React.Fragment>
  ));
export const stackedColumns = (
  cols: Array<{ x: number; h1: number; h2: number }>,
  full = false,
) =>
  cols.map((c, i) => {
    const total = full ? 21 : c.h1 + c.h2;
    const h1 = full ? Math.round((total * c.h1) / (c.h1 + c.h2)) : c.h1;
    return (
      <React.Fragment key={i}>
        {box(c.x, 27 - h1, 4.6, h1, C1)}
        {box(
          c.x,
          27 - total,
          4.6,
          total - h1,
          full ? C2 : C2P,
          full ? undefined : C2,
        )}
      </React.Fragment>
    );
  });
export const stackedBars = (
  rows: Array<{ y: number; l1: number; l2: number }>,
  full = false,
) =>
  rows.map((r, i) => {
    const total = full ? 21 : r.l1 + r.l2;
    const l1 = full ? Math.round((total * r.l1) / (r.l1 + r.l2)) : r.l1;
    return (
      <React.Fragment key={i}>
        {box(7, r.y, l1, 4.6, C1)}
        {box(
          7 + l1,
          r.y,
          total - l1,
          4.6,
          full ? C2 : C2P,
          full ? undefined : C2,
        )}
      </React.Fragment>
    );
  });
export const lineBlue = 'M8 21l4-6 4 3 4-8 4 5 4-6';
export const lineGray = 'M8 24l4-2 4-6 4 5 4-2 4 1';
export const markersOn = (
  d: string,
  spots: Array<[number, number]>,
  color: string,
) => (
  <>
    {strokePath(d, color, 1.4)}
    {spots.map(([x, y], i) => (
      <React.Fragment key={i}>{square(x, y, 2.6, color)}</React.Fragment>
    ))}
  </>
);
export const areaUnder = (d: string, color: string, lineColor: string) => (
  <>
    {fill(`${d}L28 27H7Z`, color)}
    {strokePath(d, lineColor, 1.4)}
  </>
);
