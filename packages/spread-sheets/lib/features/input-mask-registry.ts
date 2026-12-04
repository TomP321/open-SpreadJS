type PatternMap = Map<string, string | null>;
export const patterns: PatternMap = new Map();
/** Returns a new list of registered names and patterns, omitting names removed with null. The registry is shared across workbooks. */
export function getNamedPatterns(): { name: string; pattern: string }[] { return [...patterns].filter((entry): entry is [string, string] => entry[1] !== null).map(([name, pattern]) => ({ name, pattern })); }
/**
 * Read, register or remove a pattern in the shared mask registry.
 * @param name Name substituted in non-calendar mask patterns.
 * @param pattern Omit to read; pass a string to store it or null to remove it from the list.
 * @returns Stored string, null for a removed name, undefined for an unknown name or a write.
 * @remarks Registration does not validate the pattern; call validatePattern before using it.
 */
export function namedPattern(name: string, pattern?: string | null): string | null | void { if (pattern === undefined) return patterns.get(name); if (pattern === null) patterns.set(name, null); else patterns.set(name, pattern); }
