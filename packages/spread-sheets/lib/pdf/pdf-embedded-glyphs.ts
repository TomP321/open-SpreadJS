import { PdfHexString } from './pdf-writer.ts';

/** One `beginbfchar` block holds at most 100 entries. */
const BCHAR_CHUNK = 100;

export function widthsArray(used: Map<number, number>, advanceInEm: (glyph: number) => number): (number | number[])[] {
    const glyphs = [...used.keys()].filter((glyph) => glyph !== 0).sort((a, b) => a - b);
    const items: (number | number[])[] = [];
    let index = 0;
    while (index < glyphs.length) {
      const start = glyphs[index]!;
      let end = index;
      while (end + 1 < glyphs.length && glyphs[end + 1] === glyphs[end]! + 1) end++;
      const widths: number[] = [];
      for (let i = start; i <= glyphs[end]!; i++) widths.push(advanceInEm(i));
      items.push(start, widths);
      index = end + 1;
    }
    return items;
}

export function toUnicodeCMap(used: Map<number, number>): Uint8Array {
    const entries = [...used.entries()]
      .filter(([glyph, code]) => glyph !== 0 && code !== 0)
      .sort((a, b) => a[0] - b[0]);
    const lines: string[] = [
      '/CIDInit /ProcSet findresource begin',
      '12 dict begin',
      'begincmap',
      '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
      '/CMapName /Adobe-Identity-UCS def',
      '/CMapType 2 def',
      '1 begincodespacerange',
      '<0000> <FFFF>',
      'endcodespacerange',
    ];
    const hex = (value: number, width: number): string => value.toString(16).toUpperCase().padStart(width, '0');
    const unicode = (code: number): string => {
      if (code <= 0xffff) return `<${hex(code, 4)}>`;
      // Supplementary code point: its UTF-16 surrogate pair.
      const offset = code - 0x10000;
      return `<${hex(0xd800 + (offset >> 10), 4)}${hex(0xdc00 + (offset & 0x3ff), 4)}>`;
    };
    for (let from = 0; from < entries.length; from += BCHAR_CHUNK) {
      const chunk = entries.slice(from, from + BCHAR_CHUNK);
      lines.push(`${chunk.length} beginbfchar`);
      for (const [glyph, code] of chunk) lines.push(`<${hex(glyph, 4)}> ${unicode(code)}`);
      lines.push('endbfchar');
    }
    lines.push('endcmap', 'CMapName currentdict /CMap defineresource pop', 'end', 'end');
    return new TextEncoder().encode(lines.join('\n'));
}

/** Encode text as glyph-id hex using the font record lookup. */
export function encodeGlyphs(text: string, glyphOf: (code: number, missing?: number[]) => number, missing?: number[]): PdfHexString {
  const bytes = new Uint8Array(text.length * 2 + 2);
  let used = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.codePointAt(i)!;
    if (code > 0xffff) i++;
    const glyph = glyphOf(code, missing);
    bytes[used++] = (glyph >> 8) & 0xff;
    bytes[used++] = glyph & 0xff;
  }
  return new PdfHexString(bytes.subarray(0, used));
}
