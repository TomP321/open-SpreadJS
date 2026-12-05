/**
 * The standard 6-letter subset tag (`ABCDEF+Name`): uppercase A–Z derived from
 * the kept glyph ids and the font name, so the same export is byte-stable but
 * documents sharing a face with different glyph sets get different names.
 */
export function subsetFontTag(
  fontName: string,
  usedGlyphs: Iterable<number>,
): string {
  let hash = 0x811c9dc5;
  const mix = (value: number): void => {
    hash = Math.imul(hash ^ value, 0x01000193) >>> 0;
  };
  mix(fontName.length);
  for (let i = 0; i < fontName.length; i++) mix(fontName.charCodeAt(i));
  const glyphs = [...usedGlyphs].sort((a, b) => a - b);
  for (const gid of glyphs) {
    mix(gid & 0xff);
    mix((gid >>> 8) & 0xff);
  }
  let tag = '';
  for (let i = 0; i < 6; i++) {
    mix(glyphs.length + i);
    tag += String.fromCharCode(65 + (hash % 26));
    hash = (hash >>> 7) ^ (Math.imul(hash, 0x27d4eb2d) >>> 0);
  }
  return tag;
}
