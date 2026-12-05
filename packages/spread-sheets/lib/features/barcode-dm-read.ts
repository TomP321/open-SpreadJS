import { DM_TABLE } from './barcode-dm-sizes.ts';
import { dmPlacementOrder } from './barcode-dm-placement.ts';
import type { DMGrid } from './barcode-datamatrix.ts';
/** Decode a previously encoded square symbol back to codewords (round-trip test helper). */
export function dmReadCodewords(
  symbol: DMGrid,
): { codewords: number[]; region: number; side: number } | null {
  const size = symbol.length;
  for (const entry of DM_TABLE) {
    const side = Math.floor(Math.sqrt(entry.regions));
    const n = entry.region * side;
    if (size !== n + 2 * side) continue;
    const region = entry.region;
    const data: number[] = [];
    const order = dmPlacementOrder(n);
    const grid = Array.from({ length: n }, (_, r) =>
      Uint8Array.from({ length: n }, (_v, c) => {
        // strip the finder modules: row r maps to symbol row r + floor(r/region) + 1
        const extraRows = Math.floor(r / region) + 1;
        const extraCols = Math.floor(c / region) + 1;
        return symbol[r + extraRows][c + extraCols];
      }),
    );
    order.forEach(([r, c], bit) => {
      void bit;
      void r;
      void c;
    });
    for (let i = 0; i < order.length; i += 8) {
      if (i + 8 > order.length) break;
      let value = 0;
      for (let b = 0; b < 8; b++)
        value = (value << 1) | grid[order[i + b][0]][order[i + b][1]];
      data.push(value);
    }
    return { codewords: data, region: entry.region, side };
  }
  return null;
}
