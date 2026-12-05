import React from 'react';
import { T69, gear69, GEARBLUE, l69 } from './tab-pieces.tsx';

export const gear16s69 = (
  cx = 24.3,
  cy = 24.3,
  r = 7.8,
): React.ReactElement => (
  <>
    {gear69(cx, cy, r, GEARBLUE)}
    <circle cx={cx} cy={cy} r={r * 0.34} fill={T69.white} />
  </>
);

export function registerSettingsDocuments(
  icons: Record<string, React.ReactNode>,
): void {
  /* --- Settings tab --------------------------------------------------------------------
     TASK 69 r3, re-measured from the DPR4 grid-viewer crops (.probe/t69/gv-settings-*.png):
     - 16px family: full-size peeled-foot document (frame bands #666 1.6u at x 1.45/30.3,
       y 2.45/26.3; foot 4..12.5 down to y29.5), #bbbbbb 1.7u rules at x11.5/21.5 x y9.5/19.5,
       and a SOLID #367fc9 gear r7.8 white hub centred at the lower-right corner ≈(24.3,24.3)
       occluding frame/rule ends; scrollbar/tabstrip gears sit a bit higher with a small chip.
     - 24px General pair: document (2.2,3.2)→(29.4,22.5) with fold step at the lower-left,
       1.45u rules at x11.2/20.2 x y8.7/13.2/18.2; lighter 10-tooth gear fill #81befc,
       outline #367fc9, hub ring + white hub at ≈(24.4,23.8). */
  const doc16s69 = (): React.ReactElement => (
    <>
      <rect
        x={2.25}
        y={3.25}
        width={27.25}
        height={22.25}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={2}
      />
      <path
        d="M4 25.5V29.5H9L13 25.5"
        fill="none"
        stroke={T69.ink}
        strokeWidth={2}
        strokeLinejoin="miter"
      />
    </>
  );
  const doc24s69 = (): React.ReactElement => (
    <>
      <path
        d="M2.2 3.2H29.4V22.5H15.7L12.5 26.4H2.2Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.45}
        strokeLinejoin="miter"
      />
      {l69('M2.2 8.7H28.6M2.2 13.2H28.6M2.2 18.2H17.5', T69.silver, 1.45)}
      {l69('M11.2 3.2V21.5M20.2 3.2V17.5', T69.silver, 1.45)}
    </>
  );
  const gear24s69 = (): React.ReactElement => (
    <>
      {gear69(24.4, 23.8, 7, '#81befc', GEARBLUE, 1.15, 10)}
      <circle
        cx={24.4}
        cy={23.8}
        r={4.2}
        fill="none"
        stroke="#4a80c8"
        strokeWidth={1.1}
      />
      <circle cx={24.4} cy={23.8} r={3} fill={T69.white} />
    </>
  );
  icons['ribbon-button-sheetgeneral'] = (
    <>
      {doc24s69()}
      {gear24s69()}
    </>
  );
  icons['ribbon-button-gridlines'] = (
    <>
      {doc16s69()}
      {l69('M2.25 9.5H29.5M2.25 19.5H17.5', T69.silver, 2)}
      {l69('M11.5 3.25V22.5M21.5 3.25V17', T69.silver, 2)}
      {gear16s69()}
    </>
  );
  /* sheetSettingHeaders (16px, measured r3): yellow band inset inside the frame top: (4.3,5)-(23.7,13.5)
     with the frame's top edge above it; body rules below the band only. */
  icons['ribbon-button-headers'] = (
    <>
      {doc16s69()}
      <rect x={4.3} y={5} width={19.4} height={8.5} fill="#ffca00" />
      {l69('M11.5 14.5V22.5M21.5 14.5V17M2.25 19.5H17.5', T69.silver, 2)}
      {gear16s69()}
    </>
  );
  /* spreadSettingTabStrip (16px, measured r3): frame: thick top bar y5..7 x2..25.5, left edge x2..4,
     tab divider x14..16 to y20.5, bottom bar y19.5..21.5 x2..14, right tab cell: right edge x23.5..25.5
     (y6..17.5) + its bottom bar y16.5..18.5 x16..23.5; big left arrow x7.4..12.8 (y10.2..15.8) and a
     small one x15.4..18.2 (y10.6..13.6); a big solid blue gear centred ≈(22.2,21.8) r8.3. */
  icons['ribbon-button-tabstrip'] = (
    <>
      {l69(
        'M2 6H25.5M2 6V20.5M15 6V20.5M2 20.5H15M17 17.5H24.5M24.5 6V17.5',
        T69.ink,
        1.9,
      )}
      <path d="M12.8 10.2V15.8L7.4 13Z" fill={GEARBLUE} />
      <path d="M18.2 10.6V13.6L15.4 12.1Z" fill={GEARBLUE} />
      {gear16s69(22.2, 21.8, 8.3)}
    </>
  );
  icons['ribbon-button-spreadgeneral'] = (
    <>
      {doc24s69()}
      <rect
        x={13.5}
        y={21.3}
        width={7}
        height={4}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
      />
      {gear24s69()}
    </>
  );
}
