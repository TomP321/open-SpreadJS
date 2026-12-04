// TASK 79: the regex results are slices of the user's font string, so without interning every
// styled cell pins its own copy of 'bold'/'Calibri'/... (V8 cons-string, ~20 B) plus the source
// string. The part vocabulary is tiny and bounded, so a small cache turns them into shared strings.
const FONT_PART_CACHE_LIMIT = 4096;
const fontParts = new Map<string, string>();
export function internFontPart(value: string | undefined): string | undefined {
  if (value === undefined) return value;
  const cached = fontParts.get(value);
  if (cached !== undefined) return cached;
  if (fontParts.size < FONT_PART_CACHE_LIMIT) fontParts.set(value, value);
  return value;
}
