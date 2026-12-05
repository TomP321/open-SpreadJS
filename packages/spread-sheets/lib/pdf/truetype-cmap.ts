import { FontView, type TableRef } from './truetype-view.ts';
import {
  parseFormat4,
  lookupFormat4,
  lookupFormat12,
  type CmapFormat4,
  type CmapFormat12Group,
} from './truetype-cmap-lookup.ts';

export function readGlyphLookup(
  view: FontView,
  bytes: Uint8Array,
  cmap: TableRef | undefined,
  requireCmap: boolean,
): (code: number) => number {
  // cmap: keep one format 4 (BMP) and one format 12 (full Unicode) subtable.
  let format4: CmapFormat4 | null = null;
  let format12: CmapFormat12Group[] | null = null;
  const subtableCount = cmap ? view.u16(cmap.offset + 2) : 0;
  const subtables: { platform: number; encoding: number; offset: number }[] =
    [];
  const cmapBase = cmap?.offset ?? 0;
  const cmapEnd = cmap ? cmap.offset + cmap.length : 0;
  for (let i = 0; i < subtableCount; i++) {
    const record = cmapBase + 4 + i * 8;
    if (record + 8 > cmapEnd) break;
    subtables.push({
      platform: view.u16(record),
      encoding: view.u16(record + 2),
      offset: cmapBase + view.u32(record + 4),
    });
  }
  const unicodeRank = (sub: { platform: number; encoding: number }): number => {
    if ((sub.platform === 3 && sub.encoding === 10) || sub.platform === 0)
      return 3;
    if (sub.platform === 3 && (sub.encoding === 1 || sub.encoding === 0))
      return 2;
    return sub.platform === 1 ? 1 : 0;
  };
  subtables.sort((a, b) => unicodeRank(b) - unicodeRank(a));
  for (const sub of subtables) {
    if (unicodeRank(sub) === 0) continue;
    if (sub.offset + 2 > bytes.length) continue;
    const format = view.u16(sub.offset);
    if (format === 4 && !format4) {
      format4 = parseFormat4(view, sub.offset);
    } else if (format === 12 && !format12 && sub.offset + 16 <= bytes.length) {
      const groups: CmapFormat12Group[] = [];
      const count = view.u32(sub.offset + 12);
      for (let i = 0; i < count; i++) {
        const entry = sub.offset + 16 + i * 12;
        if (entry + 12 > bytes.length) break;
        const startCode = view.u32(entry);
        groups.push({
          start: startCode,
          end: view.u32(entry + 4),
          glyph: view.u32(entry + 8),
        });
      }
      format12 = groups;
    }
    if (format4 && format12) break;
  }
  if (requireCmap && !format4 && !format12)
    throw new Error('the font has no usable cmap subtable (format 4 or 12)');
  const glyphOf = (code: number): number => {
    if (code < 0 || code > 0x10ffff) return 0;
    if (code > 0xffff) return format12 ? lookupFormat12(format12, code) : 0;
    const from4 = format4 ? lookupFormat4(format4, view, code) : 0;
    if (from4) return from4;
    return format12 ? lookupFormat12(format12, code) : 0;
  };

  return glyphOf;
}
