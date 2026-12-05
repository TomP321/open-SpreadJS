import React from 'react';
import { T69, l69, GEARBLUE } from './tab-pieces.tsx';

export function registerPageLayout(
  icons: Record<string, React.ReactNode>,
): void {
  /* --- Page Layout tab ------------------------------------------------------------------- */
  /* margins (24px, measured): plain page 5.17..26.17 x 0.7..31.2 stroke #595959 1.35 with four
     light-blue margin guides across it at x10.17/21.17 and y5.17/26.17. */
  icons['ribbon-button-margins'] = (
    <>
      <rect
        x={5.17}
        y={0.7}
        width={21}
        height={30.5}
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.35}
      />
      {l69(
        'M10.17 0.7V31.2M21.17 0.7V31.2M5.17 5.17H26.17M5.17 26.17H26.17',
        T69.midBlue,
        1.35,
      )}
    </>
  );
  /* paperSize: portrait page 9..28.3 x 6..31.3 with a folded top-right corner, a blue vertical
     T-headed double arrow at x4.17 and a horizontal one at y1.17 (measured). */
  icons['ribbon-button-paper-size'] = (
    <>
      <path
        d="M9 31.3V6H24.3L28.3 10V31.3Z"
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {l69('M24.3 6V10H28.3', '#595959', 1.3)}
      {l69('M4.17 6.7V28.3M2.2 6.7H6.1M2.2 28.3H6.1', GEARBLUE, 1.6)}
      {l69('M9 1.17H26.5M9 0V3.3M26.5 0V3.3', GEARBLUE, 1.6)}
    </>
  );
  /* orientation: portrait sheet behind (left frame 1.5, foot 14.2, fold at top-right
     (11,1.5)-(14.5,5)) and a landscape sheet in front (8.5..28.5 x 13.5..31.2, fold
     (23.5,13.5)-(28.5,18.5)). */
  icons['ribbon-button-page-layout-orientation'] = (
    <>
      <path
        d="M1.5 21V1.5H11L14.5 5V13.5"
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.5}
        strokeLinejoin="miter"
      />
      {l69('M11 1.5V5H14.5', '#595959', 1.35)}
      <path d="M1.5 21H8.5" fill="none" stroke="#595959" strokeWidth={1.5} />
      <path
        d="M8.5 31.2V13.5H23.5L28.5 18.5V31.2Z"
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.5}
        strokeLinejoin="miter"
      />
      {l69('M23.5 13.5V18.5H28.5', '#595959', 1.35)}
    </>
  );
  icons['ribbon-control-orientationportrait'] = (
    <>
      <path
        d="M9 3H20L25 8V29H9Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {l69('M20 3V8H25', T69.ink, 1.3)}
    </>
  );
  icons['ribbon-control-orientationlandscape'] = (
    <>
      <path
        d="M4 7H29V19L24 24H4Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {l69('M29 19H24V24', T69.ink, 1.3)}
    </>
  );
  icons['ribbon-button-page-portrait'] =
    icons['ribbon-control-orientationportrait'];
  icons['ribbon-button-page-landscape'] =
    icons['ribbon-control-orientationlandscape'];
  /* printArea (24px, measured via unit map): page frame #595959 1.35u — left x3.2 (y1..30.4),
     top edge y1 to x16.4, dog-ear fold: hypotenuse (16.4,1)→(22.2,7.3) with flap edges (vertical
     x16.4 to y7.3 + horizontal to the right frame), right frame x22.2 from 7.3 down to ~14.5,
     bottom edge y30.4 x3.2..12.7; blue print-area frame 1.7u x5.2..19.5 x 2.6..27.4 (corner tucked
     under the fold); printer lower right: tray 17.7..25.1 y16.4..21, body 13.7..27 y21..27.3,
     output paper 18..25.3 y27.3..31.4, small grey dot at the body's inner left. */
  const printer69 = (
    bx = 14.6,
    by = 21.3,
    ph = 4.8,
    oh = 4.3,
  ): React.ReactElement => (
    <>
      <path
        d={`M${bx + 4.5} ${by}V${by - ph}h7V${by}`}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.15}
      />
      <rect
        x={bx + 0.55}
        y={by + 0.55}
        width={14.9}
        height={5.4}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.15}
      />
      <path
        d={`M${bx + 4.5} ${by + 6}v${oh}h7v-${oh}`}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.15}
      />
      <rect x={bx + 2} y={by + 1.4} width={1.2} height={1.2} fill={T69.ink} />
    </>
  );
  /* printArea (24px, measured r3): the page frame is only left/bottom/right + the fold flap:
     left edge centre x3.1 (y2.4..29.8), bottom y29.7 to x13.8, right edge x24 only y8..14.8;
     flap: vertical x17.1 (1.8..7.5), horizontal y7.5 to x24, cut-diagonal (17.6,1.6)→(23.6,7.4).
     The blue print-area frame: top edge y2.2 from x4.9 to 16.4 (ends at the flap), left x5 full
     to y27.2, bottom y27.2 to x13.6, and a short right edge at x22 (y8.3..14.8). Printer body
     origin (14.6,21.3). */
  icons['ribbon-button-print-area'] = (
    <>
      <path
        d="M3.1 29.7V2.4M3.1 29.7H13.8M24 7.6V14.8"
        fill="none"
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      <path
        d="M17.1 1.8V7.5H24"
        fill="none"
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      {l69('M17.6 1.6L23.9 7.6', T69.ink, 1.3)}
      <path
        d="M16.4 2.2H5V27.2H13.6"
        fill="none"
        stroke={GEARBLUE}
        strokeWidth={1.15}
      />
      <path d="M22 8.3V14.8" fill="none" stroke={GEARBLUE} strokeWidth={1.15} />
      {printer69()}
    </>
  );
  /* printTitles (24px, measured r3): grid #666 1.2u outer (0,2.4)-(27.8,24.6); grey #c4c4c4 1.3u
     rules at x9.5/18.5 below the band plus one horizontal rule at y15.7; a RED #e65249 1.2u
     outline around the whole top row band (outer x0..28, y1.8..9.8) with red dividers at x9.5/18.5
     splitting it into three red cells; printer at body origin (16,19.5). */
  icons['ribbon-button-print-titles'] = (
    <>
      <rect
        x={0.6}
        y={3}
        width={26.6}
        height={21}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      {l69('M9.5 9.8V24M18.5 9.8V24M1.2 15.7H26.6', '#c4c4c4', 1.3)}
      <rect
        x={0.6}
        y={2.4}
        width={26.8}
        height={6.5}
        fill={T69.white}
        stroke="#e65249"
        strokeWidth={1.2}
      />
      {l69('M9.5 2.4V9.5M18.5 2.4V9.5', '#e65249', 1.2)}
      {printer69(16, 19.5, 4.5, 4.5)}
    </>
  );
  /* worksheetBackground: full-width grid sheet (0.5..31.5 x 3.2..25.2, gray rules at x10.5/21.5
     y10.3/17.3, foot at the lower-left) painted with blue mountains + an orange sun (measured). */
  icons['ribbon-button-page-setup-background'] = (
    <>
      <rect
        x={0.5}
        y={3.2}
        width={31}
        height={22}
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.4}
      />
      <path
        d="M3 25.2V29.2H9.5L13 25.2"
        fill="none"
        stroke="#595959"
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {l69(
        'M10.5 3.2V25.2M21.5 3.2V25.2M0.5 10.3H31.5M0.5 17.3H31.5',
        T69.silver,
        1.35,
      )}
      <path
        d="M1.2 24.5L10.5 13.3 20 24.5Z"
        fill={T69.midBlue}
        stroke="#4a87c8"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      <path
        d="M16 24.5L23.5 17.3 31 24.5Z"
        fill={T69.midBlue}
        stroke="#4a87c8"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      <circle cx={24.7} cy={10.5} r={2.5} fill="#ff9a3a" />
    </>
  );
  icons['ribbon-button-breaks'] = (
    <>
      {l69('M6 1V11H26V1', T69.ink, 1.4)}
      <path
        d="M1 16H31"
        fill="none"
        stroke="#7fb2e5"
        strokeWidth={1.3}
        strokeDasharray="2.6 2.2"
        strokeLinecap="butt"
      />
      {l69('M6 31V21H26V31', T69.ink, 1.4)}
    </>
  );
}
