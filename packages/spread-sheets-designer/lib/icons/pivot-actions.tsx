import React from 'react';
import { T69, l69 } from './tab-pieces.tsx';
import { table69 } from './insert-charts.tsx';
import { pivotDoc69 } from './pivot-analyze.tsx';
import { fx69 } from './functions.tsx';

export function registerPivotActions(
  icons: Record<string, React.ReactNode>,
): void {
  icons['ribbon-button-pivot-table-changeDataSource'] = (
    <>
      <path
        d="M5 27V3H16L22 9V27Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {l69('M16 3V9H22', T69.ink, 1.4)}
      {table69(15, 15, 14, 14)}
      {l69('M20 22H29', T69.blue, 2.2)}
      <path
        d="M25.5 18L29.5 22 25.5 26"
        fill="none"
        stroke={T69.blue}
        strokeWidth={1.7}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-pivot-table-clear'] = (
    <>
      {pivotDoc69()}
      <g transform="rotate(-45 21.5 22)">
        <rect
          x={14}
          y={18.3}
          width={15}
          height={7.6}
          rx={1.8}
          fill="#e5968c"
          stroke="#d87f74"
          strokeWidth={1.2}
        />
        <rect x={22.6} y={19.1} width={5.6} height={6} fill="#efb8ae" />
      </g>
    </>
  );
  icons['ribbon-button-pivot-table-clear-all'] = (
    <>
      <rect
        x={4}
        y={4}
        width={18}
        height={18}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      {l69('M7 10H19M7 14H19', '#c8c8c8', 1.4)}
      {l69('M21 13L31 23M31 13L21 23', T69.red, 2.4)}
    </>
  );
  icons['ribbon-button-pivot-table-move'] = (
    <>
      {pivotDoc69()}
      {l69('M10.5 24.5H24', T69.blue, 1.8)}
      <path
        d="M21.5 19.5L27.5 24.5 21.5 29.5"
        fill="none"
        stroke={T69.blue}
        strokeWidth={1.8}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-pivot-table-fields-items-sets'] = (
    <>
      {pivotDoc69()}
      {fx69(12, 12, 0.72, 2.9, '#262626')}
    </>
  );
  icons['ribbon-button-pivot-table-field-list'] = (
    <>
      <rect
        x={6.5}
        y={2.5}
        width={18.5}
        height={26.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.3}
      />
      {[5, 9.3, 13.6].map((y) => (
        <g key={y}>
          <rect x={8} y={y} width={2.4} height={2.4} fill="#595959" />
          <rect x={11.5} y={y} width={9.5} height={2.4} fill="#8f8f8f" />
        </g>
      ))}
      {l69('M7 19H24.5', T69.mid, 1.3)}
      {l69('M14.5 19V28.5M7 24H24.5', T69.ink, 1.2)}
    </>
  );
  icons['ribbon-button-pivot-table-drill-button'] = (
    <>
      <rect
        x={2.5}
        y={2.5}
        width={14.5}
        height={13}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.25}
      />
      {l69('M7 9.5H15.5M11 4.5V14', T69.blue, 1.9)}
      <rect
        x={13.5}
        y={13.5}
        width={15.5}
        height={15.5}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.25}
      />
      {l69('M16.5 21H25.5', T69.blue, 1.9)}
    </>
  );
  icons['ribbon-button-pivot-table-field-headers'] = (
    <>
      <rect
        x={3}
        y={4}
        width={25}
        height={25}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.25}
      />
      <rect
        x={3}
        y={4}
        width={25}
        height={7.5}
        fill={T69.midBlue}
        stroke={T69.blue}
        strokeWidth={1.7}
      />
      {l69('M3 20.5H28', T69.mid, 1.15)}
      <path d="M19 6H25L22 10.2Z" fill="#595959" />
    </>
  );
}
