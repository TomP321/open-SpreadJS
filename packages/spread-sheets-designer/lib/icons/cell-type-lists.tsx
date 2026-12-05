import React from 'react';
import { P, rect, g, dot } from './primitives.tsx';
import {
  rowLine,
  G153_ABC_BTN,
  clearCellType153,
} from './cell-type-frames.tsx';

export function registerCellTypeLists(
  icons: Record<string, React.ReactNode>,
): void {
  icons['menu-celltype-dataobject'] = (
    <>
      <path
        d="M8 4h11l6 6v18H8z"
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path
        d="M19 4l6 6h-6z"
        fill={P.paleGray}
        stroke="#595959"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {rowLine('M11.5 13.5h11M11.5 17.5h11M11.5 21.5h7', P.blue, 2.4)}
    </>
  );
  icons['menu-celltype-diagonal'] = (
    <>
      <rect
        x={3}
        y={7}
        width={26}
        height={18}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.4}
        rx={1.2}
      />
      {rowLine('M5 24L27 9', P.midGray, 2.4)}
    </>
  );
  icons['menu-celltype-checkboxlist'] = (
    <>
      {rect(3.5, 3.5, 11, 11, P.white, 1, '#595959')}
      {rect(3.5, 17.5, 11, 11, P.white, 1, '#595959')}
      {g('M5.5 9l2.6 2.8L13 6', P.blue, 2.4)}
      {rowLine('M18 9h11M18 23h11', '#595959', 2.2)}
    </>
  );
  icons['menu-celltype-radiolist'] = (
    <>
      <circle
        cx={9}
        cy={9}
        r={5.5}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.2}
      />
      <circle
        cx={9}
        cy={23}
        r={5.5}
        fill={P.white}
        stroke="#595959"
        strokeWidth={2.2}
      />
      {dot(9, 9, 2.6, P.blue)}
      {rowLine('M18 9h11M18 23h11', '#595959', 2.2)}
    </>
  );
  const G153_A_SMALL_BTN =
    'M9.18 24.29Q8.93 24.29 8.8 24.21Q8.66 24.13 8.62 23.89L8.4 23.01Q8.04 23.35 7.68 23.62Q7.33 23.88 6.95 24.06Q6.56 24.25 6.12 24.34Q5.67 24.43 5.14 24.43Q4.59 24.43 4.12 24.28Q3.64 24.13 3.28 23.82Q2.91 23.5 2.71 23.04Q2.5 22.57 2.5 21.93Q2.5 21.37 2.8 20.86Q3.11 20.34 3.79 19.94Q4.48 19.53 5.58 19.27Q6.68 19.02 8.28 18.98L8.28 18.26Q8.28 17.16 7.81 16.6Q7.34 16.05 6.45 16.05Q5.85 16.05 5.44 16.2Q5.03 16.36 4.73 16.54Q4.43 16.72 4.21 16.88Q4 17.03 3.77 17.03Q3.6 17.03 3.47 16.95Q3.35 16.86 3.27 16.72L2.96 16.18Q3.74 15.43 4.65 15.06Q5.55 14.69 6.65 14.69Q7.44 14.69 8.06 14.94Q8.67 15.2 9.09 15.67Q9.5 16.14 9.72 16.8Q9.94 17.46 9.94 18.26L9.94 24.29ZM5.65 23.24Q6.08 23.24 6.44 23.16Q6.79 23.07 7.11 22.91Q7.43 22.75 7.71 22.52Q8 22.28 8.28 21.99L8.28 20.04Q7.15 20.09 6.36 20.23Q5.57 20.37 5.07 20.6Q4.57 20.83 4.35 21.15Q4.13 21.46 4.13 21.85Q4.13 22.21 4.25 22.48Q4.37 22.74 4.57 22.91Q4.78 23.08 5.06 23.16Q5.34 23.24 5.65 23.24Z';
  /* Official "Button List" glyph (DPR3 crop): a blue square holding a white "a" followed by a blue
   * "bc" — the same Carlito outlines at the same scale (the 'a' path is the first letter of the
   * "abc" set, re-generated at the identical transform so the two halves line up). */
  icons['menu-celltype-buttonlist'] = (
    <>
      <path d={G153_ABC_BTN} fill={P.blue} />
      <rect x={0.4} y={12.6} width={12.4} height={13.4} fill={P.blue} />
      <path d={G153_A_SMALL_BTN} fill={P.white} />
    </>
  );
  icons['menu-celltype-clear'] = clearCellType153();
}
