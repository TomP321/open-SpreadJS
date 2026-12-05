import { QR_ALIGNMENT } from './barcode-qr-tables.ts';
import type { ModuleGrid } from './barcode-types.ts';
export function qrGrid(
  version: number,
  final: number[],
): { grid: ModuleGrid; reserved: ModuleGrid } {
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));
  const setFn = (r: number, c: number, dark: boolean): void => {
    grid[r][c] = dark ? 1 : 0;
    reserved[r][c] = 1;
  };
  const finder = (row: number, col: number): void => {
    for (let dr = -4; dr <= 4; dr++)
      for (let dc = -4; dc <= 4; dc++) {
        const r = row + dr,
          c = col + dc;
        if (r < 0 || c < 0 || r >= size || c >= size) continue;
        const ring = Math.max(Math.abs(dr), Math.abs(dc));
        setFn(r, c, ring !== 2 && ring !== 4);
      }
  };
  finder(3, 3);
  finder(3, size - 4);
  finder(size - 4, 3);
  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }
  for (const r of QR_ALIGNMENT[version])
    for (const c of QR_ALIGNMENT[version]) {
      // The three positions absorbed by the finder patterns are not drawn; the
      // ones on the timing rows/columns ARE drawn and occupy their modules.
      if (
        (r === 6 && c === 6) ||
        (r === 6 && c === size - 7) ||
        (r === size - 7 && c === 6)
      )
        continue;
      for (let dr = -2; dr <= 2; dr++)
        for (let dc = -2; dc <= 2; dc++)
          setFn(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
    }
  setFn(size - 8, 8, true);
  for (let i = 0; i <= 8; i++) {
    reserved[8][i] = 1;
    reserved[i][8] = 1;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = 1;
    reserved[size - 1 - i][8] = 1;
  }
  if (version >= 7)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) {
        reserved[size - 11 + j][i] = 1;
        reserved[i][size - 11 + j] = 1;
      }

  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (reserved[row][col]) continue;
        const bit =
          bitIndex < final.length * 8
            ? (final[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1
            : 0;
        grid[row][col] = bit;
        bitIndex++;
      }
    }
  }
  return { grid, reserved };
}
