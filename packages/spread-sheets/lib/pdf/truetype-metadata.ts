import {
  FontView,
  type TableRef,
  TAG_OS2,
  TAG_POST,
  TAG_NAME,
} from './truetype-view.ts';

/** Read the `name` table's PostScript name (id 6), preferring a Unicode record. */
function postScriptName(view: FontView, table: TableRef | undefined): string {
  if (!table || table.length < 6) return '';
  const count = view.u16(table.offset + 2);
  const strings = table.offset + view.u16(table.offset + 4);
  let best = '';
  let bestScore = -1;
  for (let i = 0; i < count; i++) {
    const record = table.offset + 6 + i * 12;
    if (record + 12 > table.offset + table.length) break;
    const nameId = view.u16(record + 6);
    if (nameId !== 6) continue;
    const platform = view.u16(record);
    const length = view.u16(record + 8);
    const offset = strings + view.u16(record + 10);
    if (offset + length > table.offset + table.length) continue;
    let score = 0;
    if (platform === 3 || platform === 0) score = 2;
    else if (platform === 1) score = 1;
    if (score <= bestScore) continue;
    const text =
      score >= 2 ? view.utf16(offset, length) : view.latin1(offset, length);
    if (text) {
      best = text;
      bestScore = score;
    }
  }
  return best;
}

export function readFontMetadata(
  view: FontView,
  tables: Map<number, TableRef>,
  unitsPerEm: number,
  numGlyphs: number,
  advances: Uint16Array,
) {
  // OS/2 (optional): weight, italic flag, cap height, serif class, typo metrics.
  let weight = 400;
  let os2Italic = false;
  let os2Bold = false;
  let serif = false;
  let capHeight = 0;
  let typoAscender = 0;
  let typoDescender = 0;
  const os2 = tables.get(TAG_OS2);
  if (os2 && os2.length >= 88) {
    weight = view.u16(os2.offset + 4);
    const fsSelection = view.u16(os2.offset + 62);
    os2Italic = (fsSelection & 0x01) !== 0;
    os2Bold = (fsSelection & 0x20) !== 0;
    const familyClass = view.i16(os2.offset + 38) >> 8;
    serif = familyClass >= 1 && familyClass <= 10;
    typoAscender = view.i16(os2.offset + 68);
    typoDescender = view.i16(os2.offset + 70);
    // Version 2 added sxHeight (86) and sCapHeight (88).
    if (view.u16(os2.offset) >= 2 && os2.length >= 90)
      capHeight = view.i16(os2.offset + 88);
  }

  // post (optional): italic angle and fixed-pitch flag.
  let italicAngle = 0;
  let fixedPitch = false;
  const post = tables.get(TAG_POST);
  if (post && post.length >= 32) {
    italicAngle = view.fixed(post.offset + 4);
    fixedPitch = view.u32(post.offset + 12) !== 0;
  }

  let name = postScriptName(view, tables.get(TAG_NAME));
  if (!name) name = `EmbeddedFont${unitsPerEm}-${numGlyphs}`;
  // PDF names may not contain spaces or the delimiter set; keep it printable.
  name = name.replace(/[^\x21-\x7e]|[\x28\x29<>[\]{}\/%]/g, '-');

  // Fixed-pitch check for fonts without `post.isFixedPitch`.
  if (!fixedPitch && numGlyphs > 1) {
    let first = 0;
    let uniform = true;
    for (let gid = 1; gid < Math.min(numGlyphs, 64); gid++) {
      const advance = advances[gid]!;
      if (first === 0) first = advance;
      else if (advance !== first) {
        uniform = false;
        break;
      }
    }
    fixedPitch = uniform && first > 0;
  }
  return {
    weight,
    os2Italic,
    os2Bold,
    serif,
    capHeight,
    typoAscender,
    typoDescender,
    italicAngle,
    fixedPitch,
    name,
  };
}
