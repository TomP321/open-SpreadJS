import React from 'react';
import { P } from './primitives.tsx';

/* --- Borders dropdown grid (TASK 63 item 7) --------------------------------
   Measured from the live reference dropdown at DPR4 (16px icons): a grey #666666
   dashed 3x3 grid — 1px lines whose ink occupies CSS [2,15) at rows/cols 2, 8, 14,
   dash 1-on/1-off always starting on an even CSS px — with the affected edge(s)
   replaced by solid blue #367fc9 (= P.blue) lines: 1px, 2px for "thick" (ink
   [13,15)), two 1px lines at [12,13)+[14,15) for "double". "More Borders" is a
   solid 1px blue outer frame with a solid yellow #ffca00 cross inside spanning
   the box interior (ink [3,14)). Unit-32 coords = CSS px x 2: lines at u5/17/29,
   extent u4..30, dasharray "2 2", butt caps so the phase matches the reference. */
const bDash = (d: string): React.ReactElement => (
  <path
    d={d}
    fill="none"
    stroke={P.gray}
    strokeWidth={2}
    strokeDasharray="2 2"
    strokeLinecap="butt"
  />
);
export const bEdge = (d: string, w = 2): React.ReactElement => (
  <path
    d={d}
    fill="none"
    stroke={P.blue}
    strokeWidth={w}
    strokeLinecap="butt"
  />
);
/** Dashed 3x3 grid minus the rows (H) / columns (V) drawn as solid edges. */
export const bGrid = (
  omitH: number[] = [],
  omitV: number[] = [],
): React.ReactElement => (
  <>
    {[3, 15, 27]
      .filter((c) => !omitH.includes(c))
      .map((c) => (
        <React.Fragment key={`h${c}`}>{bDash(`M4 ${c}h26`)}</React.Fragment>
      ))}
    {[5, 17, 29]
      .filter((c) => !omitV.includes(c))
      .map((c) => (
        <React.Fragment key={`v${c}`}>{bDash(`M${c} 2v26`)}</React.Fragment>
      ))}
  </>
);
