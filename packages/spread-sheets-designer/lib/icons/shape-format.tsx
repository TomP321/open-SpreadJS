import React from 'react';
import { T69, l69 } from './tab-pieces.tsx';
import { rect } from './primitives.tsx';

export function registerShapeFormat(
  icons: Record<string, React.ReactNode>,
): void {
  /* --- Shape Format tab ------------------------------------------------------------------ */
  const shapeStyleTile69 = (color: string): React.ReactElement => (
    <>
      <rect
        x={3}
        y={5}
        width={26}
        height={22}
        rx={4.5}
        fill={T69.white}
        stroke={color}
        strokeWidth={1.35}
      />
      <g
        fill="none"
        stroke="#262626"
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8.4 21L11.9 11l3.5 10M9.8 17.6h4.2" />
        <path d="M16.4 7.5V21M16.4 13.6c3.9 0 3.9 7.4 0 7.4" />
        <path d="M25.6 12.6c-.9-1.1-2-1.7-3.3-1.7-2.1 0-3.5 1.7-3.5 4.3s1.4 4.3 3.5 4.3c1.3 0 2.4-.6 3.3-1.7" />
      </g>
    </>
  );
  icons['ribbon-shape-style-1'] = shapeStyleTile69('#262626');
  icons['ribbon-shape-style-2'] = shapeStyleTile69('#2e75b6');
  icons['ribbon-shape-style-3'] = shapeStyleTile69('#ed7d31');
  icons['ribbon-shape-style-4'] = shapeStyleTile69('#a6a6a6');
  icons['ribbon-shape-style-5'] = shapeStyleTile69('#ffc000');
  icons['ribbon-shape-style-6'] = shapeStyleTile69('#5b9bd5');
  icons['ribbon-shape-style-7'] = shapeStyleTile69('#70ad47');
  icons['ribbon-button-shape-change'] = (
    <>
      <rect
        x={1.5}
        y={8}
        width={13}
        height={13}
        fill="none"
        stroke="#6f9fd8"
        strokeWidth={1.5}
      />
      <circle
        cx={21}
        cy={10}
        r={6.8}
        fill={T69.white}
        stroke="#6f9fd8"
        strokeWidth={1.5}
      />
      <path
        d="M14 21L21 28L28 21L21 14Z"
        fill={T69.white}
        stroke="#6f9fd8"
        strokeWidth={1.5}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-shape-alt-text'] = (
    <>
      <rect
        x={1.5}
        y={2.5}
        width={22}
        height={23}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      <path
        d="M3.5 23.5L11 11l5.5 6.5 4-4.5 4.5 10.5Z"
        fill={T69.paleBlue}
        stroke="#4a87c8"
        strokeWidth={1.35}
        strokeLinejoin="round"
      />
      <circle cx={19.5} cy={8.5} r={2.2} fill="#e07030" />
      <rect
        x={13.5}
        y={17.5}
        width={16.5}
        height={12.5}
        fill={T69.white}
        stroke="#4a87c8"
        strokeWidth={1.5}
      />
      {l69('M17 22H27M17 25.5H24', '#8f8f8f', 1.9)}
    </>
  );
  icons['ribbon-button-rotate-shape'] = (
    <>
      {l69('M4.5 15A7 7 0 1 1 8 3.5', T69.blue, 1.8)}
      <path d="M8.5 0.5L14.5 4.5 9.5 8.5 8.5 4.5Z" fill={T69.blue} />
      <path
        d="M3 27H15V10Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.7}
        strokeLinejoin="miter"
      />
      <path d="M17 27H29V9Z" fill="#808080" />
    </>
  );
  icons['ribbon-thumbnail-shape-rotate'] = (
    <>
      {l69('M23.5 11a10 10 0 1 0 2 8', T69.blue, 2.4)}
      <path d="M19 2l7 5.5-8 3z" fill={T69.blue} />
      {rect(11, 12, 10, 8, T69.faintBlue, 1, T69.blue)}
    </>
  );
  icons['ribbon-button-shape-group'] = (
    <>
      <rect
        x={6}
        y={3}
        width={13}
        height={10}
        fill={T69.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      <rect
        x={12}
        y={8}
        width={13}
        height={10}
        fill={T69.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      <rect x={3} y={1} width={4} height={4} fill="#a9c9ea" />
      <rect x={24} y={1} width={4} height={4} fill="#a9c9ea" />
      <rect x={3} y={22} width={4} height={4} fill="#a9c9ea" />
      <rect x={24} y={22} width={4} height={4} fill="#a9c9ea" />
    </>
  );
  icons['ribbon-thumbnail-shape-group'] = (
    <>
      <rect
        x={5}
        y={5}
        width={10}
        height={10}
        fill={T69.faintBlue}
        stroke={T69.blue}
        strokeWidth={1.12}
      />
      <rect
        x={13}
        y={13}
        width={12}
        height={12}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.12}
      />
      {l69('M27 14.5H30M27 17.5H30', T69.mid, 1.4)}
    </>
  );
  icons['ribbon-thumbnail-shapealign'] = (
    <>
      {l69('M4 3V29', T69.ink, 1.5)}
      <rect
        x={7}
        y={4}
        width={8}
        height={5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
      />
      <rect
        x={7}
        y={11}
        width={16}
        height={5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
      />
      <rect
        x={7}
        y={18}
        width={12}
        height={5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
      />
      {l69('M28 26H14', T69.blue, 2)}
      <path
        d="M17.5 22.5L13.5 26 17.5 29.5"
        fill="none"
        stroke={T69.blue}
        strokeWidth={2}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-thumbnail-shape-align'] = icons['ribbon-thumbnail-shapealign'];
  const zsquares69 = (frontYellow: boolean): React.ReactElement => {
    const yellow = (
      <rect
        x={4}
        y={4}
        width={15}
        height={15}
        fill="#fae3b0"
        stroke="#e5b873"
        strokeWidth={1.8}
      />
    );
    const white = (
      <rect
        x={12}
        y={12}
        width={15}
        height={15}
        fill={T69.white}
        stroke="#9a9a9a"
        strokeWidth={1.8}
      />
    );
    return frontYellow ? (
      <>
        {white}
        {yellow}
      </>
    ) : (
      <>
        {yellow}
        {white}
      </>
    );
  };
  icons['ribbon-button-shape-bring-forward'] = zsquares69(true);
  icons['ribbon-button-shape-send-backward'] = zsquares69(false);
  icons['ribbon-button-shape-bring-to-front'] = zsquares69(true);
  icons['ribbon-button-shape-send-to-back'] = zsquares69(false);
  icons['ribbon-button-formatPane'] = (
    <>
      <path
        d="M15 6L25 16L15 26L5 16Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      <circle
        cx={15}
        cy={4.5}
        r={2}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.05}
      />
      {l69('M29 9L20 18', '#9a9a9a', 3)}
      <g transform="rotate(45 19 18)">
        <rect
          x={15.5}
          y={16.5}
          width={7}
          height={3.5}
          fill={T69.silver}
          stroke={T69.mid}
          strokeWidth={0.84}
        />
        <path d="M15.5 20l-4.5 6.5 3.2 2.2 4.5-6.5Z" fill={T69.blue} />
      </g>
    </>
  );
  icons['ribbon-button-format-pane'] = icons['ribbon-button-formatPane'];
  icons['ribbon-thumbnail-shape-format-pane'] =
    icons['ribbon-button-formatPane'];
}
