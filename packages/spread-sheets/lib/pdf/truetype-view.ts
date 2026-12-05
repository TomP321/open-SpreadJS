/** A table located in the sfnt table directory. */
export interface TableRef {
  offset: number;
  length: number;
}

export function tagValue(tag: string): number {
  return (
    ((tag.charCodeAt(0) << 24) |
      (tag.charCodeAt(1) << 16) |
      (tag.charCodeAt(2) << 8) |
      tag.charCodeAt(3)) >>>
    0
  );
}

export const TAG_HEAD = tagValue('head');
export const TAG_HHEA = tagValue('hhea');
export const TAG_HMTX = tagValue('hmtx');
export const TAG_MAXP = tagValue('maxp');
export const TAG_OS2 = tagValue('OS/2');
export const TAG_POST = tagValue('post');
export const TAG_NAME = tagValue('name');
export const TAG_CMAP = tagValue('cmap');

/** Read big-endian numbers from the font bytes. */
export class FontView {
  private readonly view: DataView;
  constructor(readonly bytes: Uint8Array) {
    this.view = new DataView(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    );
  }
  u8(offset: number): number {
    return this.view.getUint8(offset);
  }
  u16(offset: number): number {
    return this.view.getUint16(offset);
  }
  i16(offset: number): number {
    return this.view.getInt16(offset);
  }
  u32(offset: number): number {
    return this.view.getUint32(offset);
  }
  i32(offset: number): number {
    return this.view.getInt32(offset);
  }
  /** 16.16 fixed-point (the `post.italicAngle` format). */
  fixed(offset: number): number {
    return this.view.getInt32(offset) / 65536;
  }
  /** UTF-16BE string of `length` bytes at `offset`. */
  utf16(offset: number, length: number): string {
    let text = '';
    for (let i = 0; i + 1 < length; i += 2)
      text += String.fromCharCode(this.view.getUint16(offset + i));
    return text;
  }
  /** Mac Roman approximation of a `name` string (Latin-1 for the printable range). */
  latin1(offset: number, length: number): string {
    let text = '';
    for (let i = 0; i < length; i++)
      text += String.fromCharCode(this.view.getUint8(offset + i));
    return text;
  }
}
