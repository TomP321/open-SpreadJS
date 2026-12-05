import React from 'react';
import { hair, box, DK, C2P, C2 } from './chart-glyph-primitives.tsx';

/* Stock marks: vertical high-low stroke, optional open/close ticks, optional volume bars. */
export const stockMark = (
  x: number,
  high: number,
  low: number,
  close: number,
  open: number | null,
  volume?: number,
) => (
  <React.Fragment>
    {hair(`M${x} ${high}V${low}`, DK, 1.2)}
    {hair(`M${x - 2} ${low}h2`, DK, 1.4)}
    {hair(`M${x} ${high}h2`, DK, 1.4)}
    {open != null ? hair(`M${x - 2} ${open}h2`, DK, 1.4) : null}
    {open != null ? hair(`M${x} ${open}h2`, DK, 1.4) : null}
    {volume != null ? box(x - 2.5, 27 - volume, 5, volume, C2P, C2) : null}
  </React.Fragment>
);

/* Radar geometry: pentagon web + data polygon. */
export const RADAR_POINTS = (radii: number[]) => {
  const cx = 16.5,
    cy = 17;
  return radii.map((radius, index): [number, number] => {
    const angle = ((-90 + index * 72) * Math.PI) / 180;
    return [
      +(cx + radius * Math.cos(angle)).toFixed(2),
      +(cy + radius * Math.sin(angle)).toFixed(2),
    ];
  });
};
export const radarWeb = (
  <>
    {RADAR_POINTS([10.5, 10.5, 10.5, 10.5, 10.5]).map(([x, y], i, all) => (
      <React.Fragment key={i}>
        {i < 4
          ? hair(`M${x} ${y}L${all[i + 1][0]} ${all[i + 1][1]}`, C2, 1)
          : hair(`M${x} ${y}L${all[0][0]} ${all[0][1]}`, C2, 1)}
      </React.Fragment>
    ))}
    {RADAR_POINTS([5.2, 5.2, 5.2, 5.2, 5.2]).map(([x, y], i, all) => (
      <React.Fragment key={i}>
        {i < 4
          ? hair(`M${x} ${y}L${all[i + 1][0]} ${all[i + 1][1]}`, C2P, 1)
          : hair(`M${x} ${y}L${all[0][0]} ${all[0][1]}`, C2P, 1)}
      </React.Fragment>
    ))}
    {RADAR_POINTS([10.5, 10.5, 10.5, 10.5, 10.5]).map(([x, y], i) => (
      <React.Fragment key={i}>
        {hair(`M16.5 17L${x} ${y}`, C2P, 0.9)}
      </React.Fragment>
    ))}
  </>
);
export const radarData = RADAR_POINTS([7.5, 10.5, 4.5, 9, 6]);
export const radarPoly = radarData.map(([x, y]) => `${x} ${y}`).join('L');

/** Sunburst: three concentric segmented rings (arcs). */
export const ringArc = (
  r: number,
  from: number,
  to: number,
  color: string,
  width: number,
) => {
  const cx = 16.5,
    cy = 17;
  const a0 = (from * Math.PI) / 180,
    a1 = (to * Math.PI) / 180;
  const x0 = cx + r * Math.cos(a0),
    y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1),
    y1 = cy + r * Math.sin(a1);
  const large = to - from > 180 ? 1 : 0;
  return (
    <path
      d={`M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
    />
  );
};
