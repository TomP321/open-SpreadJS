import { FontView, tagValue, type TableRef } from './truetype-view.ts';

export function readFontDirectory(
  view: FontView,
  bytes: Uint8Array,
): Map<number, TableRef> {
  let sfnt = 0;
  const flavor = view.u32(0);
  switch (flavor) {
    case tagValue('ttcf'):
      // TrueType collection: use its first font.
      if (bytes.length < 16)
        throw new Error('the TrueType collection header is truncated');
      if (view.u32(8) < 1)
        throw new Error('the TrueType collection contains no fonts');
      sfnt = view.u32(12);
      break;
    case 0x00010000:
    case tagValue('true'):
      sfnt = 0;
      break;
    case tagValue('OTTO'):
      throw new Error(
        'OpenType/CFF fonts are not supported, only TrueType glyf outlines',
      );
    default:
      throw new Error(
        'the font data is not a TrueType font (bad sfnt version)',
      );
  }

  const numTables = view.u16(sfnt + 4);
  const tables = new Map<number, TableRef>();
  for (let i = 0; i < numTables; i++) {
    const entry = sfnt + 12 + i * 16;
    if (entry + 16 > bytes.length)
      throw new Error('the sfnt table directory is truncated');
    const tag = view.u32(entry);
    const offset = view.u32(entry + 8);
    const length = view.u32(entry + 12);
    if (offset + length > bytes.length)
      throw new Error(
        `the table directory entry for tag #${tag.toString(16)} is out of range`,
      );
    if (!tables.has(tag)) tables.set(tag, { offset, length });
  }
  return tables;
}
