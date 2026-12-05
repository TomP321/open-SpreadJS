import React from 'react';
import { T69, GEARBLUE } from './tab-pieces.tsx';
import { arrow74 } from './contextual-pieces.tsx';

export function registerShapeThumbnailRefinements(
  icons: Record<string, React.ReactNode>,
): void {
  /* ================================================================================
   * TASK 151 — contextual-tab icon QUALITY pass (measured on the live reference at
   * DPR 1/2, contact sheets under .probe/t151): glyphs redrawn where the official's
   * ink box or motif differs from ours by more than the measurement tolerance.
   * Measurements driving each redraw are noted in the item comments (official glyph
   * ink size / motif, black-box observation only — geometry is our own).
   * ================================================================================ */
  /* Selection-handle motif (official Group/Align/Arrange thumbnails, 24px commands:
     ink 21x20 / 21x21; ours rendered 13x13 / 6.5x11 at 16px — too small + too pale). */
  /* shapeCommandGroup (official: two overlapping outlined squares inside a selection
     frame, ink 21x20 inside the 24px box). */
  icons['ribbon-thumbnail-shapegroup'] = (
    <>
      <rect
        x={5}
        y={5}
        width={13}
        height={10.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.8}
      />
      <rect
        x={14}
        y={13.5}
        width={13}
        height={10.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.8}
      />
      <rect
        x={4.5}
        y={4.5}
        width={23}
        height={20}
        fill="none"
        stroke={GEARBLUE}
        strokeWidth={1.6}
        strokeDasharray="3 2.2"
      />
      {[
        [4.5, 4.5],
        [27.5, 4.5],
        [27.5, 24.5],
        [4.5, 24.5],
      ].map(([hx, hy], i) => (
        <rect
          key={i}
          x={hx - 2}
          y={hy - 2}
          width={4}
          height={4}
          fill={T69.midBlue}
          stroke={GEARBLUE}
          strokeWidth={1.2}
        />
      ))}
    </>
  );
  /* shapeCommandAlign (official: gray anchor bar left, white + blue rectangles, blue
     align arrow, ink 21x21). */
  icons['ribbon-thumbnail-shapealign'] = (
    <>
      <rect x={3.5} y={4.5} width={2.4} height={23} fill={T69.graphite} />
      <rect
        x={8}
        y={6.5}
        width={15}
        height={6}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <rect
        x={8}
        y={15}
        width={10}
        height={6}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.4}
      />
      {arrow74('M25.5 25.5H10M13.5 21.5L10 25.5 13.5 29.5', GEARBLUE, 2.2)}
    </>
  );
  /* bring/send forward thumbnails (official 24px: yellow front square + white square,
     ink 21x21). Ours drew 13x13 squares with thin gray edges. */
  icons['ribbon-thumbnail-shape-bring-forward'] = (
    <>
      <rect
        x={4.5}
        y={4.5}
        width={14}
        height={14}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.7}
      />
      <rect
        x={13.5}
        y={13.5}
        width={14}
        height={14}
        fill={T69.yellow}
        stroke={T69.gold}
        strokeWidth={1.7}
      />
    </>
  );
  icons['ribbon-thumbnail-shape-send-backward'] = (
    <>
      <rect
        x={13.5}
        y={13.5}
        width={14}
        height={14}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.7}
      />
      <rect
        x={4.5}
        y={4.5}
        width={14}
        height={14}
        fill={T69.yellow}
        stroke={T69.gold}
        strokeWidth={1.7}
      />
    </>
  );
}
