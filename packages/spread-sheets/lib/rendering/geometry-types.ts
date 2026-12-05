import { defaultCellType } from '../features/cell-types.ts';

export const DEFAULT_CELL_TYPE = defaultCellType();
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface AxisSlot {
  index: number;
  position: number;
  size: number;
  min: number;
  max: number;
}
