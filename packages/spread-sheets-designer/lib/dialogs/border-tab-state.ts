/* ---------------- Border tab (task 43) ----------------
 * Left "Border" group: line-style grid (2x7, trial names + own line previews) and the color
 * dropdown. Middle: Presets (None/Outline/Inside big buttons; Inside disabled for a 1-cell
 * selection, like the trial) and a Line group: Top/Horizontal-inner/Bottom buttons in a column,
 * the clickable preview, Diagonal-up/Left/Vertical-inner/Right/Diagonal-down below. Right: the
 * trial's Radius group. All clicks mutate one `border` state object; OK writes the edges per
 * cell exactly like the trial (outer edges on the range rim, inner edges between cells). */
export const LINE_STYLES: { name: string; value: number }[] = [
  { name: 'None', value: 0 },
  { name: 'Hair', value: 7 },
  { name: 'Dotted', value: 4 },
  { name: 'Dash Dot Dot', value: 11 },
  { name: 'Dash Dot', value: 9 },
  { name: 'Dashed', value: 3 },
  { name: 'Thin', value: 1 },
  { name: 'Medium Dash Dot Dot', value: 12 },
  { name: 'Slanted Dash Dot', value: 13 },
  { name: 'Medium Dash Dot', value: 10 },
  { name: 'Medium Dashed', value: 8 },
  { name: 'Medium', value: 2 },
  { name: 'Thick', value: 5 },
  { name: 'Double', value: 6 },
];

export type BorderEdge =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'hInside'
  | 'vInside'
  | 'diagonalUp'
  | 'diagonalDown';

export interface BorderState {
  edges: Partial<Record<BorderEdge, { style: number; color: string } | null>>;
  style: number;
  color: string;
  radiusMode: string;
  corners: number[];
  linked: boolean;
  preset?: string;
  radiusTouched?: boolean;
}

export function readBorderState(data: Record<string, unknown>): BorderState {
  // BorderTab writes a BorderState under the dynamic border key.
  const given = data.border as BorderState | undefined;
  if (given) return given;
  return {
    edges: {},
    style: 1,
    color: '#000',
    radiusMode: 'outer',
    corners: [0, 0, 0, 0],
    linked: true,
    preset: 'outline',
  };
}

/** The trial's fresh dialog shows the outer outline applied (thin black) until the user clicks;
 * those ghost edges are visual only — OK writes just the slots the user touched (probed). */
export const GHOST_OUTER: BorderEdge[] = ['top', 'bottom', 'left', 'right'];

export const EDGE_NAMES: Record<string, string> = {
  top: 'Top Line',
  hInside: 'Horizontal Inner Line',
  bottom: 'Bottom Line',
  left: 'Left Line',
  vInside: 'Vertical Inner Line',
  right: 'Right Line',
  diagonalUp: 'Diagonal Up Line',
  diagonalDown: 'Diagonal Down Line',
};

/** Grid line samples as measured from the trial dialog (on/off run lengths in CSS px). */
export const GRID_SAMPLE: Record<
  number,
  { w: number; dash?: string; color?: string; double?: boolean }
> = {
  7: { w: 1, dash: '1 1', color: '#767676' },
  4: { w: 1, dash: '2 3' },
  11: { w: 1, dash: '4 3 1 3 1 3' },
  9: { w: 1, dash: '9 3 1 3' },
  3: { w: 1, dash: '3 4' },
  1: { w: 1 },
  2: { w: 2 },
  5: { w: 3 },
  6: { w: 1, double: true },
  12: { w: 2, dash: '9 4 1 4 1 4' },
  13: { w: 2, dash: '11 6' },
  10: { w: 2, dash: '11 4' },
  8: { w: 2, dash: '9 6' },
};

/** SVG stroke attributes for a LineStyle value (own rendering, 160x70 preview scale). */
export function lineStroke(style: number): { w: number; dash?: string } {
  switch (style) {
    case 2:
      return { w: 2 };
    case 5:
      return { w: 3 };
    case 6:
      return { w: 3 };
    case 7:
      return { w: 1 };
    case 4:
      return { w: 1, dash: '1 2' };
    case 3:
      return { w: 1, dash: '4 2' };
    case 9:
      return { w: 1, dash: '4 2 1 2' };
    case 11:
      return { w: 1, dash: '4 2 1 2 1 2' };
    case 8:
      return { w: 2, dash: '6 3' };
    case 10:
      return { w: 2, dash: '6 2 1 2' };
    case 12:
      return { w: 2, dash: '6 2 1 2 1 2' };
    case 13:
      return { w: 1, dash: '3 2 1 2' };
    default:
      return { w: 1 };
  }
}
