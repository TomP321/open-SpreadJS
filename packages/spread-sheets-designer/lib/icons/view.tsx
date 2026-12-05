import React from 'react';
import { T69, l69, GEARBLUE, l69r } from './tab-pieces.tsx';

export function registerView(icons: Record<string, React.ReactNode>): void {
  /* --- View tab --------------------------------------------------------------------------
     TASK 69 r3 measured via .probe/t69/bands.py on DPR4 crops: freeze docs (24px): ink
     frame 1.35u at (2.8,3.2)-(29.8,23.2) with peel foot (left frame to y27.2, tab bottom,
     diagonal back at x14.5, extra 23.2 line above the tab); grid rules #bbb 1.35u at
     x11.8/20.8 x y8.2/13.2/18.2; the selected cell is exactly col2 x row2 (11.8..20.8 x
     8.2..13.2), fill #81befc, border #367fc9 1.7u. viewportFreeze darkens the two split
     rules and hatches only the frozen bands (row1 full width + col1); unFreeze hatches
     the whole sheet; 45° hatch lines pitch ~6.5u, #81befc 1.7u. */
  const freezeDoc69 = (): React.ReactElement => (
    <>
      <path
        d="M2.8 27.2V3.2H29.8V23.2H14.5L11 27.2Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
        strokeLinejoin="miter"
      />
      {l69('M2.8 23.2H11', T69.ink, 1.35)}
    </>
  );
  const freezeCell69 = (): React.ReactElement => (
    <rect
      x={11.8}
      y={8.2}
      width={9}
      height={5}
      fill={T69.midBlue}
      stroke={T69.blue}
      strokeWidth={1.4}
    />
  );
  const hatchLines69 = (cs: number[]): React.ReactElement => (
    <>
      {cs.map((c) => (
        <React.Fragment key={`h${c}`}>
          {l69(
            `M${Math.max(2.8, c - 23.2).toFixed(1)} ${Math.min(23.2, c - 2.8).toFixed(1)}L${Math.min(29.8, c - 3.2).toFixed(1)} ${Math.max(3.2, c - 29.8).toFixed(1)}`,
            '#9dc7f0',
            1.4,
          )}
        </React.Fragment>
      ))}
    </>
  );
  icons['ribbon-button-freezepane'] = (
    <>
      {freezeDoc69()}
      {l69('M20.8 3.2V23.2M13.2 2.8H29.8M18.2 2.8H29.8', T69.silver, 1.35)}
      {l69('M11.8 3.2V23.2M8.2 2.8H29.8', '#333333', 1.5)}
      <clipPath id="t69-vf-clip">
        <path d="M2.8 3.2H29.8V8.2H11.8V23.2H2.8Z" />
      </clipPath>
      <g clipPath="url(#t69-vf-clip)">
        {hatchLines69([8.7, 15.2, 21.7, 28.2, 34.7])}
      </g>
      {freezeCell69()}
    </>
  );
  icons['ribbon-button-unfreezepane'] = (
    <>
      {freezeDoc69()}
      {l69(
        'M11.8 3.2V23.2M20.8 3.2V23.2M8.2 2.8H29.8M13.2 2.8H29.8M18.2 2.8H29.8',
        T69.silver,
        1.35,
      )}
      <clipPath id="t69-uf-clip">
        <path d="M2.8 3.2H29.8V23.2H2.8Z" />
      </clipPath>
      <g clipPath="url(#t69-uf-clip)">
        {hatchLines69([7, 13.5, 20, 26.5, 33, 39.5, 46, 52.5])}
      </g>
      {freezeCell69()}
    </>
  );
  icons['ribbon-button-zoomtoselection'] = (
    <>
      <path
        d="M1.8 29.5V3.2H29.8V26.3H14L10.5 29.5Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
        strokeLinejoin="miter"
      />
      {l69('M1.8 26.3H10.5', T69.ink, 1.35)}
      {l69('M8.8 3.2V26.3M15.8 3.2V26.3M22.8 3.2V26.3', T69.silver, 1.35)}
      {l69('M1.8 8.2H29.8M1.8 13.2H29.8M1.8 18.2H29.8', T69.silver, 1.35)}
      <rect x={8.8} y={8.2} width={7} height={5} fill={T69.midBlue} />
      <rect x={15.8} y={8.2} width={7} height={5} fill={T69.paleBlue} />
      <rect x={8.8} y={13.2} width={7} height={5} fill={T69.paleBlue} />
      <rect x={15.8} y={13.2} width={7} height={5} fill={T69.midBlue} />
      {l69(
        'M8.8 8.2H22.8V18.2H8.8ZM15.8 8.2V18.2M8.8 13.2H22.8',
        T69.blue,
        1.3,
      )}
      <circle
        cx={24.8}
        cy={22.8}
        r={6.2}
        fill={T69.white}
        stroke="#4a80c8"
        strokeWidth={1.8}
      />
      {l69('M29.5 27.2L32 29.7', '#4a80c8', 1.9)}
    </>
  );
  icons['ribbon-button-zoom'] = (
    <>
      <circle
        cx={12.5}
        cy={12.5}
        r={8.5}
        fill="none"
        stroke="#5b96cf"
        strokeWidth={1.68}
      />
      {l69('M19 19L27.5 27.5', '#5b96cf', 3)}
    </>
  );
  icons['ribbon-button-zoomdefault'] = (
    <>
      <path
        d="M3.8 26.2V3.2H14.5L20.8 9.5V26.2Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {l69('M14.5 3.2V9.5H20.8', T69.ink, 1.3)}
      <path
        d="M21.5 3.2H28.8M28.8 3.2V16.5"
        fill="none"
        stroke={T69.mid}
        strokeWidth={1.6}
        strokeDasharray="1.7 2.1"
        strokeLinecap="butt"
      />
      {l69('M17.5 14.2H24.6', GEARBLUE, 2.2)}
      <path d="M24.2 11.5L28 14.2l-3.8 2.7Z" fill={GEARBLUE} />
      <rect x={15.9} y={20.2} width={13.9} height={9.4} fill={GEARBLUE} />
      {l69('M18.9 22.1v6.6', T69.white, 1.4)}
      <rect
        x={20.7}
        y={22.4}
        width={2.6}
        height={5.8}
        rx={1.2}
        fill="none"
        stroke={T69.white}
        strokeWidth={1.2}
      />
      <rect
        x={24.9}
        y={22.4}
        width={2.6}
        height={5.8}
        rx={1.2}
        fill="none"
        stroke={T69.white}
        strokeWidth={1.2}
      />
      {l69r(
        'M26.6 26.6m-1.6 0a1.6 2.4 0 1 0 3.2 0a1.6 2.4 0 1 0 -3.2 0',
        T69.white,
        1.5,
      )}
    </>
  );
  /* focusCell (24px, measured r3): plus of five adjacent squares — mid-blue #81befc arms with thin
     #367fc9 borders meeting a white centre cell (thin #4d4d4d border) at x10.5/21.5 × y10.5/21.5. */
  icons['ribbon-button-focuscell'] = (
    <>
      <rect
        x={10.5}
        y={0.6}
        width={11}
        height={10}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.2}
      />
      <rect
        x={10.5}
        y={21.4}
        width={11}
        height={10}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.2}
      />
      <rect
        x={0.6}
        y={10.5}
        width={10}
        height={11}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.2}
      />
      <rect
        x={21.4}
        y={10.5}
        width={10}
        height={11}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.2}
      />
      <rect
        x={10.5}
        y={10.5}
        width={11}
        height={11}
        fill={T69.white}
        stroke="#4d4d4d"
        strokeWidth={1.2}
      />
    </>
  );
  /* selectionPane (View, 24px, measured r3): yellow panel (#ffd95d fill, #ee8815 frame) at the upper
     right (11.5,1.5)-(29,14.5); a thin white outlined pane lower-left (2.5,14)-(20.5,25.5); a
     black-outlined white cursor overlapping the lower-right. */
  icons['gc-designer-selection-pane-ribbon'] = (
    <>
      <rect
        x={12.1}
        y={2.1}
        width={16.5}
        height={12}
        fill="#ffd95d"
        stroke="#ee8815"
        strokeWidth={1.2}
      />
      <rect
        x={3.1}
        y={14.6}
        width={17}
        height={10.4}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      <path
        d="M16.8 12.2L17.2 26.2 20.5 23.2 23.1 28.6 25.3 27.5 22.8 22.4 28.3 22.2Z"
        fill={T69.white}
        stroke="#4d4d4d"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
    </>
  );
  /* commandPalette (24px, measured r3): thin #666 square (1.5,5)-(30,28.5); blue '>_' prompt (2.3u);
     a small plain magnifier (no gear) overlapping the top-right corner. */
  icons['ribbon-button-command-palette'] = (
    <>
      <rect
        x={2.1}
        y={5.6}
        width={27.9}
        height={22.9}
        rx={0.6}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.2}
      />
      {l69('M6.8 9.8L12.8 15.8L6.8 21.8', GEARBLUE, 2.3)}
      {l69('M14.8 21.2H22.3', GEARBLUE, 2.3)}
      <circle
        cx={24.8}
        cy={6.3}
        r={5.3}
        fill={T69.white}
        stroke={GEARBLUE}
        strokeWidth={1.8}
      />
      {l69('M28.7 10.2L31.2 12.7', GEARBLUE, 2)}
    </>
  );
}
