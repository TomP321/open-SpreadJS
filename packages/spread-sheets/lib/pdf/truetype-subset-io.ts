/** sfnt table tags, as 4-character strings. */
export const TAG_GLYF = 'glyf';
export const TAG_HEAD = 'head';
export const TAG_HHEA = 'hhea';
export const TAG_HMTX = 'hmtx';
export const TAG_LOCA = 'loca';
export const TAG_MAXP = 'maxp';
/** Optional instruction tables, copied byte-for-byte when present. */
export const OPTIONAL_TABLES = ['cvt ', 'fpgm', 'prep'];

export interface TableRef {
  offset: number;
  length: number;
}

export function readU16(view: DataView, at: number): number {
  return view.getUint16(at);
}
export function readI16(view: DataView, at: number): number {
  return view.getInt16(at);
}
export function readU32(view: DataView, at: number): number {
  return view.getUint32(at);
}

export class Writer {
  readonly bytes: Uint8Array;
  private readonly view: DataView;
  private at = 0;
  constructor(capacity: number) {
    this.bytes = new Uint8Array(capacity);
    this.view = new DataView(this.bytes.buffer);
  }
  u8(value: number): void {
    this.view.setUint8(this.at, value & 0xff);
    this.at += 1;
  }
  u16(value: number): void {
    this.view.setUint16(this.at, value & 0xffff);
    this.at += 2;
  }
  u32(value: number): void {
    this.view.setUint32(this.at, value >>> 0);
    this.at += 4;
  }
  i16(value: number): void {
    this.view.setInt16(this.at, value | 0);
    this.at += 2;
  }
  raw(data: Uint8Array): void {
    this.bytes.set(data, this.at);
    this.at += data.length;
  }
  /** Zero-pad to a 4-byte boundary. */
  align(): void {
    while (this.at % 4 !== 0) this.u8(0);
  }
  get position(): number {
    return this.at;
  }
  /** The bytes written so far. */
  take(): Uint8Array {
    return this.bytes.subarray(0, this.at);
  }
  /** Overwrite an already-written u32 (the `head.checkSumAdjustment`). */
  pokeU32(at: number, value: number): void {
    this.view.setUint32(at, value >>> 0);
  }
}

/** Checksum of `bytes`, summed as big-endian u32 words with zero padding. */
export function checksum(bytes: Uint8Array): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let sum = 0;
  const words = bytes.length >>> 2;
  for (let i = 0; i < words; i++) sum = (sum + view.getUint32(i * 4)) >>> 0;
  let tail = 0;
  for (let i = words * 4; i < bytes.length; i++) tail = (tail << 8) | bytes[i]!;
  tail <<= (4 - (bytes.length & 3)) * 8;
  return (sum + (tail >>> 0)) >>> 0;
}

/** Locate the sfnt offset (following a `ttcf` header) and its table directory. */
export function readDirectory(bytes: Uint8Array): Map<string, TableRef> {
  if (bytes.length < 12)
    throw new Error('the font data is too short to be a TrueType font');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const flavor = readU32(view, 0);
  let sfnt = 0;
  if (flavor === 0x74746366 /* ttcf */) {
    if (bytes.length < 16 || readU32(view, 8) < 1)
      throw new Error('bad TrueType collection header');
    sfnt = readU32(view, 12);
  } else if (flavor !== 0x00010000 && flavor !== 0x74727565 /* true */) {
    throw new Error('not a TrueType sfnt');
  }
  const numTables = readU16(view, sfnt + 4);
  const tables = new Map<string, TableRef>();
  for (let i = 0; i < numTables; i++) {
    const entry = sfnt + 12 + i * 16;
    if (entry + 16 > bytes.length)
      throw new Error('the sfnt table directory is truncated');
    const tag = String.fromCharCode(
      bytes[entry]!,
      bytes[entry + 1]!,
      bytes[entry + 2]!,
      bytes[entry + 3]!,
    );
    const offset = readU32(view, entry + 8);
    const length = readU32(view, entry + 12);
    if (offset + length > bytes.length)
      throw new Error(`table ${tag} is out of range`);
    if (!tables.has(tag)) tables.set(tag, { offset, length });
  }
  return tables;
}
