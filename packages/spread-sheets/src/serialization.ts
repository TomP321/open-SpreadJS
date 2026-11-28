import { CalcError, BarcodeExValue, ErrorCodeValueMap, ImageExValue, SparklineExValue, isErrorString } from './calc/values.js';
import { GeneralFormatter, dateToSerial, serialToDate } from './formatter.js';
import { LineBorder, Style, getFont, parseFontParts, styleProperties } from './primitives.js';
export type JsonRecord = Record<string, unknown>;
export function object(value: unknown): JsonRecord {
  return value && typeof value === 'object' ? (value as JsonRecord) : {};
}
export function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}
export function serializeValue(value: unknown): unknown {
  // TASK 119: primitives are the overwhelming majority of cell values — return them without
  // touching Array.isArray/Object checks (the big-workbook export profile showed 17% here).
  const t = typeof value;
  if (t === 'string' || t === 'number' || t === 'boolean' || value === null || value === undefined) return value;
  if (value instanceof Date) return `/OADate(${dateToSerial(value)})/`;
  // TASK 75: a cached calculation error serialises with the trial's error identity
  // (`{_calcError, _code}`), not with our internal `{error}` property.
  if (value instanceof CalcError)
    return { _calcError: value.error, _code: ErrorCodeValueMap[value.error] ?? 0 };
  if (Array.isArray(value))
    return Array.from(value, (item) => serializeValue(item === undefined ? null : item));
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, serializeValue(v)]),
    );
  return value;
}
/**
 * TASK 119: `serializeValue` for a whole workbook/sheet tree, with one twist: structurally
 * identical SUBTREES seen by reference (shared style records of a big sheet) are translated once
 * and handed out shared, and each object node is visited exactly once. The plain recursive
 * version re-built the entire 1M-cell JSON after the cell loop had already serialised it,
 * doubling the export cost and dissolving the shared records into fresh clones.
 *
 * `skip` lists subtrees (a few per call: a sheet's cell table, a whole sheet JSON) whose
 * producer already ran the value serialiser over them. Visiting them again costs a full
 * 1M-node walk per big-workbook export (`walk` was 28 % of the export profile) without
 * changing the result, so the walk stops at them and hands them out as they are. A global
 * marker set is NOT an option here: V8's WeakSet goes quadratic once it holds a million
 * entries — measured in `.probe/t119` (52 s of a 78 s run in `WeakSet.add`).
 */
export function serializeValueShared(root: unknown, skip?: Set<object>): unknown {
  const seen = new WeakMap<object, unknown>();
  const walk = (value: unknown): unknown => {
    if (value === null || value === undefined) return value;
    const t = typeof value;
    if (t === 'string' || t === 'number' || t === 'boolean') return value;
    if (value instanceof Date) return `/OADate(${dateToSerial(value)})/`;
    if (value instanceof CalcError)
      return { _calcError: value.error, _code: ErrorCodeValueMap[value.error] ?? 0 };
    if (t !== 'object') return value;
    const node = value as object;
    if (skip?.has(node)) return node;
    const hit = seen.get(node);
    if (hit !== undefined) return hit;
    if (Array.isArray(value)) {
      const out: unknown[] = [];
      seen.set(node, out);
      for (let i = 0; i < value.length; i++) out.push(walk(value[i] === undefined ? null : value[i]));
      return out;
    }
    const out: Record<string, unknown> = {};
    seen.set(node, out);
    for (const [k, v] of Object.entries(value as Record<string, unknown>))
      if (v !== undefined) out[k] = walk(v);
    return out;
  };
  return walk(root);
}
export function deserializeValue(value: unknown): unknown {
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) return value;
  if (typeof value === 'string') {
    // TASK 119: fast path — only the '/OADate(…)' marker needs the regex; a character scan keeps
    // plain text (the overwhelming majority of stored values) off the matcher entirely.
    if (value.charCodeAt(0) !== 47 || value.charCodeAt(1) !== 79) return value;   // not "/O…"
    if (!value.startsWith('/OADate(')) return value;
    const date = /^\/OADate\((-?[\d.]+)\)\/$/.exec(value);
    return date ? serialToDate(Number(date[1])) : value;
  }
  if (Array.isArray(value)) return value.map(deserializeValue);
  if (value && typeof value === 'object') {
    const record = value as JsonRecord;
    if (record.typeName === 'SparklineExValue' && typeof record.name === 'string') {
      const payload = object(deserializeValue(record.value));
      // TASK 46: the trial stores barcode results as `SparklineExValue` records flagged
      // `isBarcode`; a stored `BarcodeExValue` type name is still accepted (older files).
      if (payload.isBarcode === true) return new BarcodeExValue(record.name, payload);
      return new SparklineExValue(record.name, payload);
    }
    if (record.typeName === 'BarcodeExValue' && typeof record.name === 'string') return new BarcodeExValue(record.name, object(deserializeValue(record.value)));
    if (record.typeName === 'ImageExValue') return new ImageExValue(object(deserializeValue(record.value)));
    if (typeof record._calcError === 'string' && isErrorString(record._calcError)) return new CalcError(record._calcError);
    if (typeof record.error === 'string' && isErrorString(record.error)) return new CalcError(record.error);
  }
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deserializeValue(v)]));
  return value;
}
const STYLE_JSON_KEYS = [...styleProperties, 'quotePrefix'];
/**
 * TASK 119: `cache` is a per-serialisation-pass memo. A big sheet hands the SAME `Style` objects
 * to a million cells and every one of them used to rebuild an identical record (12 % of the export
 * profile); the record is then handed out shared, exactly like the cell nodes `worksheetToJSON`
 * builds. The cache is deliberately NOT module-global: a caller that mutates a live `Style`
 * (`getNamedStyles()[0].foreColor = 'red'`) and serialises again must see the new value.
 */
export function styleToJSON(
  style: Style | string | null | undefined,
  cache?: WeakMap<object, Record<string, unknown>>,
): unknown {
  if (!style || typeof style === 'string') return style;
  const memo = cache?.get(style);
  if (memo !== undefined) return memo;
  const result: Record<string, unknown> = {};
  // TASK 119: hoisted key list + primitive short-circuit (serializeValue's recursion costs a lot
  // when it runs once per style member per cell in a 1M-cell export).
  for (const key of STYLE_JSON_KEYS) {
    const v = style[key];
    if (Object.prototype.propertyIsEnumerable.call(style, key) && v !== undefined)
      result[key] =
        v instanceof GeneralFormatter
          ? (v as GeneralFormatter).formatString()
          : v && typeof v === 'object' && typeof (v as { toJSON?: unknown }).toJSON === 'function'
            ? (v as { toJSON(): unknown }).toJSON()
            : v && typeof v === 'object'
              ? serializeValue(v)
              : v;
  }
  // Trial (TASK 75 sweep): a serialized cellType carries no `name`/`fontForColumnWidth`
  // null-fillers.
  // TASK 79: `font` is a prototype accessor, so the own-enumerable loop above never sees it —
  // emit the shorthand like the trial's toJSON does whenever the style carries a font
  // (official-model.json's named style keeps both the composed `font` and the parsed parts).
  const shorthand = getFont(style);
  if (shorthand !== undefined) result.font = serializeValue(shorthand);
  const font = parseFontParts(style.font)?.parts;
  if (font) {
    if (font.fontStyle !== undefined && result.fontStyle === undefined) result.fontStyle = font.fontStyle;
    if (font.fontWeight !== undefined && result.fontWeight === undefined) result.fontWeight = font.fontWeight;
    if (font.fontSize !== undefined) result.fontSize ??= font.fontSize;
    if (font.fontFamily !== undefined) result.fontFamily ??= font.fontFamily;
  }
  cache?.set(style, result);
  return result;
}
export function styleFromJSON(value: unknown): Style | string {
  if (typeof value === 'string') return value;
  const style = Object.assign(new Style(), object(value));
  for (const key of ['borderLeft', 'borderRight', 'borderTop', 'borderBottom', 'diagonalDown', 'diagonalUp'])
    if (style[key]) {
      const border = object(style[key]);
      const line = new LineBorder(String(border.color ?? 'black'), Number(border.style ?? 0));
      // TASK 111: the trial stores gallery-style borders without a color ({style:1}); keep the
      // absence so the style round-trips unchanged (the renderer draws missing color as black).
      if (border.color === undefined) (line as unknown as { color?: string }).color = undefined;
      style[key] = line;
    }
  return style;
}
export function differences(actual: unknown, expected: unknown, path = '$'): string[] {
  if (Object.is(actual, expected)) return [];
  if (actual && expected && typeof actual === 'object' && typeof expected === 'object') {
    const a = object(actual),
      b = object(expected);
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((key) =>
      differences(a[key], b[key], `${path}.${key}`),
    );
  }
  return [`${path}: ${JSON.stringify(actual)} != ${JSON.stringify(expected)}`];
}
/** Recursively omit option defaults, preserving unknown user options. */
export function optionDifferences(options: JsonRecord, defaults: JsonRecord): JsonRecord {
  const result: JsonRecord = {};
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined) continue;
    if (value && defaults[key] && typeof value === 'object' && !Array.isArray(value)) {
      const diff = optionDifferences(object(value), object(defaults[key]));
      if (Object.keys(diff).length) result[key] = diff;
    } else if (JSON.stringify(value) !== JSON.stringify(defaults[key])) result[key] = serializeValue(value);
  }
  return result;
}
export function mergeOptions(target: JsonRecord, source: JsonRecord): void {
  for (const [key, value] of Object.entries(source)) {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      target[key] &&
      typeof target[key] === 'object'
    )
      mergeOptions(object(target[key]), object(value));
    else target[key] = deserializeValue(value);
  }
}
