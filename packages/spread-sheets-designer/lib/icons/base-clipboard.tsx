import React from 'react';
import { path, P, g, hair, line, oval, rect } from './primitives.tsx';
import {
  pasteBoard,
  pasteDocument,
  pasteFace,
  fxGlyph,
  percentGlyph,
  pasteBrush,
  digits123,
} from './clipboard-pieces.tsx';
import {
  noBorderGrid,
  columnWidthGlyph,
  transposeGlyph,
  chainGlyph,
  linkedPicture,
} from './clipboard-badges.tsx';

export const baseClipboardIcons: Record<string, React.ReactNode> = {
  /* --- Clipboard / history (Quick Access Toolbar) ----------------------- */
  /* TASK 67 item 2 — Undo/Redo (Home group + Quick Access Toolbar). DPR4 reference: a solid
     left head ~4×6.5 CSS px with the tip at the glyph's left edge, a 1.5 px shaft at CSS y5
     curling 180° (arc radius ~4.7) down the right edge and a ~1.5px butt tail ending at CSS
     x6.5/y14.5; ink #b1b1b1. Mirrored for Redo. */
  'gc-accessbar-undo': (
    <>
      {path('M1 10 9 3.6 9 16.6Z', P.lightGray)}
      {g('M8 10H21.5A9.5 9.5 0 0 1 21.5 29H13', P.lightGray, 3.4)}
    </>
  ),
  'gc-accessbar-redo': (
    <>
      {path('M31 10 23 3.6 23 16.6Z', P.lightGray)}
      {g('M24 10H10.5A9.5 9.5 0 0 0 10.5 29H19', P.lightGray, 3.4)}
    </>
  ),
  'ribbon-button-undo-list': g('M10 13l6 6 6-6', P.gray, 2.4),
  'ribbon-button-redo-list': g('M10 13l6 6 6-6', P.gray, 2.4),
  // Trial (TASK 51 crop home1280-dpr2): yellow clipboard board with a grey clip at the left,
  // a plain white sheet offset to the lower right; no text lines on the sheet.
  /* TASK 67 item 1 — the Paste gallery clipboard family, re-cut to the DPR4 measurements
     in the base block above: 24px glyphs, full-strength #ffca00 boards with the reference's
     unbordered white faces, dark badges sitting on the lower face. */
  'ribbon-button-paste': (
    <>
      {pasteBoard()}
      {pasteDocument()}
    </>
  ),
  'ribbon-button-paste-formula': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {fxGlyph()}
    </>
  ),
  'ribbon-button-paste-formula-formatting': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {percentGlyph(12.5, 10.4, 0.45)}
      {fxGlyph()}
    </>
  ),
  'ribbon-button-paste-formula-numberFormat': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {percentGlyph(12.5, 10.4, 0.45)}
      {fxGlyph()}
    </>
  ),
  'ribbon-button-paste-source-format': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {hair('M10.7 11.3h11.3', P.accentBlue, 1.8)}
      {hair('M10.7 14.7h9.3', P.accentRed, 1.8)}
      {pasteBrush(11.5, 14.5, 1.18)}
    </>
  ),
  'ribbon-button-paste-noBorders': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {noBorderGrid()}
    </>
  ),
  'ribbon-button-paste-column-width': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {columnWidthGlyph()}
    </>
  ),
  'ribbon-button-paste-transpose': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {transposeGlyph()}
    </>
  ),
  'ribbon-button-paste-values': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {digits123(8.4, 21.6, 0.8)}
    </>
  ),
  'ribbon-button-paste-value-formatting': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {percentGlyph(12.5, 10.4, 0.45)}
      {digits123(8.4, 21.6, 0.8)}
    </>
  ),
  'ribbon-button-paste-value-numberFormat': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {digits123(7.9, 7.3, 0.58, 0.75)}
      {pasteBrush(11.5, 14.5, 1.18)}
    </>
  ),
  'ribbon-button-paste-values-source-format': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {digits123(7.9, 7.3, 0.58, 0.75)}
      {pasteBrush(11.5, 14.5, 1.18)}
    </>
  ),
  'ribbon-button-formatting': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {percentGlyph(12.5, 10.4, 0.45)}
      {pasteBrush(11.5, 14.5, 1.18)}
    </>
  ),
  'ribbon-button-paste-link': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {chainGlyph()}
    </>
  ),
  'ribbon-button-paste-linked-picture': (
    <>
      {pasteBoard()}
      {pasteFace()}
      {chainGlyph(-13.3)}
      {linkedPicture()}
    </>
  ),
  // Trial (TASK 67 re-cut, DPR4): wide-open scissors — dark grey #666 blades crossing near the
  // middle (tips at CSS x4/y1 and x12/y1), each blade running to the far ring, thick blue rings
  // (~4.5 px outer) centered at CSS (3.3,13) and (11.3,13).
  /* TASK 150 re-draw: thinner crossed blades (#707070, ~1.6px), open V with the blue rings
     separated below (measured official box 14x15 px at @(4,3.5) in the 22px crop). */
  'ribbon-button-cut': (
    <>
      {line('M9.5 2.5 24.6 22.5', '#707070', 3.2)}
      {line('M22.5 2.5 7.4 22.5', '#707070', 3.2)}
      {oval(6.8, 26.6, 3.4, 3.4, P.blue, 2.6)}
      {oval(25.2, 26.6, 3.4, 3.4, P.blue, 2.6)}
    </>
  ),
  // Trial (TASK 67 re-cut): two documents with folded corners; the back sheet carries two small
  // blue dashes, the front sheet a short + a long blue text rule. Grey outlines #666 ~1.7 px.
  'ribbon-button-copy': (
    <>
      <path
        d="M2.5 26.5V2.5H11l4 4v20z"
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <path
        d="M11 2.5v4h4"
        fill={P.paleGray}
        stroke={P.gray}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {rect(7.6, 9.8, 2.8, 2.8, P.blue, 0)}
      {rect(7.6, 15.6, 2.8, 2.8, P.blue, 0)}
      <path
        d="M9.5 31V9.5H20l8 8V31z"
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <path
        d="M20 9.5v8h8"
        fill={P.paleGray}
        stroke={P.gray}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {rect(13.5, 17.5, 5, 2.2, P.blue, 0)}
      {rect(17.5, 24.5, 10, 2.2, P.blue, 0)}
    </>
  ),
  // Trial (TASK 150 redraw, DPR2 pair): 45° brush — grey rounded rod at the top-right, pale
  // ferrule, wide amber bristle fan with yellow streaks spreading into the lower-left corner.
  'ribbon-button-formatPainter': (
    <g transform="rotate(45 16 16)">
      <rect
        x={12.2}
        y={1.5}
        width={7.6}
        height={11.5}
        rx={3.4}
        fill="#bdbdbd"
        stroke="#767676"
        strokeWidth={1.4}
      />
      <rect
        x={10.6}
        y={12}
        width={10.8}
        height={4.4}
        fill="#ececec"
        stroke="#767676"
        strokeWidth={1.2}
      />
      <path d="M10.6 16.4h10.8l2.6 12.4H8z" fill="#f09010" />
      {hair('M13.4 18.8 11.7 27.2M18.6 18.8l1.7 8.4', '#f6c850', 1.7)}
    </g>
  ),
};
