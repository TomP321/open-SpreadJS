import React from 'react';
import { T69, l69, GEARBLUE, l69r } from './tab-pieces.tsx';
import { line } from './primitives.tsx';
import { detailBars } from './outline-pieces.tsx';

export function registerDataTools(
  icons: Record<string, React.ReactNode>,
): void {
  /* removeDuplicates (24px): see the redraw comment in the block. */
  icons['ribbon-button-remove-duplicates'] = (
    <>
      {/* TASK 150 redraw: the trial draws ONE sheet outline (grey) with two duplicated blue rows
        (top row + bottom row) — our two detached bars did not read as duplicates. */}
      <rect
        x={4}
        y={3.5}
        width={18}
        height={25.5}
        fill={T69.white}
        stroke="#7f7f7f"
        strokeWidth={1.2}
      />
      <rect
        x={4}
        y={3.5}
        width={18}
        height={8}
        fill={T69.midBlue}
        stroke={T69.blue}
        strokeWidth={1.2}
      />
      <rect
        x={4}
        y={21}
        width={16.5}
        height={8}
        fill={T69.midBlue}
        stroke={T69.blue}
        strokeWidth={1.2}
      />
      {l69('M19 21.5L27.5 30M27.5 21.5L19 30', T69.white, 3.8)}
      {l69('M19 21.5L27.5 30M27.5 21.5L19 30', '#e65249', 1.9)}
    </>
  );
  /* editLinks (24px, cmap r4): document x4..25 y2.5..28, big folded corner (slant (15,2.5)→(25,12.5),
     fold vertical x15 + horizontal y12.5); two tilted hollow blue chain links over the lower half,
     the lower-right link drawn over the first with a white gap. */
  icons['ribbon-button-editLinks'] = (
    <>
      <path
        d="M4.5 28V2.5H15L25 12.5V28Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
        strokeLinejoin="miter"
      />
      {l69('M15 2.5V12.5H25', T69.ink, 1.2)}
      <g transform="rotate(-32 10 18)">
        <rect
          x={4.5}
          y={15}
          width={11}
          height={6.8}
          rx={3.4}
          fill={T69.white}
          stroke={GEARBLUE}
          strokeWidth={1.9}
        />
      </g>
      <g transform="rotate(-32 21.5 22)">
        <rect
          x={15.5}
          y={18.5}
          width={12}
          height={7}
          rx={3.5}
          fill="none"
          stroke={T69.white}
          strokeWidth={4.4}
        />
        <rect
          x={15.5}
          y={18.5}
          width={12}
          height={7}
          rx={3.5}
          fill="none"
          stroke={GEARBLUE}
          strokeWidth={1.9}
        />
      </g>
    </>
  );
  /* dataValidation (24px main, cmap-measured r4): two wide outlined rows (x4..28 & x2..26) with a
     green ✓ over row1's right end and a red ✗ over row2's right end; thin strokes. */
  icons['gc-ribbon-control-dropdown-datavalidationsmall'] = (
    <>
      <rect
        x={3.5}
        y={3}
        width={24}
        height={9.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      <rect
        x={2.5}
        y={17.5}
        width={23.5}
        height={9.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      {l69('M19 7L22 10.5L26.5 3.5', T69.white, 4)}
      {l69('M19 7L22 10.5L26.5 3.5', T69.green, 2.1)}
      {l69('M21 18.5L27.5 25.5M27.5 18.5L21 25.5', T69.white, 4)}
      {l69('M21 18.5L27.5 25.5M27.5 18.5L21 25.5', '#e65249', 2.1)}
    </>
  );
  /* whatIfAnalysis (24px, measured): grid frame #666 1.35u: left x2.85 (y2.2..23.2), top y2.2 to
     x29.85, right x29.85 only down to y11.5, bottom y23.2 only to x21.3; grey 1.35u rules x12 full
     height, x21 down to y12.5, y9.3 from x12.7, y16.2 short from x12.7; left-column cells rows 1+3
     filled pale #85bbfc with 1.7u blue borders (2.85..12.5 × 2.25..10.35 and 16.15..23.25); a big
     blue question mark over the lower right (hook x20.5..29.5 y11.7..21, stem 2.7u at x24.8..27.5,
     square dot 26.2..29.8 with its own square dot). */
  icons['ribbon-button-whatIfAnalysis'] = (
    <>
      {l69('M2.85 2.2V23.2H21.3M2.85 2.2H29.85V11.5', T69.ink, 1.35)}
      {l69(
        'M12 2.2V23.2M21 2.2V12.5M12.7 9.3H29M12.7 16.2H18.6',
        T69.silver,
        1.35,
      )}
      <rect
        x={3.7}
        y={3.1}
        width={8.8}
        height={6.4}
        fill="#85bbfc"
        stroke={GEARBLUE}
        strokeWidth={1.7}
      />
      <rect
        x={3.7}
        y={17}
        width={8.8}
        height={6.3}
        fill="#85bbfc"
        stroke={GEARBLUE}
        strokeWidth={1.7}
      />
      {l69r(
        'M21.4 14.4a4.6 4.6 0 1 1 6.4 5.6c-1.4 1.3-1.8 2-1.8 3.9',
        GEARBLUE,
        2.7,
      )}
      <rect x={24.8} y={26.2} width={2.7} height={3.1} fill={GEARBLUE} />
    </>
  );
  /* templateDesignMode (24px, measured): 3-col grid frame #666 1.2u x2.5..26.5 × 2.2..27.2, rules
     x9.5/x19.5 full height, grey 1.2u horizontals y6.8/y13.5/y20.5; middle column rows 2-3 filled
     pale blue #81befc with a 1.5u blue outline; a big paintbrush from the top-right: rounded 4.6u
     grey handle (29.3,4.5)→(17.5,17.5), white collar at (15.5,19.5), blue bristle blob centred
     (12.5,25.5) reaching down to y30. */
  icons['ribbon-button-template'] = (
    <>
      {l69('M2.5 2.2H26.5V27.2H2.5Z', T69.ink, 1.2)}
      {l69('M9.5 2.2V27.2M19.5 2.2V27.2', T69.ink, 1.2)}
      {l69('M2.5 6.8H26.5M2.5 13.5H26.5M2.5 20.5H26.5', T69.silver, 1.2)}
      <rect
        x={9.5}
        y={6.8}
        width={10}
        height={13.7}
        fill="#81befc"
        stroke={GEARBLUE}
        strokeWidth={1.5}
      />
      {l69('M9.5 13.6H19.5', GEARBLUE, 1.2)}
      {line('M29.3 4.5L17.8 17', '#9b9b9b', 4.6, 'round')}
      <circle
        cx={16.1}
        cy={18.9}
        r={2.4}
        fill={T69.white}
        stroke="#c8c8c8"
        strokeWidth={1.2}
      />
      <path
        d="M13 21.4c4.4-1 7 1.5 6.6 4.6-0.5 3.8-4.4 5.6-7.8 4-2.6-1.4-3.4-4.4-1.6-7 0.8-1.1 1.8-1.4 2.8-1.6Z"
        fill={GEARBLUE}
      />
      {l69r('M9.9 25.5c0.6-1.8 2-3.2 3.6-4', T69.white, 1.4)}
    </>
  );
  icons['ribbon-button-showdetail'] = (
    <>
      {l69('M8 6V14M4 10H12', T69.mid, 2.2)}
      {detailBars(6)}
    </>
  );
  icons['ribbon-button-hidedetail'] = (
    <>
      {l69('M4 8H12', T69.mid, 2.2)}
      {detailBars(4)}
    </>
  );
}
