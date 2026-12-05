import type { ModuleGrid } from './barcode-types.ts';
export function maskQrGrid(
  grid: ModuleGrid,
  reserved: ModuleGrid,
  version: number,
  ecl: number,
  maskInput: string | number,
): { modules: ModuleGrid; version: number } {
  const size = grid.length;
  const maskFn = (index: number, r: number, c: number): boolean => {
    switch (index) {
      case 0:
        return (r + c) % 2 === 0;
      case 1:
        return r % 2 === 0;
      case 2:
        return c % 3 === 0;
      case 3:
        return (r + c) % 3 === 0;
      case 4:
        return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5:
        return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6:
        return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default:
        return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  };
  const applyMask = (index: number): void => {
    for (let r = 0; r < size; r++)
      for (let c = 0; c < size; c++)
        if (!reserved[r][c] && maskFn(index, r, c)) grid[r][c] ^= 1;
  };
  const writeFormat = (mask: number): void => {
    const payload = (ecl << 3) | mask;
    let rem = payload << 10;
    for (let i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    const format = ((payload << 10) | rem) ^ 0x5412;
    // ISO/IEC 18004 layout: bit 0 (LSB) at module (0,8) running down column 8,
    // then the mirror copy running right-to-left along row 8 from the bottom-right.
    for (let i = 0; i < 15; i++) {
      const bit = (format >> i) & 1;
      if (i < 6) grid[i][8] = bit;
      else if (i < 8) grid[i + 1][8] = bit;
      else grid[size - 15 + i][8] = bit;
      if (i < 8) grid[8][size - 1 - i] = bit;
      else if (i === 8) grid[8][7] = bit;
      else grid[8][14 - i] = bit;
    }
    grid[size - 8][8] = 1;
  };
  const writeVersion = (): void => {
    if (version < 7) return;
    let rem = version << 12;
    for (let i = 17; i >= 12; i--)
      if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
    const info = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (info >> i) & 1;
      grid[Math.floor(i / 3)][size - 11 + (i % 3)] = bit;
      grid[size - 11 + (i % 3)][Math.floor(i / 3)] = bit;
    }
  };
  const penalty = (): number => {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        run = grid[r][c] === grid[r][c - 1] ? run + 1 : 1;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        run = grid[r][c] === grid[r - 1][c] ? run + 1 : 1;
        if (run === 5) score += 3;
        else if (run > 5) score += 1;
      }
    }
    for (let r = 0; r + 1 < size; r++)
      for (let c = 0; c + 1 < size; c++) {
        const v = grid[r][c];
        if (
          v === grid[r][c + 1] &&
          v === grid[r + 1][c] &&
          v === grid[r + 1][c + 1]
        )
          score += 3;
      }
    const check = (line: string): number =>
      line === '10111010000' || line === '00001011101' ? 40 : 0;
    for (let r = 0; r < size; r++)
      for (let c = 0; c + 11 <= size; c++)
        score += check(Array.from(grid[r].slice(c, c + 11)).join(''));
    for (let c = 0; c < size; c++)
      for (let r = 0; r + 11 <= size; r++)
        score += check(
          Array.from({ length: 11 }, (_, i) => grid[r + i][c]).join(''),
        );
    let dark = 0;
    for (const row of grid) for (const cell of row) dark += cell;
    score += Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10;
    return score;
  };
  const forcedMask =
    typeof maskInput === 'number'
      ? maskInput
      : Number.parseInt(String(maskInput), 10);
  if (forcedMask >= 0 && forcedMask <= 7) {
    applyMask(forcedMask);
    writeFormat(forcedMask);
    writeVersion();
    return { modules: grid, version };
  }
  let best = 0,
    bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask);
    writeFormat(mask);
    writeVersion();
    const score = penalty();
    if (score < bestScore) {
      bestScore = score;
      best = mask;
    }
    applyMask(mask);
  }
  applyMask(best);
  writeFormat(best);
  writeVersion();
  return { modules: grid, version };
}
