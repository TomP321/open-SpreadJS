import { dmPlacementOrder } from './barcode-dm-placement.ts';
import type { DMGrid } from './barcode-datamatrix.ts';
/** Place codewords into the n x n data region grid (1 = dark module). */
export function dmPlace(codewords: number[], n: number): Uint8Array[] {
  const grid = Array.from({ length: n }, () => new Uint8Array(n));
  const filled = Array.from({ length: n }, () => new Uint8Array(n));
  const order = dmPlacementOrder(n);
  order.forEach(([r, c], bit) => {
    const value = (codewords[Math.floor(bit / 8)] >> (7 - (bit % 8))) & 1;
    grid[r][c] = value;
    filled[r][c] = 1;
  });
  if (!filled[n - 1][n - 1]) {
    grid[n - 1][n - 1] = 1;
    grid[n - 2][n - 2] = 1;
  }
  return grid;
}
/**
 * Surround the placed data regions with the L-finder (solid left/bottom,
 * alternating top/right). Multi-region symbols repeat the finder around every
 * region: side * (region + 2) modules (each region keeps its own separator
 * lines; the ISO placement runs over the combined data area).
 */
export function dmSymbol(data: Uint8Array[], region: number): DMGrid {
  const n = data.length;
  const side = Math.max(1, Math.round(n / region));
  const size = n + 2 * side;
  const out = Array.from({ length: size }, () => new Uint8Array(size));
  let oy = 0;
  for (let y = 0; y < n; y++) {
    if (y % region === 0) {
      // top clock row per region band: alternation restarts at each band's edge
      for (let x = 0; x < size; x++)
        out[oy][x] = (x % (region + 2)) % 2 === 0 ? 1 : 0;
      oy++;
    }
    let ox = 0;
    for (let x = 0; x < n; x++) {
      if (x % region === 0) {
        out[oy][ox] = 1;
        ox++;
      }
      out[oy][ox] = data[y][x];
      ox++;
      if (x % region === region - 1) {
        out[oy][ox] = y % 2 === 0 ? 1 : 0;
        ox++;
      }
    }
    oy++;
    if (y % region === region - 1) {
      for (let x = 0; x < size; x++) out[oy][x] = 1;
      oy++;
    }
  }
  return out;
}
