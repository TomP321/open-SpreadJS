import React from 'react';
import {
  rotateArrow74,
  alignRow74,
  distribute74,
  arrow74,
} from './contextual-pieces.tsx';
import { l69, T69, GEARBLUE } from './tab-pieces.tsx';

export function registerShapeArrange(
  icons: Record<string, React.ReactNode>,
): void {
  /* ---- Shape Format row glyphs (Rotate/Align/Arrange flyouts) --------------------------- */
  icons['ribbon-button-rotate-right-90'] = rotateArrow74(false);
  icons['ribbon-button-rotate-left-90'] = rotateArrow74(true);
  icons['ribbon-button-shape-align-left'] = alignRow74('left');
  icons['ribbon-button-shape-align-center'] = alignRow74('center');
  icons['ribbon-button-shape-align-right'] = alignRow74('right');
  icons['ribbon-button-shape-align-top'] = alignRow74('top');
  icons['ribbon-button-shape-align-middle'] = alignRow74('middle');
  icons['ribbon-button-shape-align-bottom'] = alignRow74('bottom');
  icons['ribbon-button-shape-distribute-horizontal'] = distribute74(true);
  icons['ribbon-button-shape-distribute-vertical'] = distribute74(false);
  icons['ribbon-button-shape-snap-grid'] = (
    <>
      {l69('M6 11H26M6 16H26M6 21H26M11 6V26M16 6V26M21 6V26', '#c9c9c9', 1.2)}
      <rect
        x={12.5}
        y={12.5}
        width={9}
        height={9}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.4}
      />
      <circle cx={12.5} cy={12.5} r={1.8} fill={T69.red} />
    </>
  );
  icons['ribbon-button-shape-snap-shape'] = (
    <>
      <rect
        x={5}
        y={9.5}
        width={9}
        height={13}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <rect
        x={14}
        y={9.5}
        width={9}
        height={13}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.4}
      />
      {arrow74('M26 16h4M27.5 13.5L30 16 27.5 18.5', T69.graphite, 1.6)}
      <rect x={23.5} y={9.5} width={2.2} height={13} fill={T69.red} />
    </>
  );
  icons['ribbon-thumbnail-shape-bring-forward'] = (
    <>
      <rect
        x={6.5}
        y={6.5}
        width={13}
        height={13}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.4}
      />
      <rect
        x={13}
        y={13}
        width={13}
        height={13}
        fill={T69.yellow}
        stroke={T69.gold}
        strokeWidth={1.4}
      />
    </>
  );
  icons['ribbon-thumbnail-shape-send-backward'] = (
    <>
      <rect
        x={13}
        y={13}
        width={13}
        height={13}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.4}
      />
      <rect
        x={6.5}
        y={6.5}
        width={13}
        height={13}
        fill={T69.yellow}
        stroke={T69.gold}
        strokeWidth={1.4}
      />
    </>
  );
}
