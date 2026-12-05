/** Centred moving average (clipped at the ends), mirroring the spreadsheet convention. */
export function movingAverage(
  ys: (number | null)[],
  period: number,
): (number | null)[] {
  const p = Math.max(1, Math.round(period) || 1);
  const before = Math.floor((p - 1) / 2);
  const after = Math.ceil((p - 1) / 2);
  const n = ys.length;
  const out: (number | null)[] = [];
  for (let i = 0; i < n; i++) {
    let sum = 0;
    let count = 0;
    for (
      let j = Math.max(0, i - before);
      j <= Math.min(n - 1, i + after);
      j++
    ) {
      const v = ys[j];
      if (v === null || v === undefined || !Number.isFinite(v)) continue;
      sum += v;
      count++;
    }
    out.push(count > 0 ? sum / count : null);
  }
  return out;
}
