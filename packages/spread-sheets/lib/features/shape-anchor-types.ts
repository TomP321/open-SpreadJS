/** Anchor side of a shape: the cell index plus the pixel offset inside that cell. */
export interface AnchorSide {
  index: number;
  offset: number;
}

/** Anchor of a shape: start and end side, cell index plus the pixel offset inside that cell. */
export interface ShapeAnchor {
  row: number;
  col: number;
  rowOffset: number;
  colOffset: number;
  endRow: number;
  endCol: number;
  endRowOffset: number;
  endColumnOffset: number;
}
