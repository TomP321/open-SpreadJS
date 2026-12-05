import React from 'react';
import { P, hair, g } from './primitives.tsx';

export const baseConditionalIcons: Record<string, React.ReactNode> = {
  /* --- Conditional Formatting menu (TASK 55; weight pass 3, TASK 57): every row carries a
     table motif filling the 24px box like the trial's (grid ~19-20px, frame 1.5px-classic,
     solid accent blocks #367fc9/#f5c400/#e8663c measured from the trial menu raster). --- */
  // 3x3 gray grid, centre cell highlighted yellow, "$" tag card bottom-right.
  'ribbon-button-highlightcellsrules': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={11.3}
        width={8.6}
        height={8.4}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect
        x={20.8}
        y={20.8}
        width={10.4}
        height={10.4}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M27.7 23.4l-4.5 2.7 4.5 2.7M22.8 30.2h5.2', '#4a4a4a', 1.7)}
    </>
  ),
  // 3x3 grid with the middle column banded yellow and a dark up-arrow, "10" tag card.
  'ribbon-button-topbottomrules': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 21.5V10.2m-3.7 3.7L16 8.3l3.7 5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.8}
        y={20.8}
        width={10.4}
        height={10.4}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.9 24.4v6.4M22.7 25.5l1.2-1.1', '#9e9e9e', 1.5)}
      <ellipse
        cx={28.3}
        cy={27.7}
        rx={1.8}
        ry={3.1}
        fill="none"
        stroke="#9e9e9e"
        strokeWidth={1.5}
      />
    </>
  ),
  // 3x3 grid with three solid blue bars of varying length in the middle column (data bars).
  'ribbon-button-databars': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#a8a8a8"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#d6d6d6', 1.7)}
      <rect x={12.3} y={4.3} width={7.4} height={6.1} fill={P.blue} />
      <rect x={12.3} y={12.6} width={12.2} height={6.1} fill={P.blue} />
      <rect x={12.3} y={20.9} width={4.4} height={6.1} fill={P.blue} />
    </>
  ),
  // 3x3 grid with the middle cell of each row filled blue / yellow / orange (color scale ramp).
  'ribbon-button-colorscales': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#a8a8a8"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#d6d6d6', 1.7)}
      <rect x={12.3} y={4.3} width={7.4} height={6.1} fill={P.blue} />
      <rect x={12.3} y={12.6} width={7.4} height={6.1} fill="#ffd000" />
      <rect x={12.3} y={20.9} width={7.4} height={6.1} fill="#f2704d" />
    </>
  ),
  // 3-row list grid; centre cell holds a coloured square cluster (2x2 blue, 3x3 gold, 3x3 red), right column a grey dash.
  'ribbon-button-iconsets': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={2.4}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#cfcfcf', 1.8)}
      <rect x={13.1} y={6.1} width={2.1} height={2.1} fill="#4b8bd2" />
      <rect x={15.6} y={6.1} width={2.1} height={2.1} fill="#4b8bd2" />
      <rect x={13.1} y={8.6} width={2.1} height={2.1} fill="#4b8bd2" />
      <rect x={15.6} y={8.6} width={2.1} height={2.1} fill="#4b8bd2" />
      <rect x={13.1} y={14.1} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={15} y={14.1} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={16.9} y={14.1} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={13.1} y={16} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={15} y={16} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={16.9} y={16} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={13.1} y={17.9} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={15} y={17.9} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={16.9} y={17.9} width={1.6} height={1.6} fill="#f5c400" />
      <rect x={13.1} y={22.5} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={15} y={22.5} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={16.9} y={22.5} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={13.1} y={24.4} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={15} y={24.4} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={16.9} y={24.4} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={13.1} y={26.3} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={15} y={26.3} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={16.9} y={26.3} width={1.6} height={1.6} fill="#e8663c" />
      <rect x={21.4} y={7} width={5} height={2} fill="#7d7d7d" />
      <rect x={21.4} y={15.5} width={5} height={2} fill="#7d7d7d" />
      <rect x={21.4} y={24} width={5} height={2} fill="#7d7d7d" />
    </>
  ),
  // Thick-framed grid, one yellow centre cell (new rule).
  'ribbon-button-newrule': (
    <>
      <rect
        x={4}
        y={5.5}
        width={25}
        height={21}
        fill={P.white}
        stroke="#6e6e6e"
        strokeWidth={2.6}
      />
      {hair('M12.33 5.5v21M20.67 5.5v21M4 12.5h25M4 19.5h25', '#b5b5b5', 2)}
      <rect
        x={12.33}
        y={12.5}
        width={8.34}
        height={7}
        fill="#fff3c4"
        stroke="#f5c400"
        strokeWidth={2.4}
      />
    </>
  ),
  // New-rule grid with its lower-right corner open and red eraser flecks (clear rules).
  'ribbon-button-clearrules': (
    <>
      <rect x={4} y={5.5} width={25} height={21} fill={P.white} />
      {g('M29 19.5V5.5H4v21h9', '#6e6e6e', 2.6)}
      {hair('M12.33 5.5v21M20.67 5.5v14M4 12.5h25M4 19.5h25', '#b5b5b5', 2)}
      <rect
        x={12.33}
        y={12.5}
        width={8.34}
        height={7}
        fill="#fff3c4"
        stroke="#f5c400"
        strokeWidth={2.4}
      />
      <g fill="#ef9d92">
        <rect x={22.7} y={22.7} width={2.6} height={2.6} />
        <rect x={25.6} y={25.6} width={2.6} height={2.6} />
        <rect x={28.5} y={22.7} width={2.6} height={2.6} />
        <rect x={25.6} y={19.8} width={2.6} height={2.6} fill="#f7c5c0" />
      </g>
    </>
  ),
  // Two stacked grids (rule manager), front one with the yellow centre cell.
  'ribbon-button-managerules': (
    <>
      <path d="M6 11.5V5h19v2.5H8.5v4z" fill="#5f5f5f" />
      <rect
        x={7}
        y={7.5}
        width={22}
        height={19}
        fill={P.white}
        stroke="#6e6e6e"
        strokeWidth={2.6}
      />
      {hair('M14.33 7.5v19M21.67 7.5v19M7 13.83h22M7 20.17h22', '#b5b5b5', 2)}
      <rect
        x={14.33}
        y={13.83}
        width={7.34}
        height={6.34}
        fill="#fff3c4"
        stroke="#f5c400"
        strokeWidth={2.4}
      />
    </>
  ),
  /* Highlight-Cells submenu family (TASK 57): grid + yellow centre + per-rule badge, as the
     trial distinguishes Greater/Less/Between/Equal/Text/Date/Duplicate rows. */
  'ribbon-button-hcr-greater': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={12.2}
        width={8.6}
        height={8.2}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M24.4 23.8l3.8 2.6-3.8 2.6', '#454545', 1.7)}
    </>
  ),
  'ribbon-button-hcr-less': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={12.2}
        width={8.6}
        height={8.2}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M28.6 23.8l-3.8 2.6 3.8 2.6', '#454545', 1.7)}
    </>
  ),
  'ribbon-button-hcr-between': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={12.2}
        width={8.6}
        height={8.2}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect x={4.4} y={4.4} width={6.7} height={6.3} fill="#5b9bd5" />
      <rect x={21} y={4.4} width={6.7} height={6.3} fill="#5b9bd5" />
    </>
  ),
  'ribbon-button-hcr-equal': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={12.2}
        width={8.6}
        height={8.2}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      <rect x={23.2} y={24.3} width={5.4} height={1.8} fill="#454545" />
      <rect x={23.2} y={27.6} width={5.4} height={1.8} fill="#454545" />
    </>
  ),
  'ribbon-button-hcr-text': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={12.2}
        width={8.6}
        height={8.2}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g(
        'M29.2 24.6v5.9M29.2 26.5c-.6-.9-1.7-1.3-2.6-.8-1.4.7-1.5 3.1-.1 3.8 1 .5 2.1 0 2.7-1.1',
        '#454545',
        1.5,
      )}
    </>
  ),
  'ribbon-button-hcr-date': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={12.2}
        width={8.6}
        height={8.2}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.8}
      />
      <rect
        x={21.4}
        y={22.6}
        width={9.2}
        height={8}
        fill={P.white}
        stroke="#6f6f6e"
        strokeWidth={1.4}
      />
      {g('M21.4 25h9.2', '#6f6f6e', 1.4)}
      <rect x={23.4} y={20.8} width={1.4} height={2.4} fill="#6f6f6e" />
      <rect x={27.2} y={20.8} width={1.4} height={2.4} fill="#6f6f6e" />
    </>
  ),
  'ribbon-button-hcr-duplicate': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.9}
        y={4.4}
        width={8.2}
        height={6.3}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.6}
      />
      <rect
        x={11.9}
        y={20.9}
        width={8.2}
        height={6.3}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.6}
      />
    </>
  ),
  /* Top/Bottom submenu family: yellow column + direction arrow + "10" / "%" / "x̄" badge. */
  'ribbon-button-tbr-top10': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 21.5V10.2m-3.7 3.7L16 8.3l3.7 5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.9 24.4v6.4M22.7 25.5l1.2-1.1', '#9e9e9e', 1.5)}
      <ellipse
        cx={28.3}
        cy={27.7}
        rx={1.8}
        ry={3.1}
        fill="none"
        stroke="#9e9e9e"
        strokeWidth={1.5}
      />
    </>
  ),
  'ribbon-button-tbr-top10percent': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 21.5V10.2m-3.7 3.7L16 8.3l3.7 5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.4 29.4l5.2-6.8', '#6f6f6f', 1.3)}
      <ellipse
        cx={24.5}
        cy={24.4}
        rx={1}
        ry={1.3}
        fill="none"
        stroke="#6f6f6f"
        strokeWidth={1.2}
      />
      <ellipse
        cx={28.1}
        cy={27.9}
        rx={1}
        ry={1.3}
        fill="none"
        stroke="#6f6f6f"
        strokeWidth={1.2}
      />
    </>
  ),
  'ribbon-button-tbr-bottom10': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 8.5V19.8m-3.7-3.7L16 21.7l3.7-5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.9 24.4v6.4M22.7 25.5l1.2-1.1', '#9e9e9e', 1.5)}
      <ellipse
        cx={28.3}
        cy={27.7}
        rx={1.8}
        ry={3.1}
        fill="none"
        stroke="#9e9e9e"
        strokeWidth={1.5}
      />
    </>
  ),
  'ribbon-button-tbr-bottom10percent': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 8.5V19.8m-3.7-3.7L16 21.7l3.7-5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.4 29.4l5.2-6.8', '#6f6f6f', 1.3)}
      <ellipse
        cx={24.5}
        cy={24.4}
        rx={1}
        ry={1.3}
        fill="none"
        stroke="#6f6f6f"
        strokeWidth={1.2}
      />
      <ellipse
        cx={28.1}
        cy={27.9}
        rx={1}
        ry={1.3}
        fill="none"
        stroke="#6f6f6f"
        strokeWidth={1.2}
      />
    </>
  ),
  'ribbon-button-tbr-aboveaverage': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 21.5V10.2m-3.7 3.7L16 8.3l3.7 5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.7 25.9l4.4 4.4M28.1 25.9l-4.4 4.4', '#6f6f6f', 1.4)}
      {g('M23.4 24.2h5', '#6f6f6f', 1.3)}
    </>
  ),
  'ribbon-button-tbr-belowaverage': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={25}
        fill={P.white}
        stroke="#b0b0b0"
        strokeWidth={2.2}
      />
      {hair('M11.7 3v25M20.3 3v25M3 11.3h26M3 19.7h26', '#dadada', 1.7)}
      <rect
        x={11.7}
        y={3}
        width={8.6}
        height={25}
        fill="#fff0b8"
        stroke="#f2c230"
        strokeWidth={1.7}
      />
      {g('M16 8.5V19.8m-3.7-3.7L16 21.7l3.7-5.6', '#4a4a4a', 1.9)}
      <rect
        x={20.6}
        y={20.6}
        width={10.6}
        height={10.6}
        fill={P.white}
        stroke="#8f8f8f"
        strokeWidth={1.5}
      />
      {g('M23.7 25.9l4.4 4.4M28.1 25.9l-4.4 4.4', '#6f6f6f', 1.4)}
      {g('M23.4 24.2h5', '#6f6f6f', 1.3)}
    </>
  ),
};
