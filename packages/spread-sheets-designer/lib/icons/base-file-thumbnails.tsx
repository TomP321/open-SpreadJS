import React from 'react';
import {
  rect,
  P,
  path,
  line,
  hair,
  circle,
  g,
  oval,
  dot,
} from './primitives.tsx';
import { doc } from './composites.tsx';

export const baseFileThumbnailsIcons: Record<string, React.ReactNode> = {
  'file-menu-new': (
    <>
      {rect(7, 3, 18, 26, P.white, 1, P.green)}
      {path('M12 3h8l5 5v6', P.paleGreen, P.green)}
      {line('M21 16v12M15 22h12', P.green, 2.5)}
    </>
  ),
  'file-menu-open': (
    <>
      {path('M4 8h10l3 4h11v14H4z', P.paleYellow, P.gold)}
      {path('M4 12h24l-4 14H8z', P.paleOrange, P.orange)}
    </>
  ),
  'file-menu-save': (
    <>
      {rect(4, 4, 24, 24, P.blue, 1)}
      {rect(9, 5, 14, 9, P.white, 1)}
      {rect(8, 17, 16, 10, P.paleBlue, 1)}
      {rect(15, 6, 3, 5, P.blue)}
    </>
  ),
  'file-menu-import': (
    <>
      {doc()}
      {line('M16 13v12M11 20l5 5 5-5', P.blue, 2.4)}
    </>
  ),
  'file-menu-export': (
    <>
      {doc()}
      {line('M16 25V13M11 18l5-5 5 5', P.green, 2.4)}
    </>
  ),
  'file-menu-print': (
    <>
      {rect(8, 4, 16, 7, P.white, 1, P.gray)}
      {rect(4, 10, 24, 12, P.blue, 1)}
      {rect(9, 18, 14, 10, P.white, 1, P.gray)}
      {hair('M9 23h14M9 26h9', P.gray, 1.2)}
    </>
  ),
  'file-menu-sjs': (
    <>
      {path('M7 3h12l7 7v19H7z', P.white, P.gray)}
      {path('M19 3v7h7', P.paleGray, P.gray)}
      {hair('M11 14h11M11 17.5h11M11 21h11M11 24.5h8', P.blue, 1.5)}
    </>
  ),
  'file-menu-print-sheets': (
    <>
      {rect(4, 6, 24, 20, P.white, 1, P.gray)}
      {rect(4, 6, 24, 5, P.paleGray, 1, P.gray)}
      {hair('M4 16h24M4 21h24M12 6v20M20 6v20', P.gray, 1)}
    </>
  ),
  'file-menu-print-orientation': (
    <>
      {path('M9 3h10l6 6v20H9z', P.white, P.dark)}
      {path('M19 3v6h6', P.paleGray, P.dark)}
    </>
  ),
  'file-menu-print-paper': <>{rect(10, 6, 12, 20, P.white, 1, P.dark)}</>,
  'file-menu-print-margins': (
    <>
      {rect(7, 3, 18, 26, P.white, 1, P.gray)}
      {rect(11, 8, 10, 16, P.paleBlue, 1, P.blue)}
    </>
  ),
  'file-menu-print-scaling': (
    <>
      {path('M9 3h9l5 5v13H9z', P.white, P.gray)}
      {path('M18 3v5h5', P.paleGray, P.gray)}
      {hair('M5 29h22M5 25v4M27 25v4', P.blue, 1.4)}
    </>
  ),
  'file-menu-info': (
    <>
      {circle(16, 16, 12, P.paleBlue, P.blue, 1.6)}
      {line('M16 14v10M16 9v2', P.blue, 3)}
    </>
  ),
  'file-menu-back': <>{line('M28 16H6M14 7l-8 9 8 9', '#1a1a1a', 2.4)}</>,
  'ribbon-thumbnail-undo': (
    <>
      {g('M21 9.5H14a7 7 0 0 0 0 14h11.5', P.gray, 2.8)}
      {path('M17.5 4.5 11.5 9.5l6 5.2', P.gray)}
    </>
  ),
  'ribbon-thumbnail-redo': (
    <>
      {g('M11 9.5h7a7 7 0 0 1 0 14H6.5', P.gray, 2.8)}
      {path('M14.5 4.5l6 5-6 5.2', P.gray)}
    </>
  ),
  'ribbon-thumbnail-clipboard': (
    <>
      {rect(7, 5, 18, 24, P.yellow, 2, P.gold)}
      {rect(11, 2, 10, 5, P.paleGray, 1, P.gray)}
      {rect(10, 9, 12, 16, P.white, 0.5, P.lightGray)}
    </>
  ),
  'ribbon-thumbnail-fonts': (
    <path
      d="M9 6h9c5 0 8 2 8 6 0 2-1 4-4 5 3 1 5 2 5 5 0 4-4 6-9 6H9zm4 4v5h5c2 0 3-1 3-2.5S20 10 18 10zm0 9v5h5c3 0 4-1 4-2.5S21 19 18 19z"
      fill={P.blue}
      fillRule="evenodd"
    />
  ),
  'ribbon-thumbnail-alignment': (
    <>{hair('M7 7h18M11 13h14M7 19h18M11 25h14', P.blue, 2)}</>
  ),
  'ribbon-thumbnail-numbers': (
    <>
      {line('M8 25 24 7', P.blue, 2)}
      {oval(9, 9, 4, 4.6, P.blue, 1.8)}
      {oval(23, 23, 4, 4.6, P.blue, 1.8)}
    </>
  ),
  // Trial: blue 3x3 grid (one cell filled) crossed by a grey paint pen from lower-left to upper-right.
  /* Collapsed "Styles" group (TASK 104 re-shoot): gray-framed grid whose lower-right 2x2 block
     is filled steel blue, under a heavy silver paintbrush (blue bristles) to the lower-left. */
  'ribbon-thumbnail-styles': (
    <>
      {rect(5, 5, 22, 22, P.white, 1, '#7f7f7f')}
      {rect(12.3, 12.3, 14.7, 14.7, '#5b9bd5')}
      {hair('M5 12.3h22M5 19.6h22M12.3 5v22M19.6 5v22', '#a6a6a6', 1.2)}
      <g transform="rotate(-45 16 16)">
        {path('M11.5 13.6H9L6.2 12.2c-.8 2.6-.8 4.9 0 7.6L9 18.4h2.5z', P.blue)}
        {rect(11, 13, 17.5, 6, '#d2d2d2', 2, '#8f8f8f')}
        {hair('M14 14.6h11', P.white, 1.4)}
      </g>
    </>
  ),
  /* Collapsed "Cells" group (TASK 104): grey grid sheet with one blue cell and a small corner
     tab, topped by a double-headed orange measurement arrow with I-beam ends. */
  'ribbon-thumbnail-cells': (
    <>
      {rect(4, 8, 24, 20, P.white, 0.5, '#595959')}
      {rect(10, 14.7, 6, 6.6, '#5b9bd5')}
      {hair('M4 14.7h24M4 21.3h24M10 8v20M16 8v20M22 8v20', '#a6a6a6', 1.1)}
      {path('M6 28h7l-1.2 3.4H4.8z', P.white, '#595959', 1.2)}
      {line('M8.5 4.5h15', '#f0813c', 1.6, 'butt')}
      {path('M8.5 4.5L11 2.6v3.8z', '#f0813c')}
      {path('M23.5 4.5L21 2.6v3.8z', '#f0813c')}
      {line('M6.5 2v5M25.5 2v5', '#f0813c', 1.5, 'butt')}
    </>
  ),
  'ribbon-thumbnail-table': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.blue)}
      {rect(4, 5, 24, 6, P.blue)}
      {hair('M4 17h24M12 11v16M21 11v16', P.blue, 1.4)}
    </>
  ),
  'ribbon-thumbnail-chart': (
    <>
      {rect(3, 4, 26, 24, P.white, 1, P.gray)}
      {rect(7, 18, 4, 7, P.blue)}
      {rect(13, 13, 4, 12, P.yellow)}
      {rect(19, 8, 4, 17, P.red)}
      {hair('M4 26h24', P.gray, 1.5)}
    </>
  ),
  'ribbon-button-picture-big': (
    <>
      {rect(4, 6, 24, 20, P.white, 1, P.gray)}
      {path('M6 23l6-9 5 5.5 4-4.5 7 8z', P.lightBlue)}
      {dot(21, 11, 3, P.orange)}
    </>
  ),
  'ribbon-button-picture': (
    <>
      {rect(4, 6, 24, 20, P.white, 1, P.gray)}
      {path('M6 23l6-9 5 5.5 4-4.5 7 8z', P.lightBlue)}
      {dot(21, 11, 3, P.orange)}
    </>
  ),
  'ribbon-button-picture-in-cell': (
    <>
      {rect(4, 6, 24, 20, P.white, 1, P.blue)}
      {rect(9, 11, 14, 10, P.paleBlue)}
      {dot(12, 14, 2, P.orange)}
    </>
  ),
  'ribbon-insert-sparkline-gallery': (
    <>
      {rect(3, 5, 26, 22, P.white, 1, P.gray)}
      {line('M6 22l5-9 5 6 4-10 6 6', P.blue, 2)}
      {dot(11, 13, 2, P.orange)}
      {dot(20, 9, 2, P.green)}
    </>
  ),
  'ribbon-button-table': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.blue)}
      {rect(4, 5, 24, 6, P.blue)}
      {hair('M4 17h24M12 11v16M21 11v16', P.blue, 1.4)}
    </>
  ),
};
