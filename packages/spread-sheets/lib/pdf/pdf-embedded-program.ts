import { subsetFontTag, subsetTrueTypeFont } from './truetype-subset.ts';
import { type TrueTypeFont } from './truetype.ts';

  /**
   * The program to embed: a subset over the glyphs used by this document
   * (Task 22), or the whole font when subsetting is impossible or would not
   * actually save bytes. The subset name carries the `ABCDEF+` tag.
   */
export function embeddableProgram(font: TrueTypeFont, used: Map<number, number>): { bytes: Uint8Array; name: string } {
    const glyphs = [...new Set(used.keys())].sort((a, b) => a - b);
    let subset: Uint8Array | null = null;
    try {
      subset = subsetTrueTypeFont(font, glyphs);
    } catch {
      subset = null;
    }
    if (subset && subset.length < font.bytes.length) {
      return { bytes: subset, name: `${subsetFontTag(font.postScriptName, glyphs)}+${font.postScriptName}` };
    }
    return { bytes: font.bytes, name: font.postScriptName };
}
