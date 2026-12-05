import React from 'react';
import { T69, GEARBLUE, l69, gear69 } from './tab-pieces.tsx';
import { table74, cylinder74, alignRow74 } from './contextual-pieces.tsx';

export function registerAdaptiveThumbnails(
  icons: Record<string, React.ReactNode>,
): void {
  /* ---- Adaptive group thumbnails (collapsed contextual ribbons) -------------------------
   * Same artwork as the family's main glyph, aliased to the trial's group names. */
  icons['ribbon-thumbnail-properties'] = (
    <>
      <rect
        x={4.5}
        y={5.5}
        width={23}
        height={7}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.3}
      />
      <rect
        x={4.5}
        y={16.5}
        width={23}
        height={9}
        fill={T69.white}
        stroke={GEARBLUE}
        strokeWidth={1.5}
      />
      {l69('M7.5 8.5H17', T69.mid, 1.4)}
      {l69('M7.5 21H13', T69.graphite, 1.6)}
    </>
  );
  icons['ribbon-thumbnail-tools'] = (
    <>
      <path
        d="M21.5 4.5a7 7 0 0 0-9.6 9.6L4.5 21.5l6 6 7.4-7.4a7 7 0 0 0 9.6-9.6l-4.6 4.6-4-4Z"
        fill={T69.silver}
        stroke={T69.ink}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <circle
        cx={23.5}
        cy={23.5}
        r={3.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.5}
      />
    </>
  );
  icons['ribbon-thumbnail-tablestyleoptions'] = (
    <>
      {[
        [5, 6],
        [5, 15],
        [5, 24],
      ].map(([x, y], index) => (
        <rect
          key={index}
          x={x}
          y={y}
          width={7}
          height={7}
          fill={T69.white}
          stroke={T69.ink}
          strokeWidth={1.4}
        />
      ))}
      {l69('M6.5 9.5l1.6 1.8 2.4-3M6.5 18.5l1.6 1.8 2.4-3', T69.blue, 1.5)}
      {[13, 13, 13].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={[6, 15, 24][index]}
          width={14}
          height={7}
          fill={['#dce6f6', '#f2f2f2', '#dce6f6'][index]}
          stroke="#c5c5c5"
          strokeWidth={1}
        />
      ))}
    </>
  );
  icons['ribbon-thumbnail-tablestyles'] = table74(GEARBLUE);
  icons['ribbon-thumbnail-table-binding'] = (
    <>
      {cylinder74(8.5, 5)}
      {l69('M22 8H28M25.5 4.5L28 8 25.5 11.5', T69.orange, 1.8)}
      <rect
        x={20.5}
        y={16.5}
        width={8}
        height={11}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      <rect x={20.5} y={16.5} width={8} height={3.4} fill={T69.soft} />
    </>
  );
  icons['ribbon-thumbnail-chartlayouts'] = icons['ribbon-button-quick-layout'];
  icons['ribbon-thumbnail-chartstyles'] = icons['ribbon-button-chart-styles'];
  icons['ribbon-thumbnail-chartdata'] = icons['ribbon-button-selectData'];
  icons['ribbon-thumbnail-charttype'] =
    icons['ribbon-button-change-chart-type'];
  icons['ribbon-thumbnail-chartlocation'] = icons['ribbon-button-move-chart'];
  icons['ribbon-thumbnail-chart-alt-text'] =
    icons['ribbon-button-chart-alt-text'];
  icons['ribbon-thumbnail-formatPane'] = icons['ribbon-button-formatPane'];
  icons['ribbon-thumbnail-argument'] = (
    <>
      {l69('M16 4V28', T69.ink, 2)}
      <path
        d="M8 8h9c3.5 0 3.5 8 0 8h9"
        fill="none"
        stroke={GEARBLUE}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {gear69(6.5, 25, 5, T69.orange, undefined, 0, 8)}
    </>
  );
  icons['ribbon-thumbnai-sparkline-type'] =
    icons['ribbon-button-sparkline-line-type'];
  const markerColours = [T69.red, T69.blue, T69.green, T69.yellow];
  icons['ribbon-thumbnail-sparkline-show'] = (
    <>
      {l69('M4 22l6-8 5 5 6-11 7 6', T69.mid, 2)}
      {[
        [10, 6],
        [21, 8],
        [15, 19],
        [4, 22],
      ].map(([cx, cy], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={index < 2 ? 2.4 : 1.9}
          fill={markerColours[index]}
        />
      ))}
    </>
  );
  icons['ribbon-thumbnail-sparkline-style'] = (
    <>
      {l69('M4 25l6-8 5 5 6-11 7 6', T69.blue, 2.4)}
      <rect x={4.5} y={4.5} width={10} height={7} fill={T69.orange} />
      <circle cx={22.5} cy={8} r={4} fill={T69.yellow} />
    </>
  );
  icons['ribbon-thumbnail-sparkline-groups'] =
    icons['ribbon-button-sparkline-group'];
  icons['ribbon-thumbnail-shapeinsertshape'] = icons['ribbon-button-shapes'];
  icons['ribbon-thumbnail-shapeStyles'] = (
    <>
      {
        <rect
          x={4.5}
          y={6.5}
          width={12}
          height={12}
          fill={T69.midBlue}
          stroke={GEARBLUE}
          strokeWidth={1.4}
        />
      }
      <circle
        cx={22}
        cy={12.5}
        r={6}
        fill={T69.yellow}
        stroke={T69.gold}
        strokeWidth={1.4}
      />
      {l69('M6 24H26M6 28H20', T69.soft, 2)}
    </>
  );
  icons['ribbon-thumbnail-shaperotate'] =
    icons['ribbon-button-rotate-right-90'];
  icons['ribbon-thumbnail-shapegroup'] = (
    <>
      <rect
        x={4.5}
        y={4.5}
        width={11}
        height={11}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <rect
        x={16.5}
        y={16.5}
        width={11}
        height={11}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      {l69('M4.5 26.5H27.5M26.5 26.5V4.5M4.5 4.5V11M11 4.5H27.5', T69.blue, 2)}
    </>
  );
  icons['ribbon-thumbnail-shapealign'] = alignRow74('left');
  /* 'ribbon-thumbnail-shape-arrange' already has artwork from TASK 69. */
  icons['ribbon-thumbnail-shapesize'] = (
    <>
      <rect
        x={8.5}
        y={8.5}
        width={15}
        height={15}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      {l69(
        'M2.5 8.5V2.5H8.5M23.5 2.5H29.5V8.5M29.5 23.5V29.5H23.5M8.5 29.5H2.5V23.5',
        GEARBLUE,
        2,
      )}
    </>
  );
  icons['ribbon-thumbnail-selection-panel'] = (
    <>
      <rect
        x={4.5}
        y={5.5}
        width={23}
        height={21}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <rect
        x={17}
        y={5.5}
        width={10.5}
        height={21}
        fill={T69.faint}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      {l69('M19 10.5H25.5M19 15H25.5M19 19.5H25.5', T69.mid, 1.4)}
      <rect
        x={7.5}
        y={9}
        width={6}
        height={5}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.2}
      />
    </>
  );
}
