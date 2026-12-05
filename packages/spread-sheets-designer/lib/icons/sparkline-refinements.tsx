import React from 'react';
import { GEARBLUE, T69, l69 } from './tab-pieces.tsx';

export function registerSparklineRefinements(
  icons: Record<string, React.ReactNode>,
): void {
  /* sparklineGroup / sparklineUnGroup (official 16px, zoomed crop: TWO overlapping dark-gray
     outlined cells surrounded by six solid blue square handles at the selection-frame corners
     and mid-edges — ink 16x15). Round 3: solid handles, dark frames, geometry inside the 16-unit
     half so the 16px CSS box fills 16 like the reference. Ungroup: the reference splits the two
     cells and stamps a red slash at the top middle. */
  const handles151 = (pts: Array<[number, number]>): React.ReactElement[] =>
    pts.map(([hx, hy], i) => (
      <rect
        key={i}
        x={hx - 2.4}
        y={hy - 2.4}
        width={4.8}
        height={4.8}
        fill={GEARBLUE}
      />
    ));
  icons['ribbon-button-sparkline-group'] = (
    <>
      {handles151([
        [4.5, 4.5],
        [16, 3.5],
        [27.5, 4.5],
        [4.5, 15.5],
        [16, 17.5],
        [27.5, 15.5],
      ])}
      <rect
        x={8}
        y={7.5}
        width={9.5}
        height={7.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={2.2}
      />
      <rect
        x={14}
        y={10.5}
        width={9.5}
        height={7.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={2.2}
      />
    </>
  );
  icons['ribbon-button-sparkline-ungroup'] = (
    <>
      {handles151([
        [3.5, 4.5],
        [10.5, 4.5],
        [3.5, 15.5],
        [10.5, 15.5],
        [21.5, 4.5],
        [28.5, 4.5],
        [21.5, 15.5],
        [28.5, 15.5],
      ])}
      <rect
        x={5.5}
        y={7}
        width={7}
        height={6}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={2.2}
      />
      <rect
        x={23.5}
        y={7}
        width={7}
        height={6}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={2.2}
      />
      {l69('M14 2L20 8M17.5 1.5L21.5 5.5', T69.red, 2.6)}
    </>
  );
  /* sparklineMarkerColor (official 16px, zoomed: four-quadrant block — orange-red top-left,
     yellow top-right, green bottom-left, blue bottom-right — inside a thick gray frame; ink
     16x16, 64% coverage). Round 2: the quad fills the whole 32-grid so any render size paints
     a full square (the picker button puts the svg in a 16px box). */
  icons['ribbon-button-sparkline-marker-color'] = (
    <>
      <rect x={0} y={0} width={16} height={16} fill={T69.redSoft} />
      <rect x={16} y={0} width={16} height={16} fill={T69.yellow} />
      <rect x={0} y={16} width={16} height={16} fill={T69.green} />
      <rect x={16} y={16} width={16} height={16} fill={GEARBLUE} />
      <rect
        x={0.7}
        y={0.7}
        width={30.6}
        height={30.6}
        fill="none"
        stroke={T69.mid}
        strokeWidth={1.4}
      />
    </>
  );
  /* clearSparkline (official 16px, zoomed: a big salmon tilted eraser body — rotated rounded
     rectangle with a small cap block below-left, separated by a white gap — no sparkline line;
     ink 14x14). Round 3: same silhouette in our own geometry. */
  icons['ribbon-button-sparkline-clear'] = (
    <>
      <g transform="rotate(35 16 15)">
        <rect
          x={8.5}
          y={4.5}
          width={13}
          height={12}
          rx={2}
          fill={T69.redSoft}
        />
        <rect x={9} y={19} width={9} height={7} rx={2} fill={T69.redSoft} />
      </g>
    </>
  );
  /* Sparkline type buttons (official zoomed: a thin gray axis pair — vertical left +
     horizontal bottom — carrying the sparkline; line ink spans ~28 grid units. Ours measured
     21x14.5 / 18x10.5 / 18x11.5 before: enlarged to the reference's box). */
  icons['ribbon-button-sparkline-line-type'] = (
    <>
      {l69('M4 4V27H30', T69.mid, 1.8)}
      {l69('M4 22l7-10 6 6 7-13 6 7', T69.blue, 2.8)}
      {[
        [4, 22],
        [11, 12],
        [17, 18],
        [24, 5],
        [30, 12],
      ].map(([cx, cy], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={2}
          fill={T69.midBlue}
          stroke={T69.blue}
          strokeWidth={1.2}
        />
      ))}
    </>
  );
  icons['ribbon-button-sparkline-column-type'] = (
    <>
      {l69('M4 4V27H30', T69.mid, 1.8)}
      {[
        [6, 12],
        [11.5, 6],
        [17, 9],
        [22.5, 4],
        [27, 8],
      ].map(([x, h], index) => (
        <rect
          key={index}
          x={x}
          y={26 - h * 1.8}
          width={4}
          height={h * 1.8}
          fill={['#4472c4', '#ed7d31', '#a5a5a5', '#4472c4', '#ed7d31'][index]}
        />
      ))}
    </>
  );
  icons['ribbon-button-sparkline-winloss-type'] = (
    <>
      {l69('M4 4V27', T69.mid, 1.8)}
      {l69('M4 16H30', T69.ink, 2)}
      {[
        [6, 10],
        [13, 8],
        [20, 9],
        [26, 7],
      ].map(([x, h], index) => (
        <rect
          key={`u${index}`}
          x={x}
          y={15 - h}
          width={5}
          height={h}
          fill={T69.green}
        />
      ))}
      {[
        [9, 6],
        [16, 8],
        [23, 5],
      ].map(([x, h], index) => (
        <rect
          key={`d${index}`}
          x={x}
          y={17.5}
          width={5}
          height={h}
          fill={T69.redSoft}
        />
      ))}
    </>
  );
}
