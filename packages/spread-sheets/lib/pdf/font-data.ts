import { parseTrueTypeFont, type TrueTypeFont } from './truetype.ts';

const BASE64_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decode a base64 string (tolerating a `data:...;base64,` prefix) into bytes. */
export function decodeBase64Font(text: string): Uint8Array | null {
  let body = String(text).trim();
  const dataUrl = /^data:[^;]*;base64,/i.exec(body);
  if (dataUrl) body = body.slice(dataUrl[0].length);
  body = body.replace(/\s+/g, '');
  if (!body || body.length % 4 !== 0) return null;
  let padding = 0;
  if (body.endsWith('==')) padding = 2;
  else if (body.endsWith('=')) padding = 1;
  const bytes = new Uint8Array((body.length / 4) * 3 - padding);
  let at = 0;
  for (let i = 0; i < body.length; i += 4) {
    let chunk = 0;
    for (let j = 0; j < 4; j++) {
      const symbol = body[i + j]!;
      const value = symbol === '=' ? 0 : BASE64_ALPHABET.indexOf(symbol);
      if (value < 0) return null;
      chunk = (chunk << 6) | value;
    }
    bytes[at++] = (chunk >> 16) & 0xff;
    if (at < bytes.length) bytes[at++] = (chunk >> 8) & 0xff;
    if (at < bytes.length) bytes[at++] = chunk & 0xff;
  }
  return bytes;
}

/** True when the bytes start with an sfnt flavour the parser recognises. */
function looksLikeFont(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  const flavor =
    ((bytes[0]! << 24) | (bytes[1]! << 16) | (bytes[2]! << 8) | bytes[3]!) >>>
    0;
  return (
    flavor === 0x00010000 ||
    flavor === 0x74727565 /* true */ ||
    flavor === 0x74746366 /* ttcf */ ||
    flavor === 0x4f54544f
  ); /* OTTO: recognised here, rejected by the parser */
}

/** Coerce one face/fallback value to font bytes; null when it is not bytes-like. */
export function toFontBytes(value: unknown): Uint8Array | null {
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (ArrayBuffer.isView(value))
    return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (typeof value === 'string') {
    const bytes = decodeBase64Font(value);
    return bytes && looksLikeFont(bytes) ? bytes : null;
  }
  return null;
}

/** Parsed faces cached by content, so the same bytes never parse/embed twice. */
const parseCache = new Map<string, TrueTypeFont>();

function contentKey(bytes: Uint8Array): string {
  // FNV-1a over the whole program; cheap enough for font-sized inputs.
  let h1 = 0x811c9dc5;
  let h2 = 0x059c9d7f;
  for (let i = 0; i < bytes.length; i++) {
    h1 = Math.imul(h1 ^ bytes[i]!, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + bytes[i]!, 0x85ebca6b) >>> 0;
  }
  return `${bytes.length}:${h1.toString(16)}:${h2.toString(16)}`;
}

export function parseFontData(value: unknown, describe: string): TrueTypeFont {
  if (typeof value === 'string' && !value.trim())
    throw new TypeError(`${describe} is empty.`);
  const bytes = toFontBytes(value);
  if (!bytes)
    throw new TypeError(
      `${describe} must be a base64 string or ArrayBuffer of a TrueType font.`,
    );
  const key = contentKey(bytes);
  const cached = parseCache.get(key);
  if (cached) return cached;
  let font: TrueTypeFont;
  try {
    font = parseTrueTypeFont(bytes);
  } catch (error) {
    throw new TypeError(
      `${describe} could not be parsed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  parseCache.set(key, font);
  return font;
}
