type PatternMap = Map<string, string | null>;
export const patterns: PatternMap = new Map();
export function getNamedPatterns(): { name: string; pattern: string }[] { return [...patterns].filter((entry): entry is [string, string] => entry[1] !== null).map(([name, pattern]) => ({ name, pattern })); }
/** Trial semantics: setting `null` removes the name from the list but the name then reads back as `null`. */
export function namedPattern(name: string, pattern?: string | null): string | null | void { if (pattern === undefined) return patterns.get(name); if (pattern === null) patterns.set(name, null); else patterns.set(name, pattern); }
