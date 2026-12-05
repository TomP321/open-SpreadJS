import React from 'react';
import { T69, l69 } from './tab-pieces.tsx';
import { g, GL, dot } from './primitives.tsx';

/* --- Formulas tab ---------------------------------------------------------------------- */
/* Serif-italic blue fx (own calligraphy): hooked bowl, crossbar, curled descender ball,
   cursive x = two arcs whose lower tails curl outwards. Local bbox ~ (0,0,22,25);
   stroke width passed in 32-unit space. */
/* fx glyph: italic f (top curl + crossbar + tail) with x; curly=true renders the cursive
   double-bow x seen in the showFormulas flag glyph, straight italic × otherwise. */
export const fx69 = (
  x: number,
  y: number,
  k = 1,
  sw = 3.2,
  color = T69.blue,
  curly = false,
): React.ReactElement => (
  <g
    transform={`translate(${x} ${y}) scale(${k})`}
    fill="none"
    stroke={color}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path
      d="M15.2 5.8C14 3 10.2 2.9 8.6 6.3L4.6 18.4C3.9 21 2.8 22.7 1 24.4"
      strokeWidth={sw}
    />
    <path d="M3.4 11.6H14.6" strokeWidth={sw * 0.75} />
    {curly ? (
      <>
        <path
          d="M14.7 10.4C16.7 13 19 15.9 20.8 18.2c0.9 1.2 0.3 2.2-1.1 1.9"
          strokeWidth={sw * 0.82}
        />
        <path
          d="M21.3 10.4C19.3 13 17 15.9 15.2 18.2c-0.9 1.2-0.3 2.2 1.1 1.9"
          strokeWidth={sw * 0.82}
        />
      </>
    ) : (
      <>
        <path d="M14.4 11.2L21.4 19" strokeWidth={sw * 0.82} />
        <path d="M21.4 11.2L15.2 19" strokeWidth={sw * 0.82} />
      </>
    )}
  </g>
);

export function registerFunctions(
  icons: Record<string, React.ReactNode>,
): void {
  /* Thin dark book with folded foot bottom-left + centred coloured symbol. */
  const funcBook69 = (symbol: React.ReactNode): React.ReactElement => (
    <>
      <path
        d="M26.5 24.5V6.2Q26.5 3.4 23.6 3.4H8.4Q5.5 3.4 5.5 6.2V24.5Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {l69('M5.5 24.5V28.6H12.5', T69.ink, 1.5)}
      {symbol}
    </>
  );
  icons['ribbon-button-mathtrigfunction'] = funcBook69(
    <>
      <ellipse
        cx={16}
        cy={13.6}
        rx={4.6}
        ry={6.2}
        fill="none"
        stroke={T69.green}
        strokeWidth={1.8}
      />
      {l69('M11.4 13.6H20.6', T69.green, 1.8)}
    </>,
  );
  icons['ribbon-button-textfunction'] = funcBook69(
    <>{l69('M10.8 20.8L16 7.8l5.2 13M12.7 16.5h6.6', T69.blue, 2.4)}</>,
  );
  /* TASK 150 redraw: the trial shows a stack of THREE green coins (top ellipse + two banded
     discs), not one cylinder; drawn bottom-up so the discs overlap correctly. */
  icons['ribbon-button-financialfunction'] = funcBook69(
    <>
      <path
        d="M10.6 12.6v2.8a5.4 2.2 0 0 0 10.8 0v-2.8"
        fill="#6cc07f"
        stroke={T69.greenDark}
        strokeWidth={1.2}
      />
      <path
        d="M10.6 9.8v2.8a5.4 2.2 0 0 0 10.8 0V9.8"
        fill="#6cc07f"
        stroke={T69.greenDark}
        strokeWidth={1.2}
      />
      <ellipse
        cx={16}
        cy={7.6}
        rx={5.4}
        ry={2.2}
        fill="#8fd69f"
        stroke={T69.greenDark}
        strokeWidth={1.2}
      />
    </>,
  );
  icons['ribbon-button-logicalfunction'] = funcBook69(
    <g transform="translate(1.5 -1.5)">
      {g(GL.qm, '#8546a8', 2.1)}
      {dot(16, 24.2, 1.35, '#8546a8')}
    </g>,
  );
  icons['ribbon-button-datetimefunction'] = funcBook69(
    <>
      <circle
        cx={16}
        cy={14}
        r={6}
        fill="none"
        stroke="#e0503c"
        strokeWidth={1.4}
      />
      {l69('M16 9.8V14.2L19 16', '#e0503c', 1.5)}
    </>,
  );
  icons['ribbon-button-lookupreferencefunction'] = funcBook69(
    <>
      <circle
        cx={14.2}
        cy={13.4}
        r={5.2}
        fill="none"
        stroke={T69.blue}
        strokeWidth={1.6}
      />
      {l69('M18 17.2L22.6 21.8', T69.blue, 2.2)}
    </>,
  );
  icons['ribbon-button-morefunction'] = funcBook69(
    <>
      {dot(11, 14, 1.7, T69.red)}
      {dot(16, 14, 1.7, T69.red)}
      {dot(21, 14, 1.7, T69.red)}
    </>,
  );
  icons['ribbon-button-insertfunction'] = fx69(5, 4.5, 1.15, 2.7);
  /* measured (bands.py + unit scans): panel = near-full 16px box (frame 1.6u at 1.75..31.25 x
     0.75..30.75) with a big fx (bbox 6..26.5 x 5..26.5); showFormulas (16px) = flag: left bar
     x0.5..2.5 to y24.5, top bar to x~21, hypotenuse (21,1.5)→(1.5,24.5), all #666 ~2.4u; fx sits
     lower-right with crossbar at y~16.5. */
  icons['ribbon-show-formulas'] = (
    <>
      <path
        d="M1.6 1.6H21.4L1.6 24.4Z"
        fill={T69.white}
        stroke="#666666"
        strokeWidth={2}
        strokeLinejoin="miter"
      />
      {fx69(5.5, 3, 1, 2.7, T69.blue, true)}
    </>
  );
  icons['gc-formula-editor-panel-ribbon-show'] = (
    <>
      <rect
        x={1.75}
        y={0.75}
        width={29.5}
        height={30}
        fill={T69.white}
        stroke="#595959"
        strokeWidth={1.5}
      />
      {fx69(5.6, 3.4, 0.96, 2.5)}
    </>
  );
}
