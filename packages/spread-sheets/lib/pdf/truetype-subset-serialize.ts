import { Writer, checksum, TAG_HEAD } from './truetype-subset-io.ts';

export function serializeSubset(built: Map<string, Uint8Array>) {
  const headCheckSumAdjustmentAt = 8; // within the copied table
  // Sort by tag (the spec's recommendation) and lay out the file.
  const tags = [...built.keys()].sort();
  const numTables = tags.length;
  let searchRange = 16;
  let power = 1;
  while (power * 2 <= numTables) {
    power *= 2;
    searchRange = power * 16;
  }
  const directorySize = 12 + numTables * 16;
  const sizes = tags.map((tag) => (built.get(tag)!.length + 3) & ~3);
  const offsets = new Array<number>(numTables);
  let cursor = directorySize;
  for (let i = 0; i < numTables; i++) {
    offsets[i] = cursor;
    cursor += sizes[i]!;
  }
  // Convention (as fontTools and the spec's example follow): the directory's
  // head entry stores the checksum of the head table with its
  // checkSumAdjustment field zero, and the adjustment is chosen so the sum of
  // all big-endian words of the finished file equals 0xB1B0AFBA.
  const checksums = new Map<string, number>();
  for (const tag of tags) checksums.set(tag, checksum(built.get(tag)!));
  const out = new Writer(cursor);
  out.u32(0x00010000); // sfntVersion: TrueType outlines
  out.u16(numTables);
  const entrySelector = Math.floor(Math.log2(numTables));
  out.u16(entrySelector);
  out.u16(searchRange);
  out.u16(numTables * 16 - searchRange);
  const headIndex = tags.indexOf(TAG_HEAD);
  for (let i = 0; i < numTables; i++) {
    const tag = tags[i]!;
    const data = built.get(tag)!;
    out.u8(tag.charCodeAt(0));
    out.u8(tag.charCodeAt(1));
    out.u8(tag.charCodeAt(2));
    out.u8(tag.charCodeAt(3));
    out.u32(checksums.get(tag)!);
    out.u32(offsets[i]!);
    out.u32(data.length);
  }
  out.align();
  for (let i = 0; i < numTables; i++) {
    out.raw(built.get(tags[i]!)!);
    out.align(); // the directory promised 4-byte-aligned offsets
  }
  let sum = 0;
  for (const tag of tags) sum = (sum + checksums.get(tag)!) >>> 0;
  const directoryView = new DataView(
    out.bytes.buffer,
    out.bytes.byteOffset,
    out.position,
  );
  for (let word = 0; word < directorySize; word += 4)
    sum = (sum + directoryView.getUint32(word)) >>> 0;
  out.pokeU32(
    offsets[headIndex]! + headCheckSumAdjustmentAt,
    (0xb1b0afba - sum) >>> 0,
  );
  return out.take().slice();
}
