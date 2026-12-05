import React from 'react';
import { T69, l69, GEARBLUE } from './tab-pieces.tsx';
import { gear16s69 } from './settings-documents.tsx';

export function registerSettingsScrollbars(
  icons: Record<string, React.ReactNode>,
): void {
  /* spreadSettingScrollBar (16px, measured): full-height scrollbar document x5.5..16.75 × 1..28.25
     (#666 1.8u), dark divider under the arrow button at y14.3, solid blue up-triangle in the button
     (11..15.9 × 6..9.8), a small solid left-arrow chip in the trough (~10..12.6 × 19..21), and a big
     solid blue gear centred at (20.6, 23.2) r7.7 with white hub overlapping the trough's lower right. */
  icons['ribbon-button-scrollbars'] = (
    <>
      <rect
        x={5.5}
        y={1}
        width={11.25}
        height={27.25}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.8}
      />
      {l69('M5.5 14.3H16.75', T69.ink, 1.7)}
      <path d="M13.4 5.9 15.9 9.8H10.9Z" fill={GEARBLUE} />
      <path d="M12.6 18.7V21.3L9.8 20Z" fill={GEARBLUE} />
      {gear16s69(20.6, 23.2, 7.7)}
    </>
  );
  icons['ribbon-button-tabstrip'] = (
    <>
      {l69(
        'M2 6H29.8M2 6V20M16 6V20M2 20H16M16 16.6H29.8M29.8 6V16.6',
        T69.ink,
        1.9,
      )}
      <path d="M12.6 11.2V15.6L7.3 13.4Z" fill={GEARBLUE} />
      <path d="M23.2 10.8V13.7L20.3 12.25Z" fill={GEARBLUE} />
      {gear16s69(24.7, 21.2, 6.9)}
    </>
  );
  /* spreadSettingCalculation (16px, measured via unit colour-maps): tall grid sheet x2..30 ×
     3.5..29.5 with a full-width grey band at y10.4, header rules x11.9/x20.9 (between frame and
     band), a body rule x11.9 down to the sheet bottom, a short grey rule y20 in the first column,
     a peeled foot (bottom edge y26.2 to x13.6, foot strip y28.4 to x10.7, fold back to 13.6) and
     a solid blue calculator flush at the lower-right (frame 2u blue 16..31 × 14..31, blue display
     18..28.6 × 17..20.8, 2u keys at x18/23.5/28.5 × y23/27, right column solid orange). */
  icons['ribbon-button-calculation'] = (
    <>
      {l69(
        'M2.9 3.7H30.3V10.9M2.1 3.7V28.6M2.9 25.9H13M2.1 25.9V28.6H10.4L12.9 25.9',
        T69.ink,
        2,
      )}
      {l69(
        'M11.4 4V11M20.75 4V11M2.6 9.85H30M11.4 11V23.7M3.1 19.6H10.9',
        T69.silver,
        1.9,
      )}
      <rect
        x={16}
        y={14}
        width={15}
        height={17}
        fill={T69.white}
        stroke={GEARBLUE}
        strokeWidth={2}
      />
      <rect x={17.4} y={17.4} width={11.3} height={4} fill="#8fc3f5" />
      <rect x={18} y={17} width={10.6} height={3.8} fill={GEARBLUE} />
      {[18, 23.5].flatMap((x) =>
        [23, 27].map((y) => (
          <rect
            key={`k${x}-${y}`}
            x={x}
            y={y}
            width={2.3}
            height={2.3}
            fill="#888888"
          />
        )),
      )}
      {[23, 27].map((y) => (
        <rect
          key={`o${y}`}
          x={28.4}
          y={y}
          width={2.3}
          height={2.3}
          fill="#fa7541"
        />
      ))}
    </>
  );
}
