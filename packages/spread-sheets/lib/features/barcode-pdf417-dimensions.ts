/** Codeword value used by the left/right row indicator of a row (ISO 15438 7.9.4). */
export function rowIndicators(
  row: number,
  rows: number,
  cols: number,
  level: number,
): { left: number; right: number } {
  const q = Math.floor(row / 3) * 30;
  switch (row % 3) {
    case 0:
      return { left: q + Math.floor((rows - 1) / 3), right: q + (cols - 1) };
    case 1:
      return {
        left: q + level * 3 + ((rows - 1) % 3),
        right: q + Math.floor((rows - 1) / 3),
      };
    default:
      return { left: q + (cols - 1), right: q + level * 3 + ((rows - 1) % 3) };
  }
}

export const patternBits = (pattern: number, count: number): number[] => {
  const bits: number[] = [];
  for (let bit = count - 1; bit >= 0; bit--) bits.push((pattern >> bit) & 1);
  return bits;
};

/** Choose columns/rows: keep every row count in 3..90 and aim at the classic ~3:1 aspect. */
export function pickDimensions(
  total: number,
  ecCount: number,
): { cols: number; rows: number; pad: number } {
  // Like the official, choose the narrowest column count that fits the payload
  // with as little padding as possible (e.g. 4 data codewords + level-2 EC give
  // 4 columns x 2 rows); no forced minimum row count.
  let best: { cols: number; rows: number; pad: number; score: number } | null =
    null;
  for (let cols = 1; cols <= 30; cols++) {
    const need = total + ecCount + 1; // +1 for the length codeword
    const rows = Math.ceil(need / cols);
    if (rows < 1 || rows > 90) continue;
    const pad = cols * rows - need;
    if (pad < 0) continue;
    // Least padding first, then the classic ~3-row shape, then the narrowest symbol.
    const score = pad * 1000 + Math.abs(rows - 3) * 30 + cols;
    if (!best || score < best.score) best = { cols, rows, pad, score };
  }
  return best ?? { cols: 1, rows: 1, pad: 0 };
}
