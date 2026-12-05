import type { CSSProperties } from 'react';

/** Absolute box (px) inside a positioned dialog layout; the numbers are measured on the reference. */
export const at = (
  left: number,
  top: number,
  width?: number,
  height?: number,
): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
});
