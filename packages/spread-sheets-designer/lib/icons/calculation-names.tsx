import React from 'react';
import { GEARBLUE, T69, l69 } from './tab-pieces.tsx';

export function registerCalculationNames(
  icons: Record<string, React.ReactNode>,
): void {
  /* autoSum (24px, measured r3b): bars 3u (y3.5..6.5 / 25.5..28.5) x3.5..29.7; 2.1u serifs at
     x27.6..29.7 (top one y6.5..19.6, bottom one fused with the bar); diagonals as two flat bands
     joining at the apex (outer point x21, horizontal band width ~5.8u). */
  icons['ribbon-button-autosum'] = (
    /* TASK 150 re-measure (official 14x14 px at 16, ~3px bars): heavy flat Sigma. At 24 px
       (Formulas tab) the same art keeps the trial's proportion. */
    <g fill={GEARBLUE}>
      <rect x={2} y={2.5} width={28} height={6} />
      <rect x={2} y={23.5} width={28} height={6} />
      <rect x={24.5} y={8.5} width={3.5} height={5.2} />
      <rect x={24.5} y={17.3} width={3.5} height={5.2} />
      <path d="M2 8.5H11.5L20.5 16H11Z" />
      <path d="M11 16H20.5L11.5 23.5H2Z" />
    </g>
  );
  /* calculatenow (16px calc): frame 5.5..27.5 x 1.5..31.2 stroke 2 #595959; solid blue display
     6.5..26.5 x 4.5..10.5 with lighter inset band; 3x3 keys 4u at 6u pitch #595959.
     calculationoptions (24px, measured): frame #666 ~1.35u at 5.8..25.8 x 2.2..29.2; display band
     #367fc9 9.4..22.4 x 5.7..10.7 with a pale #85bbfc inset; 3x3 solid #595959 keys 3u at
     x9.33/14.33/19.33 x y12.6/17.8/23 (5u pitch); no gear. */
  icons['ribbon-button-calculateNow'] = (
    <>
      <rect
        x={5.5}
        y={1.5}
        width={22}
        height={29.75}
        fill={T69.white}
        stroke="#595959"
        strokeWidth={2}
      />
      <rect x={6.5} y={4.5} width={20} height={6} fill={GEARBLUE} />
      <rect x={8.5} y={6.3} width={16} height={2.4} fill="#a9c9ea" />
      {[8.5, 14.5, 20.5].flatMap((x) =>
        [12.5, 18.5, 24.5].map((y) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={4}
            height={4}
            fill="#595959"
          />
        )),
      )}
    </>
  );
  icons['ribbon-button-calculationoptions'] = (
    <>
      <rect
        x={5.8}
        y={2.2}
        width={20}
        height={27}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
      />
      <rect x={9.4} y={5.7} width={13} height={5} fill={GEARBLUE} />
      <rect x={10.2} y={6.7} width={11} height={2.7} fill="#85bbfc" />
      {[9.33, 14.33, 19.33].flatMap((x) =>
        [12.6, 17.8, 23].map((y) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={3}
            height={3}
            fill="#595959"
          />
        )),
      )}
    </>
  );
  /* calculateSheet (16px, measured): grid sheet x2.8..30 (frame 2.2u #666; right frame only down to
     the band y10.2; thick 2.3u grey band; header rules x12.35/22.15 between frame and band; body rule
     x12.35 down to the main bottom y22.4 which runs to x16.3; a wide white gap, then a peeled foot
     strip y27.35 to x11.6 folding back to 14.3) + a thick gray-framed calculator flush lower-right
     (frame 2.9u 20..31.3 x 12.8..31, blue display 22.5..28.4 x 15..17.8, 2x2 dark keys 2.5u). */
  icons['ribbon-button-calculateSheet'] = (
    <>
      {l69(
        'M1.5 0.9H30.7V9.4M1.5 0.9V26.4M1.5 22.7H15.7M1.5 22.7V26.4H10.6L14.2 23.4',
        T69.ink,
        1.8,
      )}
      {l69(
        'M11.4 1.9V5.8M20.35 1.9V5.8M2.2 6.85H30.5M11.4 7.8V21.4M3.2 16.8H16',
        '#b8b8b8',
        1.9,
      )}
      <rect
        x={19.6}
        y={12.7}
        width={11.2}
        height={16}
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.8}
      />
      <rect x={22.9} y={15.8} width={5.7} height={2} fill={GEARBLUE} />
      {[21.7, 25.7].flatMap((x) =>
        [20, 23.6].map((y) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={1.8}
            height={1.8}
            fill="#595959"
          />
        )),
      )}
    </>
  );
  /* nameManager (24px, measured r3 from the DPR4 1u-grid crop): open drawer — box outline #666
     1.8u at outer (3.2,18.7)-(22.2,26.9); behind it a gray side wall rising up-right: pentagon
     (23.2,16)-(27.4,11.4)-(27.4,21)-(24.4,24)-(23.2,24) with a 1u white slot at (24.5,17); a gray
     wedge tri (3.7,15.9)-(7.2,11.3) at the left; three blue folder cards with 45° bottom-right
     chamfers: c1 x15.2..25.5 y3.3..5.9, c2 x11.5..25.5 y6.5..9.7, c3 x8.5..24.5 y10.3..15.6 (its
     right edge verticals 12.8..15.6), c3 with a 1.7r white hole at (20.1,13.1). */
  icons['ribbon-button-namemanager'] = (
    <>
      <path d="M23.2 24.6V16.2l4.7-4.9V21.5l-3.4 3.1v1.2Z" fill="#666666" />
      <rect x={24.5} y={17.2} width={1} height={5.6} fill={T69.white} />
      <path d="M3.7 15.9H7.2V11.3Z" fill="#666666" />
      <rect
        x={4.1}
        y={19.6}
        width={17.2}
        height={6.4}
        fill={T69.white}
        stroke="#666666"
        strokeWidth={1.8}
      />
      <path d="M15.2 3.3H25.5L22.9 5.9H15.2Z" fill={GEARBLUE} />
      <path d="M11.5 6.5H25.5L22.5 9.7H11.5Z" fill={GEARBLUE} />
      <path d="M8.5 10.3H24.5V12.8L21.7 15.6H8.5Z" fill={GEARBLUE} />
      <circle cx={20.1} cy={13.1} r={1.7} fill={T69.white} />
    </>
  );
}
