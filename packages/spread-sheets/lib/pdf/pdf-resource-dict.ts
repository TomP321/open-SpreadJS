import { PdfDict, PdfName } from './pdf-writer.ts';
import type { NamedRef } from './pdf-resource-types.ts';
import type { EmbeddedTrueTypeFont } from './pdf-embedded.ts';
import type { TrueTypeFont } from './truetype.ts';

export function resourceDictionary(
  fonts: Map<string, NamedRef>,
  embedded: Map<TrueTypeFont, EmbeddedTrueTypeFont>,
  images: Map<string, NamedRef>,
  states: Map<string, NamedRef>,
  shadings: Map<string, NamedRef>,
): PdfDict {
  const dict = new PdfDict();
  const group = (prefix: string, entries: Map<string, NamedRef>): void => {
    if (!entries.size) return;
    const child = new PdfDict();
    for (const entry of entries.values()) child.set(entry.name, entry.ref);
    dict.set(prefix, child);
  };
  if (fonts.size || embedded.size) {
    const child = new PdfDict();
    for (const entry of fonts.values()) child.set(entry.name, entry.ref);
    for (const entry of embedded.values())
      child.set(entry.alias.value, entry.type0Ref);
    dict.set('Font', child);
  }
  group('XObject', images);
  group('ExtGState', states);
  group('Shading', shadings);
  dict.set(
    'ProcSet',
    ['PDF', 'Text', 'ImageB', 'ImageC', 'ImageI'].map(
      (name) => new PdfName(name),
    ),
  );
  return dict;
}
