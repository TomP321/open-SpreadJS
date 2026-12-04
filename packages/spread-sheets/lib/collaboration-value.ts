
export function cloneValue(value: unknown): unknown {
  if (value === null || value === undefined) return value ?? null;
  if (typeof value === 'object') {
    try {
      return structuredClone(value);
    } catch {
      return value;
    }
  }
  return value;
}
