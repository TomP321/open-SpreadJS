import React from 'react';
import { T69, l69 } from './tab-pieces.tsx';
import { brush45 } from './composites.tsx';

export function registerPivotLayout(
  icons: Record<string, React.ReactNode>,
): void {
  const designCard69 = (lines: React.ReactNode): React.ReactElement => (
    <>
      <rect
        x={7}
        y={3.5}
        width={20}
        height={25.5}
        rx={0.6}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      {lines}
    </>
  );
  /* Measured official layout: pairs of thin 1.6u text segments (label left, value right) in the
     upper part of a tall card; per-icon left segments may be indented (outline forms). */
  type Row69 = [
    string | null,
    number,
    number,
    string | null,
    number,
    number,
    number,
  ];
  const rowsCard69 = (rows: Row69[]): React.ReactNode =>
    rows.flatMap(([l, lx1, lx2, r, rx1, rx2, y], i) => [
      l ? (
        <path
          key={`l${i}`}
          d={`M${lx1} ${y}H${lx2}`}
          stroke={l}
          strokeWidth={1.6}
          fill="none"
        />
      ) : null,
      r ? (
        <path
          key={`r${i}`}
          d={`M${rx1} ${y}H${rx2}`}
          stroke={r}
          strokeWidth={1.6}
          fill="none"
        />
      ) : null,
    ]);
  const M = T69.mid;
  const BL = T69.blue;
  icons['ribbon-button-pivot-table-subtotal'] = designCard69(
    rowsCard69([
      [M, 10, 18, M, 19.5, 23.5, 7],
      [M, 12, 18, M, 19.5, 23.5, 11],
      [BL, 10, 18, BL, 19.5, 23.5, 15],
    ]),
  );
  icons['ribbon-button-pivot-table-grand-total'] = designCard69(
    rowsCard69([
      [M, 12, 18, BL, 19.5, 23.5, 7],
      [M, 12, 18, BL, 19.5, 23.5, 11],
      [M, 10, 18, BL, 19.5, 23.5, 15],
      [M, 12, 18, BL, 19.5, 23.5, 19],
    ]),
  );
  icons['ribbon-button-pivot-table-report-layout'] = designCard69(
    rowsCard69([
      [BL, 10, 16, null, 0, 0, 7],
      [M, 12, 18, BL, 19.5, 23.5, 11],
      [M, 12, 18, BL, 19.5, 23.5, 15],
    ]),
  );
  icons['ribbon-button-pivot-table-blank-rows'] = designCard69(
    rowsCard69([
      [BL, 10, 16, BL, 18, 22, 7],
      [M, 12, 16, M, 18, 22, 11],
      [M, 12, 16, M, 18, 22, 15],
      [BL, 10, 16, BL, 18, 22, 19],
      [M, 12, 16, M, 18, 22, 23],
    ]),
  );
  icons['ribbon-button-new-pivot-table-style'] = (
    <>
      <rect
        x={2}
        y={2}
        width={22}
        height={22}
        fill={T69.white}
        stroke={T69.blue}
        strokeWidth={1.8}
      />
      <rect x={2} y={2} width={7.3} height={7.3} fill={T69.midBlue} />
      <rect x={2} y={9.3} width={7.3} height={7.3} fill={T69.paleBlue} />
      <rect x={2} y={16.6} width={7.3} height={7.4} fill={T69.faintBlue} />
      {l69('M9.3 2V24M16.7 2V24M2 9.3H24M2 16.7H24', T69.blue, 1.3)}
      {l69('M30 6L19 17', '#9a9a9a', 3)}
      <g transform="rotate(45 17 17)">
        <rect
          x={13.5}
          y={15.5}
          width={7}
          height={3.5}
          fill={T69.silver}
          stroke={T69.mid}
          strokeWidth={0.84}
        />
        <path d="M13.5 19l-4.5 6.5 3.2 2.2 4.5-6.5Z" fill={T69.blue} />
      </g>
    </>
  );
  /* 'PivotTable Styles'/'Format as Table' (measured r4): 4x4 pale grid (#808080 outer, #b0b0b0
     inner rules) with a solid #81befc 2x2 block at cols 2-3 rows 2-3 (#367fc9 rules) plus one pale
     cell at (r2,c4); a grey paintbrush from the top-right corner to the lower-left (#367fc9
     bristles, silver ferrule). */
  icons['ribbon-button-formattable'] = (
    <>
      <rect
        x={1.5}
        y={1.5}
        width={29}
        height={29}
        fill={T69.white}
        stroke="#808080"
        strokeWidth={1.3}
      />
      {l69(
        'M8.75 1.5V30.5M16 1.5V30.5M23.25 1.5V30.5M1.5 8.75H30.5M1.5 16H30.5M1.5 23.25H30.5',
        '#b0b0b0',
        1.1,
      )}
      <rect x={8.75} y={8.75} width={14.5} height={14.5} fill={T69.midBlue} />
      <rect x={23.25} y={8.75} width={7.25} height={7.25} fill={T69.paleBlue} />
      {l69(
        'M8.75 8.75V23.25M16 8.75V23.25M23.25 8.75V23.25M8.75 8.75H23.25M8.75 16H23.25',
        T69.blue,
        1.2,
      )}
      {brush45(16, 16, 1.3)}
    </>
  );
  icons['ribbon-thumbnail-pivot-table-active-field'] = (
    <>
      <rect
        x={5}
        y={7}
        width={22}
        height={18}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      {l69('M5 14H27M13 7V25M20 7V25M5 19.5H27', '#c8c8c8', 1.5)}
    </>
  );
}
