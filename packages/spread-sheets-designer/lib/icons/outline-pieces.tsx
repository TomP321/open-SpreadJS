import React from 'react';
import { P, hair, line, path } from './primitives.tsx';

/* --- Data-tab outline icons (TASK 63 item 8, measured from the live reference) -----
   The trial's Outline family uses a grey 3x1 row table carrying colored value bars,
   and a "medallion" box: a grey square holding a dark diamond ring + cross arms
   reaching the box edges, with a white square hole at the center. Group adds bracket
   arms from the box to the table; Ungroup stamps a red box with an inner "/" over
   the lower half; Subtotal stacks a medallion box over a solid-diamond box with a
   white plus and puts an orange bar on the table's last row. Show/Hide Detail are a
   plus/minus at the left and 7 short grey bars at the right, every third one
   extending further left (measured ink runs). */
export const outlineTable = (
  barColors: string[],
  barY = [2, 12, 22],
  rules = [8, 20],
) => (
  <>
    <rect
      x={16}
      y={0}
      width={14}
      height={28}
      fill={P.white}
      stroke={P.gray}
      strokeWidth={2.2}
    />
    {hair(`M16 ${rules[0]}H30M16 ${rules[1]}H30`, P.gray, 1.8)}
    {barColors.map((c, i) => (
      <rect key={i} x={20} y={barY[i]} width={6} height={2} fill={c} />
    ))}
  </>
);
export const groupArms = () => hair('M8 8V0h4M8 20v8h4', P.gray, 2.4);
export const medallion = (x: number, y: number) => (
  <>
    <rect
      x={x}
      y={y}
      width={11}
      height={11}
      fill={P.white}
      stroke={P.gray}
      strokeWidth={2.4}
    />
    {line(
      `M${x + 5.5} ${y}V${y + 11}M${x} ${y + 5.5}H${x + 11}`,
      '#3d3d3d',
      2.4,
      'butt',
    )}
    {path(
      `M${x + 5.5} ${y} ${x + 11} ${y + 5.5} ${x + 5.5} ${y + 11} ${x} ${y + 5.5}Z`,
      'none',
      '#3d3d3d',
      2.2,
    )}
    <rect x={x + 3.9} y={y + 3.9} width={3.2} height={3.2} fill={P.white} />
  </>
);
export const detailBars = (baseY: number) => (
  <>
    {[0, 1, 2, 3, 4, 5, 6].map((k) => (
      <React.Fragment key={k}>
        {line(`M${k % 3 ? 22 : 18} ${baseY + 4 * k}H28`, P.gray, 2, 'butt')}
      </React.Fragment>
    ))}
  </>
);
