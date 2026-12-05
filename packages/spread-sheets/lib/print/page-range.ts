/** Parse "1,3,5-7" into explicit page positions (1-based, clamped to total). */
export function parsePageRange(text: string, total: number): number[] {
  const result: number[] = [];
  for (const part of String(text ?? '').split(',')) {
    const chunk = part.trim();
    if (!chunk) continue;
    const dash = chunk.split('-');
    const start = Number.parseInt(dash[0], 10);
    if (!Number.isFinite(start)) continue;
    if (dash.length > 1) {
      const endRaw = dash[1].trim();
      const end = endRaw === '' ? total : Number.parseInt(endRaw, 10);
      const upper = Number.isFinite(end) ? Math.min(total, end) : total;
      for (let i = Math.max(1, start); i <= upper; i++)
        if (!result.includes(i)) result.push(i);
    } else if (start >= 1 && start <= total && !result.includes(start))
      result.push(start);
  }
  return result;
}
