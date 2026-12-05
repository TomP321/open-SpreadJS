import { type TrueTypeFace, type TrueTypeFont } from './truetype.ts';
import { parseFontData } from './font-data.ts';

/** A font program handed to the manager: base64 text or raw bytes. */
export type PdfFontData = string | ArrayBuffer | ArrayBufferView;

/** The four faces of one registered family. */
export interface PdfFontFaces {
  normal?: PdfFontData;
  bold?: PdfFontData;
  italic?: PdfFontData;
  boldItalic?: PdfFontData;
}

type FaceRecord = Record<TrueTypeFace, TrueTypeFont | undefined>;

const FACES: TrueTypeFace[] = ['normal', 'bold', 'italic', 'boldItalic'];

const registry = new Map<string, FaceRecord>();

/** Registry key: trimmed, lower-cased family name. */
function familyKey(name: string): string {
  return String(name ?? '')
    .trim()
    .toLowerCase();
}

/** The family names of a CSS font-family list, quotes removed, in order. */
export function fontFamilies(cssFamily: string): string[] {
  const names: string[] = [];
  for (const part of String(cssFamily ?? '').split(',')) {
    const name = part.trim().replace(/^["']|["']$/g, '');
    if (name) names.push(name);
  }
  return names;
}

/** Pick the face of a registered family for bold/italic flags (nearest match). */
function pickFace(
  record: FaceRecord,
  bold: boolean,
  italic: boolean,
): TrueTypeFont | undefined {
  let order: TrueTypeFace[];
  switch (true) {
    case !!(bold && italic):
      order = ['boldItalic', 'bold', 'italic', 'normal'];
      break;
    case !!bold:
      order = ['bold', 'boldItalic', 'normal', 'italic'];
      break;
    case !!italic:
      order = ['italic', 'boldItalic', 'normal', 'bold'];
      break;
    default:
      order = ['normal', 'italic', 'bold', 'boldItalic'];
  }
  for (const face of order) if (record[face]) return record[face];
  return undefined;
}

/** The registered face for a CSS font-family list, or null. */
export function registeredFont(
  familyList: string,
  bold: boolean,
  italic: boolean,
): TrueTypeFont | null {
  for (const family of fontFamilies(familyList)) {
    const record = registry.get(familyKey(family));
    if (!record) continue;
    const face = pickFace(record, bold, italic);
    if (face) return face;
  }
  return null;
}

export function registerFont(name: string, font: PdfFontFaces): void {
  if (typeof name !== 'string' || !name.trim()) {
    throw new TypeError(
      'PDFFontsManager.registerFont: "name" must be a non-empty string.',
    );
  }
  if (!font || typeof font !== 'object') {
    throw new TypeError(
      'PDFFontsManager.registerFont: "font" must be an object with normal, bold, italic and/or boldItalic font data.',
    );
  }
  const record: FaceRecord = {
    normal: undefined,
    bold: undefined,
    italic: undefined,
    boldItalic: undefined,
  };
  let count = 0;
  for (const face of FACES) {
    const value = font[face];
    if (value === undefined || value === null || value === '') continue;
    record[face] = parseFontData(
      value,
      `PDFFontsManager.registerFont("${name}").${face}`,
    );
    count++;
  }
  if (!count) {
    throw new TypeError(
      'PDFFontsManager.registerFont: "font" must provide at least one of normal, bold, italic or boldItalic.',
    );
  }
  registry.set(familyKey(name), record);
}

export function clearFontRegistry(): void {
  registry.clear();
}
