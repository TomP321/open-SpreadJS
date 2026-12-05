import React from 'react';
import { T69, GEARBLUE, l69, l69r } from './tab-pieces.tsx';

/* --- Insert tab ------------------------------------------------------------------------ */
/* 24px table (measured r3): frame #666 1.35u at (2.5,2.5)-(29.5,29.5), solid blue header band
   flush to the frame (y2.5..8.1, #367fc9), three #666 column rules x9.3/15.8/22.5 below the header
   and two #bbbbbb data-row rules at y13.4/20.6 (header + 3 data rows, last column widest).
   Fractions keep the small 14u variant (changeDataSource) proportional. */
export const table69 = (
  x = 2.5,
  y = 2.5,
  w = 27,
  h = 27,
): React.ReactElement => {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
      />
      <rect
        x={x + 0.02 * w}
        y={y + 0.02 * h}
        width={w - 0.04 * w}
        height={h * 0.2}
        fill={GEARBLUE}
      />
      {l69(
        `M${x + 0.252 * w} ${y + 0.207 * h}V${y + h}M${x + 0.493 * w} ${y + 0.207 * h}V${y + h}M${x + 0.741 * w} ${y + 0.207 * h}V${y + h}`,
        T69.ink,
        1.2,
      )}
      {l69(
        `M${x} ${y + 0.404 * h}H${x + w}M${x} ${y + 0.67 * h}H${x + w}`,
        T69.silver,
        1.35,
      )}
    </>
  );
};

export function registerInsertCharts(
  icons: Record<string, React.ReactNode>,
): void {
  icons['ribbon-button-table'] = table69();
  icons['ribbon-thumbnail-table'] = table69();
  icons['ribbon-button-insert-pivot-table'] = (
    <>
      {/* TASK 150: the trial's frame/rules are light grey and its exchange arrow is slim; ours read
        as a heavy black box with a bulky arrow. */}
      <rect
        x={2.5}
        y={2.5}
        width={27}
        height={27}
        fill={T69.white}
        stroke="#8a8a8a"
        strokeWidth={1.3}
      />
      <rect x={6.5} y={6.5} width={5} height={4.5} fill={T69.silver} />
      <rect x={13.5} y={6.5} width={12.5} height={4.5} fill={T69.silver} />
      <rect x={6.5} y={13.5} width={4.5} height={9.5} fill={T69.silver} />
      {l69('M24.5 14.5V24.5H14.5', GEARBLUE, 1.8)}
      <path
        d="M22.1 17.3L24.5 14.4l2.4 2.9M17.3 22.1L14.4 24.5l2.9 2.4"
        fill="none"
        stroke={GEARBLUE}
        strokeWidth={1.7}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-chart'] = (
    <>
      {/* TASK 150: stronger series inks — the trial reads saturated, ours rendered washed-out. */}
      <rect x={4} y={13} width={7} height={17} fill="#7cabdc" />
      <rect x={12.5} y={5} width={7} height={25} fill="#ffce54" />
      <rect x={21} y={9} width={7} height={21} fill="#f6a886" />
    </>
  );
  /* Chart-gallery rows (TASK 104): the trial's gallery reads as solid saturated series colors
     (Excel-ish blue/grey), ours rendered nearly pastel. Same geometry, much stronger inks. */
  icons['ribbon-button-chart-column'] = (
    <>
      {l69('M6 3V29H30', '#7f7f7f', 2)}
      <rect
        x={9.5}
        y={15}
        width={4}
        height={13}
        fill="#5b9bd5"
        stroke="#2e6da4"
        strokeWidth={1}
      />
      <rect
        x={15}
        y={10}
        width={4}
        height={18}
        fill="#ffffff"
        stroke="#7f7f7f"
        strokeWidth={1.3}
      />
      <rect
        x={20.5}
        y={17}
        width={4}
        height={11}
        fill="#bdd7ee"
        stroke="#5b9bd5"
        strokeWidth={1}
      />
      <rect
        x={26}
        y={7}
        width={4}
        height={21}
        fill="#ffffff"
        stroke="#7f7f7f"
        strokeWidth={1.3}
      />
    </>
  );
  icons['ribbon-button-chart-line'] = (
    <>
      {l69('M6 3V29H30', '#7f7f7f', 2)}
      {l69r('M10 20L15.5 9L20.5 14.5L26 9', '#848484', 1.8)}
      {[
        [10, 20],
        [15.5, 9],
        [20.5, 14.5],
        [26, 9],
      ].map(([x, y], i) => (
        <circle key={`g${i}`} cx={x} cy={y} r={1.9} fill="#9a9a9a" />
      ))}
      {l69r('M10 26L15.5 25L26.5 7.5', '#4f81c9', 2.2)}
      {[
        [10, 26],
        [15.5, 25],
        [26.5, 7.5],
      ].map(([x, y], i) => (
        <circle key={`b${i}`} cx={x} cy={y} r={1.9} fill="#4f81c9" />
      ))}
    </>
  );
  icons['ribbon-button-chart-pie'] = (
    <>
      <circle
        cx={16}
        cy={16}
        r={11.5}
        fill="#ffffff"
        stroke="#7f7f7f"
        strokeWidth={1.8}
      />
      <path
        d="M16 16L16 4.5A11.5 11.5 0 0 1 21.75 25.95Z"
        fill="#9dc3e6"
        stroke="#4f81c9"
        strokeWidth={1.2}
      />
    </>
  );
  icons['ribbon-button-chart-combo'] = (
    <>
      {l69('M6 3V29H30', '#7f7f7f', 2)}
      <rect
        x={9.5}
        y={14}
        width={4}
        height={14}
        fill="#5b9bd5"
        stroke="#2e6da4"
        strokeWidth={1}
      />
      <rect
        x={15}
        y={9}
        width={4}
        height={19}
        fill="#ffffff"
        stroke="#7f7f7f"
        strokeWidth={1.3}
      />
      <rect
        x={20.5}
        y={16}
        width={4}
        height={12}
        fill="#bdd7ee"
        stroke="#5b9bd5"
        strokeWidth={1}
      />
      {l69r('M9 20L15 11L21 17L29 9', '#595959', 1.8)}
    </>
  );
  icons['ribbon-button-chart-scatter'] = (
    <>
      {l69('M6 3V29H30', '#7f7f7f', 2)}
      {[
        [12, 8.5],
        [21.5, 6],
        [26, 12.5],
        [16, 13.5],
        [21.5, 15.5],
        [10.5, 16.5],
      ].map(([x, y], i) => (
        <path
          key={`g${i}`}
          d={`M${x - 2.3} ${y}H${x + 2.3}M${x} ${y - 2.3}V${y + 2.3}`}
          stroke="#666666"
          strokeWidth={1.6}
          fill="none"
        />
      ))}
      {[
        [14.5, 22.5],
        [24.5, 19.5],
        [27, 25],
        [18.5, 25.5],
      ].map(([x, y], i) => (
        <path
          key={`b${i}`}
          d={`M${x - 2.1} ${y - 2.1}L${x + 2.1} ${y + 2.1}M${x + 2.1} ${y - 2.1}L${x - 2.1} ${y + 2.1}`}
          stroke="#3f7fc0"
          strokeWidth={1.7}
          fill="none"
        />
      ))}
    </>
  );
  /* TASK 150 redraw (DPR2 pair): the gallery default is a WATERFALL — three floating white steps
     joined by thin rules and a fourth pale-blue bar at the lower right (our candlesticks read as
     "stock" only, not the label's first shape). */
  icons['ribbon-button-chart-funnel'] = (
    <>
      <rect
        x={4}
        y={17.5}
        width={5.6}
        height={9}
        fill={T69.white}
        stroke="#7f7f7f"
        strokeWidth={1.2}
      />
      <rect
        x={12.6}
        y={8.5}
        width={5.6}
        height={9}
        fill={T69.white}
        stroke="#7f7f7f"
        strokeWidth={1.2}
      />
      <rect
        x={21.2}
        y={4}
        width={5.6}
        height={4.5}
        fill={T69.white}
        stroke="#7f7f7f"
        strokeWidth={1.2}
      />
      <rect
        x={25}
        y={17.5}
        width={5}
        height={9}
        fill="#9dc3e6"
        stroke="#4f81c9"
        strokeWidth={1.2}
      />
      {l69('M9.6 17.5H12.6M18.2 17.5V13H21.2M26.8 8.5v9', '#7f7f7f', 1.1)}
    </>
  );
  /* treemap preview (16px, measured r3): edge-to-edge cells on a thick #7f7f7f 2.2u gray grid:
     outer (1.2,1.2)-(30.8,30.8), a vertical rule at x13.2 (blue column | white cells), a horizontal
     at y7.7 (x13.2..30.8), a vertical at x21 (y7.7..30.8) and a horizontal at y19.5 (x21..30.8).
     The left column holds two pale-blue cells (#c6e0f6 fill, thin #8fb4de frames) inset in a white
     gutter, split at y15 by a blue rule. */
  icons['ribbon-button-chart-treemap'] = (
    <>
      <rect
        x={1.2}
        y={1.2}
        width={29.6}
        height={29.6}
        fill={T69.white}
        stroke="#7f7f7f"
        strokeWidth={2.2}
      />
      {l69(
        'M13.2 1.2V30.8M13.2 7.7H30.8M21 7.7V30.8M21 19.5H30.8',
        '#7f7f7f',
        2.2,
      )}
      <rect
        x={2.3}
        y={2.3}
        width={9.8}
        height={13.2}
        fill="#c6e0f6"
        stroke="#8fb4de"
        strokeWidth={1.2}
      />
      <rect
        x={2.3}
        y={16.6}
        width={9.8}
        height={12.9}
        fill="#c6e0f6"
        stroke="#8fb4de"
        strokeWidth={1.2}
      />
    </>
  );
}
