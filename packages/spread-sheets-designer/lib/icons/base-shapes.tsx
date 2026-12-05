import React from 'react';
import {
  rect,
  P,
  circle,
  path,
  g,
  oval,
  line,
  hair,
  GL,
  dot,
} from './primitives.tsx';
import { shapeStyleTile } from './composites.tsx';

export const baseShapesIcons: Record<string, React.ReactNode> = {
  /* Shape Format tab. */
  'ribbon-thumbnail-shape-insert': (
    <>
      {rect(3, 3, 11, 11, P.paleBlue, 1, P.blue)}
      {circle(23, 9, 6, P.paleYellow, P.gold)}
      {path('M4 29l5.5-11L15 29z', P.paleGreen, P.green)}
      {rect(18, 18, 11, 11, P.paleOrange, 5.5, P.orange)}
    </>
  ),
  'ribbon-thumbnail-shape-styles': (
    <>
      {rect(3, 7, 20, 13, P.blue, 3)}
      {g('M8 16v-6M8 10a3 3 0 0 1 6 0v6', P.white, 1.6)}
      {oval(19, 14, 3, 3, P.white, 1.6)}
      {line('M22 10v6', P.white, 1.6)}
      {g('M26 16a2.8 2.8 0 1 0 0-5', P.white, 1.6)}
      {rect(24, 22, 6, 6, P.orange)}
      {rect(16, 22, 6, 6, P.green)}
      {rect(8, 22, 6, 6, P.gold)}
    </>
  ),
  'ribbon-thumbnail-shape-accessibility': (
    <>
      {rect(4, 4, 24, 24, P.white, 2, P.gray)}
      {circle(16, 11, 3.2, P.deepBlue)}
      {path('M16 15c-4 0-6 2-6 5h3v6h6v-6h3c0-3-2-5-6-5z', P.deepBlue)}
    </>
  ),
  'ribbon-thumbnail-shape-rotate': (
    <>
      {g('M23.5 11a10 10 0 1 0 2 8', P.blue, 2.4)}
      {path('M19 2l7 5.5-8 3z', P.blue)}
      {rect(11, 12, 10, 8, P.paleBlue, 1, P.blue)}
    </>
  ),
  'ribbon-thumbnail-shape-group': (
    <>
      {rect(9, 9, 12, 12, P.paleBlue, 1, P.blue)}
      {rect(15, 15, 12, 12, P.paleOrange, 1, P.orange)}
      {line('M4 8V4h4M24 4h4v4M28 24v4h-4M8 28H4v-4', P.gray, 1.8)}
    </>
  ),
  'ribbon-thumbnail-shape-align': (
    <>
      {line('M6 4v24', P.gray, 1.8)}
      {rect(6, 6, 20, 5, P.paleBlue, 0, P.blue)}
      {rect(6, 14, 13, 5, P.paleYellow, 0, P.gold)}
      {rect(6, 22, 18, 5, P.paleOrange, 0, P.orange)}
    </>
  ),
  'ribbon-thumbnail-shape-format-pane': (
    <>
      {rect(3, 5, 17, 22, P.paleBlue, 1, P.blue)}
      {rect(22, 5, 7, 22, P.white, 1, P.gray)}
      {hair('M24 10h3M24 14h3M24 18h3M24 22h3', P.gray, 1.3)}
    </>
  ),
  'ribbon-button-shape-ungroup': (
    <>
      {rect(3, 6, 11, 9, P.paleBlue, 1, P.blue)}
      {rect(18, 17, 11, 9, P.paleYellow, 1, P.gold)}
      {line('M16 3v26', P.gray, 1.2)}
    </>
  ),
  'ribbon-button-shape-change': (
    <>
      {path('M14 4l9 7-3 11H8L5 11z', P.paleBlue, P.blue)}
      {line('M22 20a7 7 0 1 0 4 4v-4h-4', P.green, 2)}
    </>
  ),
  'ribbon-button-shape-alt-text': (
    <>
      {rect(4, 8, 24, 16, P.paleBlue, 2, P.blue)}
      {g(GL.A, P.deepBlue, 2)}
      <g transform="translate(11 12) scale(0.6)">{g(GL.A, P.deepBlue, 4)}</g>
      {g('M25 12v8M21 20a4 4 0 1 0 8 0', P.deepBlue, 1.8)}
    </>
  ),
  'ribbon-button-rotate-shape': (
    <>
      {line('M24 12a9.5 9.5 0 1 0 2 8', P.blue, 2.2)}
      <path d="M20 2l6 5-7 3z" fill={P.blue} stroke="none" />
    </>
  ),
  'ribbon-thumbnail-shapealign': (
    <>
      {line('M6 4v24', P.gray, 1.6)}
      {rect(6, 6, 18, 5, P.paleBlue, 0, P.blue)}
      {rect(6, 14, 12, 5, P.paleBlue, 0, P.blue)}
      {rect(6, 22, 21, 5, P.paleBlue, 0, P.blue)}
    </>
  ),
  'ribbon-thumbnail-shape-arrange': (
    <>
      {rect(5, 5, 14, 14, P.paleBlue, 1, P.blue)}
      {rect(14, 14, 14, 14, P.paleOrange, 1, P.orange)}
      {line('M23 8h6M26 5l3 3-3 3', P.green, 1.6)}
    </>
  ),
  'ribbon-thumbnail-shapesize': (
    <>
      {rect(8, 8, 14, 14, P.paleBlue, 1, P.blue)}
      {line('M8 27h16M11 24l-3 3 3 3M21 24l3 3-3 3', P.gray, 1.6)}
    </>
  ),
  'ribbon-button-formatPane': (
    <>
      {rect(3, 5, 18, 22, P.white, 1, P.gray)}
      {rect(23, 5, 7, 22, P.paleBlue, 1, P.blue)}
      {hair('M7 11h9M7 16h9M7 21h6', P.gray, 1.4)}
    </>
  ),
  'ribbon-button-shape-bring-to-front': (
    <>
      {rect(4, 14, 12, 12, P.paleGray, 1, P.gray)}
      {rect(13, 4, 14, 14, P.paleBlue, 1, P.blue)}
      {line('M25 26v6M21 30l4 4 4-4', P.green, 2)}
    </>
  ),
  /* Submenu flyout rows (TASK 55 pass 2): the trial uses orange/white overlapping squares —
     filled orange square (the selection) at the destination corner, plain outline square behind. */
  'context-sub-bring-forward': (
    <>
      {rect(15, 13, 12, 12, P.white, 1, P.midGray)}
      {rect(6, 6, 12, 12, '#f8a33d', 1.5, '#c55a11')}
    </>
  ),
  'context-sub-bring-to-front': (
    <>
      {rect(6, 6, 12, 12, P.white, 1, P.midGray)}
      {rect(15, 13, 12, 12, '#f8a33d', 1.5, '#c55a11')}
    </>
  ),
  'context-sub-send-backward': (
    <>
      {rect(6, 6, 12, 12, '#f8a33d', 1.5, '#c55a11')}
      {rect(15, 13, 12, 12, P.white, 1, P.midGray)}
    </>
  ),
  'context-sub-send-to-back': (
    <>
      {rect(15, 13, 12, 12, '#f8a33d', 1.5, '#c55a11')}
      {rect(6, 6, 12, 12, P.white, 1, P.midGray)}
    </>
  ),
  'ribbon-button-shape-send-to-back': (
    <>
      {rect(13, 13, 14, 14, P.paleGray, 1, P.gray)}
      {rect(4, 4, 14, 14, P.paleBlue, 1, P.blue)}
      {line('M25 6v8M21 10l4-4 4 4', P.orange, 2)}
    </>
  ),
  /* Shape Styles quick tiles (TASK 55, from the trial's Shape Format strip): white tile,
     2px colored frame, colored "Abc" drawn with our own stroke letters. */
  'ribbon-shape-style-1': shapeStyleTile('#262626'),
  'ribbon-shape-style-2': shapeStyleTile('#2e75b6'),
  'ribbon-shape-style-3': shapeStyleTile('#ed7d31'),
  'ribbon-shape-style-4': shapeStyleTile('#a6a6a6'),
  'ribbon-shape-style-5': shapeStyleTile('#ffc000'),
  'ribbon-shape-style-6': shapeStyleTile('#5b9bd5'),
  'ribbon-shape-style-7': shapeStyleTile('#70ad47'),
  'ribbon-button-shape-bring-forward': (
    <>
      {rect(6, 6, 12, 12, P.white, 1, P.gray)}
      {rect(14, 14, 13, 13, P.paleBlue, 1, P.blue)}
      {line('M25 4v10M21 8l4-4 4 4', P.green, 2)}
    </>
  ),
  'ribbon-button-shape-send-backward': (
    <>
      {rect(14, 14, 12, 12, P.white, 1, P.gray)}
      {rect(6, 6, 13, 13, P.paleBlue, 1, P.blue)}
      {line('M25 14V4M21 10l4 4 4-4', P.orange, 2)}
    </>
  ),
  'ribbon-button-format-pane': (
    <>
      {rect(3, 5, 18, 22, P.white, 1, P.gray)}
      {rect(23, 5, 7, 22, P.paleBlue, 1, P.blue)}
      {hair('M7 11h9M7 16h9M7 21h6', P.gray, 1.4)}
    </>
  ),
  'ribbon-button-save-as-picture': (
    <>
      {rect(4, 7, 24, 18, P.white, 1, P.gray)}
      {path('M7 21l5-6 4 4.5 3-3.5 5 5z', P.lightBlue)}
      {dot(11, 12, 2.4, P.orange)}
      {line('M16 25v6M12.5 28.5L16 32l3.5-3.5', P.blue, 2)}
    </>
  ),
  'context-insert-comment': (
    <>
      {rect(3, 3, 26, 20, P.paleYellow, 1, P.gold)}
      {path('M3 23l8 0 0 6z', P.paleYellow, P.gold)}
      {hair('M8 9h16M8 14h12', P.gray, 1.4)}
    </>
  ),
  'ribbon-button-camera-shape': (
    <>
      {rect(4, 10, 24, 16, P.white, 2, P.gray)}
      {rect(11, 6, 10, 4, P.white, 0.5, P.gray)}
      {circle(16, 18, 5.5, P.paleBlue, P.blue, 1.8)}
      {dot(24, 14, 1.6, P.red)}
    </>
  ),
  'ribbon-button-formControl': (
    <>
      {rect(5, 7, 22, 18, P.white, 1.5, P.gray)}
      {rect(10, 4, 12, 4, P.paleGray, 0.8, P.gray)}
      {g(
        'M20 19.5a3.6 3.6 0 1 1-4-3.6 3.6 3.6 0 0 1 1.4.3l3.2-3.2 1.9 1.9-3.2 3.2c.2.5.3 1 .3 1.6Z',
        P.blue,
      )}
    </>
  ),
  'ribbon-button-disable': <>{}</>,
  'ribbon-checkbox-checked': (
    <>
      {rect(3, 3, 26, 26, '#ffffff', 3, P.gray)}
      {g('M8 17l6 6 11-13', P.blue, 3)}
    </>
  ),
  'ribbon-checkbox-unchecked': <>{rect(3, 3, 26, 26, '#ffffff', 3, P.gray)}</>,
};
