import React from 'react';
import { P, path, line, hair, rect } from './primitives.tsx';
import { pasteDocument, pasteBrush } from './clipboard-pieces.tsx';
import {
  glyph153,
  G153_FX,
  G153_123,
  G153_PCT,
  G153_123S,
} from './paste-letter-refinements.tsx';

/* Rich text row (official menu crop 20: `gc-spread-richText` sprite, ours had no icon at all).
 * Our own motif: a grey text-box outline holding a Carlito "A" (glyph generator) and two typed
 * lines — same grey family as Link/Insert Comment. */
export const G153_A =
  'M23.9 25L21.76 25Q21.39 25 21.17 24.82Q20.95 24.63 20.83 24.36L19.12 19.55L10.88 19.55L9.19 24.35Q9.09 24.6 8.84 24.8Q8.59 25 8.24 25L6.1 25L13.6 5L16.42 5ZM11.58 17.57L18.42 17.57L15.59 9.52Q15.44 9.16 15.29 8.67Q15.14 8.18 15 7.62Q14.85 8.2 14.7 8.68Q14.54 9.17 14.41 9.54Z';

export function registerContextMenuRefinements(
  icons: Record<string, React.ReactNode>,
): void {
  /* TASK 153 — cell/row/col/corner context-menu "Paste Options" tiles. The trial paints the same
   * family as the ribbon gallery (bracket board: two yellow side bars + grey clip + short yellow
   * footer; measured DPR3 crop 78x78 device px → CSS: left bar 3..8, right bar 24..29, clip 12..22
   * at y 2..4 with a hole, footer 3..14 at y 13..15) with the SAME font-outline badges as the
   * ribbon keys re-cut above (Carlito "123", Liberation Serif "%", Liberation Serif italic "fx").
   * The old context variants painted a solid yellow board with a dark grey outline and hand-stroked
   * fx/123, which read as a different family from the official menu. */
  const menuBoard = (): React.ReactElement => (
    <>
      <path
        d="M4 1.6h5v3.2h-5z"
        fill={P.white}
        stroke="#595959"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path
        d="M9 2.9h14M23 1.6h5v3.2h-5z"
        fill={P.yellow}
        stroke={P.yellow}
        strokeWidth={0.4}
      />
      <rect x={3} y={2.9} width={5.1} height={18.6} fill={P.yellow} />
      <rect x={23.9} y={2.9} width={5.1} height={15.6} fill={P.yellow} />
      <rect x={3} y={17.4} width={12} height={4.1} fill={P.yellow} />
    </>
  );
  icons['context-paste-all'] = (
    <>
      {menuBoard()}
      {pasteDocument()}
    </>
  );
  icons['context-paste-formula'] = (
    <>
      {menuBoard()}
      {glyph153(G153_FX)}
    </>
  );
  icons['context-paste-values'] = (
    <>
      {menuBoard()}
      {glyph153(G153_123)}
    </>
  );
  icons['context-paste-formatting'] = (
    <>
      {menuBoard()}
      {glyph153(G153_PCT)}
      {pasteBrush(11.5, 14.5, 1.18)}
    </>
  );
  icons['context-paste-values-formatting'] = (
    <>
      {menuBoard()}
      {glyph153(G153_PCT)}
      {glyph153(G153_123S)}
    </>
  );
  icons['context-paste-formula-formatting'] = (
    <>
      {menuBoard()}
      {glyph153(G153_PCT)}
      {glyph153(G153_FX)}
    </>
  );
  /* "Paste Options:" header row of the cell/row/col/corner menus (official: 16px clipboard+document
   * glyph at the row head, then the six 24px tiles in a single row). */
  /* Official header glyph (DPR3 crop): the same bracket clipboard as the six tiles, with a white
   * document (grey outline, folded corner) standing at its lower right. */
  icons['context-paste-options'] = (
    <>
      {menuBoard()}
      {path('M14.5 13h8l4.5 4.5v10.5h-12.5z', P.white, P.dark, 1.8)}
      {path('M22.5 13v4.5h4.5', P.white, P.dark, 1.5)}
    </>
  );
  /* Comment rows of the cell menu (official DPR3 crops): New Threaded Comment = grey outlined
   * bubble with a small GREEN plus crossing its top-left corner; Insert Comment = grey outlined
   * page with a folded bottom-right corner and a small BLUE plus at the top-left. Ours painted a
   * solid pale-yellow bubble and a fat plus instead. */
  icons['context-new-threaded-comment'] = (
    <>
      <path
        d="M6 8.5h20.5v13.5h-9.5l-5.5 5.5v-5.5H6z"
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {line('M9.5 3v9M5 7.5h9', '#3fa65f', 2.4, 'butt')}
    </>
  );
  icons['context-insert-comment'] = (
    <>
      <path
        d="M8 5.5h11.5L24 10v17.5H8z"
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {path('M19.5 5.5L24 10h-4.5z', P.paleGray, P.gray, 1.6)}
      {line('M6 1.5v9M1.5 6h9', P.blue, 2.6, 'butt')}
    </>
  );
  /* Format Cells row (official crop 17): grey-bordered square containing a 2x2 arrangement —
   * two small blue squares in the left column, two blue bars in the right column. */
  icons['context-format-cells'] = (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={26}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.4}
      />
      <rect x={7.5} y={8} width={6.5} height={6.5} fill={P.blue} />
      <rect x={7.5} y={17.5} width={6.5} height={6.5} fill={P.blue} />
      <rect x={16.5} y={8.5} width={9.5} height={5} fill={P.blue} />
      <rect x={16.5} y={18} width={9.5} height={5} fill={P.blue} />
    </>
  );
  /* Transform Cells row (official menu crop 18): a BLUE circular loop of two curved arrows
   * (top arrow pointing right, bottom arrow pointing left). Our ribbon Transform button keeps
   * its own square/arrows motif; the menu row follows the trial. */
  icons['context-transform-cells'] = (
    <>
      <path
        d="M25.5 12.5a10 10 0 0 0-18.6-1.2"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <path d="M5.2 6.6l1 5.2 5.2-1z" fill={P.blue} />
      <path
        d="M6.5 19.5a10 10 0 0 0 18.6 1.2"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <path d="M26.8 25.4l-1-5.2-5.2 1z" fill={P.blue} />
    </>
  );
  /* Link row (official crop 19): two interlocking ROUNDED outlines at 45°, dark grey (the ribbon
   * Hyperlink button paints the same motif in blue — the menu variant is grey). */
  icons['context-link'] = (
    <>
      <g
        fill="none"
        stroke="#595959"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M13.6 18.6l-5.2 5.2a4.9 4.9 0 0 1-6.9-6.9l5.2-5.2a4.9 4.9 0 0 1 6.9 6.9z"
          transform="translate(2 2)"
        />
        <path
          d="M18.4 13.4l5.2-5.2a4.9 4.9 0 0 1 6.9 6.9l-5.2 5.2a4.9 4.9 0 0 1-6.9-6.9z"
          transform="translate(-2 -2)"
        />
      </g>
    </>
  );
  icons['context-rich-text'] = (
    <>
      <rect
        x={2.5}
        y={2.5}
        width={27}
        height={27}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.2}
      />
      <path d={G153_A} fill={P.blue} />
      {hair('M8 22.5h16M8 26h11', '#8a8a8a', 2)}
    </>
  );
  /* Rename sheet row: the sheet-grid motif of Delete/Protect with a blue pencil at the lower right. */
  icons['context-rename-sheet'] = (
    <>
      {rect(4, 5, 19, 15, P.white, 1, P.blue)}
      {hair('M4 10h19M4 15h19M10 5v15M16 5v15', P.blue, 1.2)}
      {path('M27.5 14.5l3 3-9 9-4.2 1.2 1.2-4.2z', P.blue)}
    </>
  );
  /* More Colors row: an artist's palette (beige board, thumb hole, four colour dabs) in our own geometry. */
  icons['context-more-colors'] = (
    <>
      <path
        d="M16 3C8 3 3 9 3 16c0 8 6 13 13 13 3 0 4-2 3.2-4-.9-2.200.4-4 3-4h3.300c3 0 4.500-2 4.500-5C30 8 24 3 16 3Z"
        fill="#f3d9a4"
        stroke="#b08a4a"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <circle cx={10} cy={15} r={2.4} fill={P.red} />
      <circle cx={14.5} cy={9.5} r={2.4} fill={P.yellow} />
      <circle cx={21.5} cy={9.5} r={2.4} fill={P.green} />
      <circle cx={10.5} cy={22} r={2.4} fill={P.blue} />
    </>
  );
  /* No Color row: an empty light-grey framed square. */
  icons['context-no-color'] = (
    <rect
      x={1.1}
      y={1.1}
      width={29.8}
      height={29.8}
      fill="#ffffff"
      stroke="#c3c3c3"
      strokeWidth={2.3}
    />
  );
}
