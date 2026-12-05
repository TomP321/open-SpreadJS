export function enumValue<T extends Record<string, string | number>>(
  value: unknown,
  names: readonly string[],
  fallback: number,
  map: T,
): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value) {
    const index = names.indexOf(value);
    if (index >= 0) return Number(map[names[index]]);
    const numeric = Number(value);
    if (Number.isFinite(numeric)) return numeric;
  }
  return fallback;
}
