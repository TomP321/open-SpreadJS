import React from 'react';
import {
  cellFrame,
  rowLine,
  calendar153,
  clearCellType153,
} from './cell-type-frames.tsx';
import { P, g, rect } from './primitives.tsx';

export function registerCellDropdowns(
  icons: Record<string, React.ReactNode>,
): void {
  icons['menu-celldropdown-calculator'] = (
    <>
      {cellFrame()}
      {rowLine('M16 4v24M4 16h24', '#595959', 2.2)}
      {rowLine('M7.5 10h6', P.blue, 2.4)}
      {rowLine('M22.5 8.5v6M19.5 11.5h6', P.blue, 2.4)}
      {rowLine('M8 19l5 5M13 19l-5 5', P.blue, 2.4)}
      {rowLine('M19.5 20h6M19.5 24h6', P.blue, 2.4)}
    </>
  );
  icons['menu-celldropdown-colorpicker'] = (
    <>
      <path
        d="M16 3l11 11-11 11-11-11z"
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {rowLine('M16 7.5v9', '#595959', 2.2)}
      <path
        d="M22.5 20.5c3.5 3.5 6 5.5 6 7.8a3.2 3.2 0 0 1-6.4 0c0-2.3 2.5-4.3 0.4-7.8z"
        fill={P.blue}
      />
    </>
  );
  icons['menu-celldropdown-datetimepicker'] = calendar153(
    <>
      {[0, 1, 2].map((c) =>
        [0, 1].map((r) => (
          <rect
            key={`${c}${r}`}
            x={6.5 + c * 7}
            y={16 + r * 6}
            width={5}
            height={4.4}
            fill={P.blue}
          />
        )),
      )}
    </>,
  );
  icons['menu-celldropdown-list'] = (
    <>
      <rect
        x={4}
        y={4}
        width={24}
        height={24}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.4}
        rx={1.4}
      />
      <rect x={6.5} y={6.5} width={19} height={6} fill={P.lightBlue} />
      {rowLine('M7.5 16.5h15M7.5 20.5h15M7.5 24.5h11', P.blue, 2.2)}
    </>
  );
  icons['menu-celldropdown-monthpicker'] = calendar153(
    <>{rowLine('M7.5 17h15M7.5 21h12M7.5 25h9', P.blue, 2.2)}</>,
  );
  icons['menu-celldropdown-slider'] = (
    <>
      {rowLine('M4 16h24', '#595959', 2.2)}
      <circle
        cx={8}
        cy={16}
        r={3.4}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.2}
      />
      <circle
        cx={16}
        cy={16}
        r={4.2}
        fill={P.white}
        stroke={P.blue}
        strokeWidth={2.6}
      />
      <circle
        cx={24}
        cy={16}
        r={3.4}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.2}
      />
    </>
  );
  icons['menu-celldropdown-timepicker'] = (
    <>
      <circle
        cx={16}
        cy={16}
        r={11.5}
        fill={P.white}
        stroke={P.blue}
        strokeWidth={3}
      />
      {g('M16 8.5v7.5l5 3', '#595959', 2.4)}
    </>
  );
  icons['menu-celldropdown-workflowlist'] = (
    <>
      <path
        d="M21.5 7.5h3.5a3 3 0 0 1 3 3v2.5a3 3 0 0 1-3 3H14"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      <path
        d="M10.5 24.5H7a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3h7.5"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {rect(11, 3, 10, 5.5, P.white, 1, '#595959')}
      {rect(11, 13.25, 10, 5.5, P.white, 1, '#595959')}
      {rect(11, 23.5, 10, 5.5, P.white, 1, '#595959')}
    </>
  );
  icons['menu-celldropdown-multicolumn'] = (
    <>
      <rect x={3.5} y={4} width={25} height={6.5} fill={P.blue} />
      {[0, 1, 2].map((c) => (
        <rect
          key={c}
          x={6.5 + c * 7.5}
          y={6}
          width={4}
          height={2.6}
          fill={P.paleGray}
        />
      ))}
      {[0, 1, 2].map((c) => (
        <rect
          key={c}
          x={6 + c * 7.5}
          y={10.5}
          width={3.4}
          height={17}
          fill={P.blue}
        />
      ))}
      {rowLine('M3.5 14.5h25M3.5 21h25', '#9e9e9e', 1.8)}
    </>
  );
  icons['menu-celldropdown-clear'] = clearCellType153();
}
