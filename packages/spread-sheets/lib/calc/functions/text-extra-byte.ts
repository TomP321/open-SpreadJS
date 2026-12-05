function isDoubleByte(codePoint: number): boolean {
  return codePoint > 0xff;
}

export function byteLength(text: string): number {
  let length = 0;
  for (const char of text) length += isDoubleByte(char.codePointAt(0)!) ? 2 : 1;
  return length;
}

export function byteSliceLeft(text: string, count: number): string {
  if (count <= 0) return '';
  let result = '';
  let bytes = 0;
  for (const char of text) {
    const size = isDoubleByte(char.codePointAt(0)!) ? 2 : 1;
    if (bytes + size > count) break;
    bytes += size;
    result += char;
  }
  return result;
}

export function byteSliceRight(text: string, count: number): string {
  if (count <= 0) return '';
  let result = '';
  let bytes = 0;
  const chars = [...text];
  for (let index = chars.length - 1; index >= 0; index--) {
    const char = chars[index]!;
    const size = isDoubleByte(char.codePointAt(0)!) ? 2 : 1;
    if (bytes + size > count) break;
    bytes += size;
    result = char + result;
  }
  return result;
}

export function byteSliceMid(
  text: string,
  start: number,
  count: number,
): string {
  const chars = [...text];
  let bytes = 0;
  let result = '';
  let taken = 0;
  for (let index = 0; index < chars.length; index++) {
    const char = chars[index]!;
    const size = isDoubleByte(char.codePointAt(0)!) ? 2 : 1;
    const position = bytes + 1;
    const end = bytes + size;
    if (position >= start && end <= start + count - 1 && taken < count) {
      // Only include whole characters that fit entirely in the window.
    }
    if (position >= start && end < start + count) {
      result += char;
      taken += size;
    }
    bytes = end;
  }
  return result;
}
