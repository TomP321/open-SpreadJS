/**
 * `InputMask.namedPattern()` operations that turn `before` into `after`.
 * Removed and changed names are written back with their pattern, deleted ones
 * with `null`, which is how the public API clears a named pattern.
 */
export function namedPatternEdits(
  before: { name: string; pattern: string }[],
  after: { name: string; pattern: string }[],
): { name: string; pattern: string | null }[] {
  const patternOf = (
    list: { name: string; pattern: string }[],
    name: string,
  ): string | undefined => list.find((entry) => entry.name === name)?.pattern;
  const edits: { name: string; pattern: string | null }[] = [];
  for (const entry of before)
    if (patternOf(after, entry.name) === undefined)
      edits.push({ name: entry.name, pattern: null });
  for (const entry of after)
    if (patternOf(before, entry.name) !== entry.pattern)
      edits.push({ name: entry.name, pattern: entry.pattern });
  return edits;
}
