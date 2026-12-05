export type Record_ = Record<string, unknown>;

/** Flattens a value slot that may hold rows of cells. */
export function flat(input: unknown): (number | null)[] {
  if (input === null || input === undefined) return [];
  const walk = (item: unknown): (number | null)[] => {
    if (Array.isArray(item)) return item.flatMap(walk);
    return [typeof item === 'number' && Number.isFinite(item) ? item : null];
  };
  return walk(input);
}

function texts(input: unknown): string[] {
  if (input === null || input === undefined) return [];
  const walk = (item: unknown): string[] => {
    if (Array.isArray(item)) return item.flatMap(walk);
    return [item === null || item === undefined ? '' : String(item)];
  };
  return walk(input);
}

export function number(input: unknown, fallback = 0): number {
  const value = typeof input === 'string' ? Number(input) : input;
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/** A numeric option that reports `null`/absent when the argument was missing. */
export function optional(input: unknown): number | undefined {
  const value = number(input, Number.NaN);
  return Number.isFinite(value) ? value : undefined;
}

export function boolean(input: unknown, fallback = false): boolean {
  return input === undefined || input === null ? fallback : Boolean(input);
}

/** A palette option may be a range of cells or a `a-b-c` colour list. */
export function schemeColors(input: unknown): string[] {
  const list = texts(input);
  if (
    list.length === 1 &&
    list[0] &&
    !list[0].includes(',') &&
    !list[0].startsWith('#')
  ) {
    const parts = list[0].split(/[-,]/).filter(Boolean);
    if (parts.length > 1) return parts;
  }
  return list.filter(Boolean);
}

export const DEFAULT_SERIES = '#4472c4';
export const DEFAULT_NEGATIVE = '#c00000';
