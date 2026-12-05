import React from 'react';
import { T69, GEARBLUE, l69 } from './tab-pieces.tsx';

export function registerInsertObjects(
  icons: Record<string, React.ReactNode>,
): void {
  /* barcode (24px, measured r3 on a 1u grid): finders 10u at (2.8,2.8)/(18.4,2.8)/(2.8,18.4) with
     1.2u frames and 2.4u centred dots; two staggered dashed gutter columns at x14.6/16.6 below and
     between the top finders; three full bar rows y13.8/15.8/17.8 (left 3.4..13.4, right 18.4..28.4
     with random 1u breaks); a lower-right module field of broken bar rows at y20.2/23.2/26.2 plus
     short vertical dashes; everything #666666 (the official crop has exactly two colors). */
  icons['ribbon-button-barcode'] = (
    <>
      {[
        [3.4, 3.4],
        [19, 3.4],
        [3.4, 19],
      ].map(([x, y], i) => (
        <React.Fragment key={i}>
          <rect
            x={x}
            y={y}
            width={9}
            height={9}
            fill={T69.white}
            stroke={T69.ink}
            strokeWidth={1.2}
          />
          <rect
            x={x + 3.3}
            y={y + 3.3}
            width={2.4}
            height={2.4}
            fill={T69.ink}
          />
        </React.Fragment>
      ))}
      <path
        d="M14.6 3V6.4M14.6 8.4V12.4M14.6 13.8V18.6M16.6 2.8V5.8M16.6 7.8V12.8M16.6 19.5V22M16.6 24.5V27"
        fill="none"
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      {[
        [13.8, 3.4, 10],
        [15.8, 3.4, 10],
        [17.8, 3.4, 10],
      ].map(([y, x, w], i) => (
        <rect key={`l${i}`} x={x} y={y} width={w} height={1.1} fill={T69.ink} />
      ))}
      {[
        [13.8, 18.4, 6],
        [13.8, 25.4, 3],
        [15.8, 19.4, 5],
        [15.8, 26.4, 2],
        [17.8, 18.4, 6],
        [17.8, 25.4, 3],
      ].map(([y, x, w], i) => (
        <rect key={`r${i}`} x={x} y={y} width={w} height={1.1} fill={T69.ink} />
      ))}
      {[
        [20.2, 18.4, 3],
        [20.2, 22.4, 3.5],
        [20.2, 27, 1.4],
        [23.2, 19.5, 3.4],
        [23.2, 24, 3],
        [26.2, 18.4, 3.2],
        [26.2, 22.5, 3],
        [26.2, 26.5, 1.9],
      ].map(([y, x, w], i) => (
        <rect key={`q${i}`} x={x} y={y} width={w} height={1.1} fill={T69.ink} />
      ))}
      <path
        d="M18.9 20.2V24M21.4 23.2V27.4M25.4 20.2V24.6M27.8 14V18.4M27.8 20.2V23.5M27.8 26.2V28.8"
        fill="none"
        stroke={T69.ink}
        strokeWidth={1.2}
      />
    </>
  );
  icons['ribbon-button-picture-big'] = (
    <>
      <rect
        x={2.5}
        y={2.5}
        width={27}
        height={27}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <path
        d="M3.4 28.9L10 11.5 20.5 28.9Z"
        fill="#d6e9f8"
        stroke="#4a87c8"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      <path
        d="M13.5 28.9L21.5 14 28.6 28.9Z"
        fill="#cde3f6"
        fillOpacity={0.85}
        stroke="#4a87c8"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      <circle cx={21.2} cy={7.8} r={2.2} fill="#e07030" />
    </>
  );
  icons['ribbon-button-picture'] = icons['ribbon-button-picture-big'];
  icons['ribbon-button-shapes'] = (
    <>
      <rect
        x={3.5}
        y={7.5}
        width={11.5}
        height={11.5}
        fill="none"
        stroke={T69.blue}
        strokeWidth={1.7}
      />
      <circle
        cx={21}
        cy={10.5}
        r={6.5}
        fill="none"
        stroke={T69.blue}
        strokeWidth={1.7}
      />
      <path
        d="M17 21.5L22 26.5L27 21.5L22 16.5Z"
        fill={T69.white}
        stroke={T69.blue}
        strokeWidth={1.7}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-camera-shape'] = (
    <>
      <rect
        x={1.4}
        y={10}
        width={29.2}
        height={17.4}
        rx={2.8}
        fill={T69.white}
        stroke="#6e6e6e"
        strokeWidth={1.35}
      />
      <path
        d="M11 10.4 L12.1 6.7 a1.4 1.4 0 0 1 1.35-1 h5.1 a1.4 1.4 0 0 1 1.35 1 L21 10.4"
        fill={T69.white}
        stroke="#6e6e6e"
        strokeWidth={1.3}
      />
      <circle cx={4.6} cy={13.9} r={1.25} fill="#e03c31" />
      <circle
        cx={16.2}
        cy={19.2}
        r={6.1}
        fill={T69.white}
        stroke="#7d7d7d"
        strokeWidth={1.5}
      />
      <circle
        cx={16.2}
        cy={19.2}
        r={4.2}
        fill={T69.white}
        stroke={GEARBLUE}
        strokeWidth={1.6}
      />
      <circle cx={16.2} cy={19.2} r={2.5} fill="#c7e3f8" />
    </>
  );
  icons['ribbon-button-hyperlink'] = (
    <>
      {/* TASK 150: the trial's two links are visibly SEPARATED capsules on the diagonal; ours read
        as one joined figure-eight. Keep the shape, open the gap to ~3 px at 16. */}
      <g transform="rotate(-45 16 16)">
        {l69(
          'M6.2 12.5H11.2a3.5 3.5 0 0 1 0 7H6.2a3.5 3.5 0 0 1 0-7Z',
          T69.blue,
          1.8,
        )}
        {l69(
          'M20.8 12.5H25.8a3.5 3.5 0 0 1 0 7h-5a3.5 3.5 0 0 1 0-7Z',
          T69.blue,
          1.8,
        )}
      </g>
    </>
  );
  /* insertTextBox (24px, measured r3): wide thin box #666 1.2u outer x1..31 × y5..27 with a blue A
     (2.2u strokes) fully inside: apex (16,7.5), legs to y24.5, crossbar at y17.8. */
  icons['ribbon-button-insert-textBox'] = (
    <>
      <rect
        x={1.6}
        y={5.6}
        width={28.8}
        height={20.8}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      {l69('M11.9 24.5L16 7.5l4.1 17M13.7 17.8H18.3', GEARBLUE, 2.2)}
    </>
  );
  /* insertCheckBox (24px, measured r3): sharp thin box #666 1.2u outer 3.5..28.5 with a thin blue ✓. */
  icons['ribbon-button-checkbox-cell-type'] = (
    <>
      <rect
        x={4.1}
        y={4.1}
        width={23.8}
        height={23.8}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      {l69('M8.5 14.5L13 19.2L22 8.8', GEARBLUE, 2.3)}
    </>
  );
  /* formControl (24px, measured r3): briefcase — body #666 1.2u outer x2..30 × y6..27, rounded
     handle x10..18 (top y3), handle-side frame stubs, band line y15.5 up to the latch, grey latch
     square x14..18 y13.5..17.5; a solid blue wrench (head with up-open notch at x18.5..24 y14..19.5,
     shaft to y26.5 with rounded foot) and screwdriver (wide top x26..29.5 y13.8..16.8, thin shaft,
     flange + rounded grip to y27.5) overlap the case's lower right. */
  icons['ribbon-button-formControl'] = (
    <>
      <rect
        x={2.6}
        y={6.6}
        width={26.8}
        height={19.8}
        rx={1}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      {l69(
        'M10.5 6.6V4a1.2 1.2 0 0 1 1.2-1.2h5.6A1.2 1.2 0 0 1 18.5 4v2.6',
        T69.ink,
        1.2,
      )}
      {l69('M2.6 15.5H13.8', T69.ink, 1.15)}
      <rect
        x={14.4}
        y={14.1}
        width={3.6}
        height={3.5}
        fill={T69.white}
        stroke="#8a8a8a"
        strokeWidth={1.1}
      />
      <g fill={GEARBLUE}>
        <path d="M18.7 17.2a2.7 2.7 0 1 0 5.4 0v-1.1h-1.9v1a0.9 0.9 0 1 1-1.6 0v-1h-1.9Z" />
        <path d="M20.6 13.6h1.6v12.2a1 1 0 0 1-1.6 0Z" />
        <rect x={20.1} y={23.8} width={2.6} height={3.4} rx={1.2} />
        <rect x={26.2} y={13.8} width={3.3} height={3} rx={0.9} />
        <rect x={27.2} y={16.6} width={1.5} height={8} />
        <rect x={26} y={23.8} width={3.5} height={1.6} rx={0.6} />
        <rect x={26.6} y={25} width={2.3} height={2.6} rx={1} />
      </g>
    </>
  );
  /* sparklines (24px + gallery, measured r3): open axis — left vertical (x6, y4.5..31.5) crossed by
     two horizontal rules (y6.7 and y30, x5..31); a slim 1.8u blue zigzag between them ending in a
     short down-tail. */
  const sparkAxis69 = (): React.ReactElement => (
    <>{l69('M6 4.5V31.5M5 6.7H31M5 30H31', T69.ink, 1.4)}</>
  );
  icons['ribbon-insert-sparkline-gallery'] = (
    <>
      {sparkAxis69()}
      {l69(
        'M7.5 25.5L10.5 20.5L14 28L18 15.5L21.5 20.5L24.5 16.5L27 19.5',
        GEARBLUE,
        1.8,
      )}
    </>
  );
  icons['ribbon-button-sparklines'] = (
    <>
      {sparkAxis69()}
      {l69(
        'M7.5 25.5L10.5 20.5L14 28L18 15.5L21.5 20.5L24.5 16.5L27 19.5',
        GEARBLUE,
        1.8,
      )}
    </>
  );
}
