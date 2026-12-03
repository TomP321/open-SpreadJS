import { CalcError, BarcodeExValue, ErrorCodeValueMap, ImageExValue, SparklineExValue, isErrorString } from './calc/values.ts';
import { GeneralFormatter, dateToSerial, serialToDate } from './formatter.ts';
import { LineBorder, Style, getFont, parseFontParts, styleProperties } from './primitives.ts';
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
  // TASK 75 / TASK 144 (battery keys average/deleteSheetRows): inside `workbook.toJSON()` the
  // trial stores a cached calculation error as `{_code,_error,zYr:true}` (the `{_calcError,
  // _code}` identity belongs to `toJSON()` on the live object — `JSON.stringify(getValue())`),
  // not with our internal `{error}` property.
  if (value instanceof CalcError) return trialErrorJSON(value);
  // TASK 157: a `LineBorder` serializes through its own toJSON (the trial drops the default
  // `'black'` colour there, so `{style:1}` round-trips; see LineBorder in primitives.ts).
  if (value instanceof LineBorder) return value.toJSON();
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
    if (value instanceof CalcError) return trialErrorJSON(value);
    if (value instanceof LineBorder) {
      const json = value.toJSON();
      seen.set(value as object, json);
      return json;
    }
    if (t !== 'object') return value;
    const node = value as object;
    if (skip?.has(node)) return node;
    const hit = seen.get(node);
    if (hit !== undefined) return hit;
    if (Array.isArray(value)) {
      const out: unknown[] = [];
      seen.set(node, out);
      /* TASK 144 (battery `insertSheetColumns`: `columns.0` official=(missing) ours=null):
       * an UNSET slot stays a hole through the trial's `toJSON()` (its array reader keeps the
       * sparse shape; a real `null` member — e.g. from a loaded file — stays null). */
      for (let i = 0; i < value.length; i++) {
        const item = value[i];
        if (item === undefined) {
          if (out.length <= i) out.length = i + 1;
          continue;
        }
        out[i] = walk(item);
      }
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
    // TASK 144 (battery keys average/deleteSheetRows): the trial's workbook toJSON stores a
    // cached formula error as `{_code,_error,zYr:true}` — accept that spelling on load.
    if (typeof record._error === 'string' && isErrorString(record._error)) return new CalcError(record._error);
  }
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deserializeValue(v)]));
  return value;
}
/** The workbook-JSON identity the trial gives a cached error cell (TASK 144 battery). */
function trialErrorJSON(value: CalcError): { _code: number; _error: string; zYr: true } {
  return { _code: ErrorCodeValueMap[value.error] ?? 0, _error: value.error, zYr: true };
}
const STYLE_JSON_KEYS = [...styleProperties, 'quotePrefix'];

/**
 * TASK 141/145: content interning for `styleToJSON` (see the call site). One Map per serialisation
 * pass (keyed on that pass's style memo — the WeakMap object), mapping a style's flat CONTENT
 * fingerprint to the records built from it. TASK 145 replaces the fingerprint STRING (measured
 * ~15 % of a big toJSON pass: 200 k paste-clone styles each rebuilt a ~150-char concatenation)
 * with a numeric hash plus a canonical slot vector compared per bucket: the slot values read here
 * are the SAME slots the record loop below copies (so equal slots guarantee equal records — a
 * record's extra members are either derived from these slots deterministically or only exist when
 * `autoFormatter` carries an object, which marks the style as non-internable). A slot whose
 * serialized form is an object (borders, cell types…) also marks non-internable. Canonical triples
 * keep the old key's type identity (`3` and `'3'`, a raw string and a GeneralFormatter format
 * string, an explicit null and a missing slot never merge).
 */
const NULL_SLOT = Symbol('null-slot');
const NAN_SLOT = Symbol('nan-slot');
type StyleInternEntry = { slots: unknown[]; record: Record<string, unknown> };
const styleRecordInterns = new WeakMap<object, Map<number, StyleInternEntry[]>>();
const styleSlotSet = new Set<string>(STYLE_JSON_KEYS);
const slotCodes = new Map<string, number>();
let slotCodeNext = 1;
function slotCode(s: string): number {
  let c = slotCodes.get(s);
  if (c === undefined) slotCodes.set(s, (c = slotCodeNext++));
  return c;
}
/**
 * TASK 145: the old loop walked all ~45 STYLE_JSON_KEYS per style (a prototype stub-getter call
 * for every slot the style never touches — 9 M calls per 200 k paste-clone styles). `for-in`
 * visits exactly the style's own enumerable data slots (the `instanceProperties` stubs are
 * non-enumerable, so a style reads its ~8 assigned members only); names outside the JSON slot
 * list are ignored and the `font` prototype accessor stays out exactly like the enumerable check
 * did. Values are canonicalized identically, so equal-content styles still share one record.
 */
function canonicalizeStyleSlots(style: Style): unknown[] | null {
  const slots: unknown[] = [];
  for (const name in style) {
    if (!styleSlotSet.has(name)) continue;
    const v = (style as Record<string, unknown>)[name];
    if (v === undefined) continue;
    let tag: string;
    let value: unknown;
    if (v === null) {
      tag = 'N';
      value = NULL_SLOT;
    } else if (v instanceof GeneralFormatter) {
      tag = 'S';
      value = (v as GeneralFormatter).formatString();
    } else if (typeof v === 'object') {
      if (typeof (v as { toJSON?: unknown }).toJSON !== 'function') return null;
      const j = (v as { toJSON(): unknown }).toJSON();
      if (j === null) {
        tag = 'JN';
        value = NULL_SLOT;
      } else {
        const t = typeof j;
        if (t !== 'string' && t !== 'number' && t !== 'boolean') return null;
        tag = `J${t[0]}`;
        value = String(j);
      }
    } else {
      const type = typeof v;
      if (type !== 'string' && type !== 'number' && type !== 'boolean') return null;
      if (type === 'number' && (v as number) !== (v as number)) {
        tag = 'n';
        value = NAN_SLOT; // the old key string spelled NaN identically for every value
      } else {
        tag = type[0];
        value = v;
      }
    }
    slots.push(name, tag, value);
  }
  return slots;
}
function hashSlots(slots: unknown[]): number {
  let h = 2166136261;
  for (let i = 0; i < slots.length; i++) {
    const v = slots[i];
    if (i % 3 === 2) {
      if (typeof v === 'string') for (let j = 0; j < v.length; j++) h = (Math.imul(h ^ v.charCodeAt(j), 16777619)) >>> 0;
      else if (typeof v === 'number') h = (Math.imul(h ^ (v | 0), 16777619)) >>> 0;
      else if (typeof v === 'boolean') h = (Math.imul(h ^ (v ? 1 : 2), 16777619)) >>> 0;
      else h = (Math.imul(h ^ (v === NULL_SLOT ? 3 : v === NAN_SLOT ? 5 : 4), 16777619)) >>> 0;
    } else {
      h = (Math.imul(h ^ slotCode(String(v)), 16777619)) >>> 0;
    }
  }
  return h;
}
function sameSlots(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/**
 * TASK 145: load-side content interner (used by `worksheetFromJSON`). A JSON-parsed save tree
 * carries one style record OBJECT per cell even when the whole sheet shares a handful of variants;
 * the per-object identity WeakMap misses them all and `styleFromJSON` used to run once per cell.
 * The returned function canonicalizes the raw record (JSON values only: primitives, explicit null,
 * nested subtrees compared by their JSON text) into the same hash+bucket fingerprint scheme the
 * save-side style interner uses and hands out ONE `Style` instance per distinct content. Equal
 * content sharing is behaviour-invisible: every in-model style mutation goes through
 * copy-on-write (`_setStyleProperty` clones first).
 */
export function recordStyleInterner(identity: WeakMap<object, Style | string>): (record: object) => Style {
  const LOAD_NULL = Symbol('load-null');
  const buckets = new Map<number, { slots: unknown[]; style: Style }[]>();
  const scratch: unknown[] = [];
  // Slot names and tags come from a small repeating alphabet — intern them as numeric codes so the
  // per-record hash only walks the VALUE strings (character hashing the names again per record was
  // half the fingerprint cost).
  const codes = new Map<string, number>();
  let nextCode = 1;
  const codeFor = (s: string): number => {
    let c = codes.get(s);
    if (c === undefined) codes.set(s, (c = nextCode++));
    return c;
  };
  return (srcStyle: object): Style => {
    const shared = identity.get(srcStyle);
    if (shared !== undefined) return shared as Style;
    scratch.length = 0;
    let hash = 2166136261;
    const record = srcStyle as JsonRecord;
    // JSON records and Style instances both expose their content as own enumerable members and
    // nothing enumerable on their prototypes — a direct for-in matches `Object.keys` here without
    // allocating a key array per record (850 k of them in a big load).
    for (const name in record) {
      const v = record[name];
      if (v === undefined) continue;
      const t = typeof v;
      let tag: string;
      let value: unknown;
      if (v === null) {
        tag = 'N';
        value = LOAD_NULL;
      } else if (t === 'object') {
        tag = 'O';
        value = JSON.stringify(v);
      } else if (t === 'number' && v !== v) {
        tag = 'number';
        value = LOAD_NULL; // JSON can never hold NaN; a user-built tree may — merge them like null
      } else {
        tag = t;
        value = v;
      }
      scratch.push(name, tag, value);
      let c = codeFor(name);
      hash = (Math.imul(hash ^ c, 16777619)) >>> 0;
      c = codeFor(tag);
      hash = (Math.imul(hash ^ c, 16777619)) >>> 0;
      if (typeof value === 'string') for (let j = 0; j < value.length; j++) hash = (Math.imul(hash ^ value.charCodeAt(j), 16777619)) >>> 0;
      else if (typeof value === 'number') hash = (Math.imul(hash ^ (value | 0), 16777619)) >>> 0;
      else if (typeof value === 'boolean') hash = (Math.imul(hash ^ (value ? 1 : 2), 16777619)) >>> 0;
      else hash = (Math.imul(hash ^ 3, 16777619)) >>> 0;
    }
    const bucket = buckets.get(hash);
    if (bucket)
      for (const entry of bucket)
        if (sameSlots(entry.slots, scratch)) {
          identity.set(srcStyle, entry.style);
          return entry.style;
        }
    const style = styleFromJSON(srcStyle) as Style;
    if (bucket) bucket.push({ slots: scratch.slice(), style });
    else buckets.set(hash, [{ slots: scratch.slice(), style }]);
    identity.set(srcStyle, style);
    return style;
  };
}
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
  // TASK 141: styles with equal content (import clones, copyTo/paste clones) share ONE record —
  // the fingerprint is computed from the same slots the loop below copies, so an interned hit may
  // skip building the record entirely.
  let slots: unknown[] | undefined;
  let interns: Map<number, StyleInternEntry[]> | undefined;
  let internHash = 0;
  if (cache) {
    const canonical = canonicalizeStyleSlots(style);
    if (canonical !== null && canonical.length) {
      slots = canonical;
      internHash = hashSlots(canonical);
      interns = styleRecordInterns.get(cache);
      const bucket = interns?.get(internHash);
      if (bucket)
        for (const entry of bucket)
          if (sameSlots(entry.slots, canonical)) {
            cache.set(style, entry.record);
            return entry.record;
          }
    }
  }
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
  // TASK 138 (battery `e-type-*-commit`, Windows): the trial keeps the typed value's automatic
  // number format in its Style's private `_autoFormatter` slot (measured own keys `_id`,
  // `_autoFormatter`) and serializes it as `autoFormatter`: `{}` for a plain value,
  // `{"formatCached":"0%"}` for a typed `50%`. Loading keeps the round trip (either spelling).
  const autoFormatter = (style as { _autoFormatter?: unknown; autoFormatter?: unknown })._autoFormatter
    ?? (style as { autoFormatter?: unknown }).autoFormatter;
  if (autoFormatter !== undefined) result.autoFormatter = serializeValue(autoFormatter);
  // TASK 138 (battery `f-ctrl-b`/`e-type-*-commit`/`e-ctrl-d`, Windows): the trial's style
  // serializer writes the `name` and `fontForColumnWidth` MEMBERS of every style record it emits,
  // whether or not they carry a value (live probe of `toJSON()`: both are own keys whose value is
  // `undefined`, so `JSON.stringify` drops them while an `Object.keys` reader — or any consumer
  // that normalises `undefined` to `null` — sees them). A style with no content at all is still
  // skipped whole (probe: `setStyle(r, c, new Style())` leaves the cell record empty), so the
  // fillers are added only to a non-empty record.
  if (Object.keys(result).length) {
    if (!Object.hasOwn(result, 'name')) result.name = (style as { name?: unknown }).name;
    if (!Object.hasOwn(result, 'fontForColumnWidth'))
      result.fontForColumnWidth = (style as { fontForColumnWidth?: unknown }).fontForColumnWidth;
  }
  // TASK 136 (battery key ui-comment-date-copy): when the paste auto-format lives in the
  // AutoFormatter slot the trial serialises it there (`autoFormatter.formatCached`) and writes no
  // top-level `formatter` — ours keeps the runtime formatter for rendering and mirrors the record.
  const auto = result.autoFormatter as { formatCached?: string } | undefined;
  if (auto && typeof auto === 'object' && auto.formatCached !== undefined && result.formatter === auto.formatCached) delete result.formatter;
  // Trial (TASK 75 sweep): a serialized cellType carries no `name`/`fontForColumnWidth`
  // null-fillers.
  // TASK 79: `font` is a prototype accessor, so the own-enumerable loop above never sees it —
  // emit the shorthand like the trial's toJSON does whenever the style carries a font
  // (official-model.json's named style keeps both the composed `font` and the parsed parts).
  const shorthand = getFont(style);
  if (shorthand) result.font = serializeValue(shorthand);
  const font = parseFontParts(style.font)?.parts;
  if (font) {
    /* TASK 149 (ex/fc font-style-bold-ok, fc-font-size-abc-ok, official): only a style whose ONLY
     * font information is a shorthand needs its parsed parts materialized on export (the TASK 79
     * named-style rule). When the style already carries own long-hands the shorthand is just their
     * composition — re-parsing it would add members the trial never writes ("Bold" as fontStyle
     * must not materialize a fontWeight; a garbage fontSize "abcpt" must not materialize a
     * fontFamily). */
    const ownLonghand = ['fontStyle', 'fontWeight', 'fontSize', 'fontFamily'].some((key) => (style as Record<string, unknown>)[key] !== undefined);
    if (!ownLonghand) {
      if (font.fontStyle !== undefined && result.fontStyle === undefined) result.fontStyle = font.fontStyle;
      if (font.fontWeight !== undefined && result.fontWeight === undefined) result.fontWeight = font.fontWeight;
      if (font.fontSize !== undefined) result.fontSize ??= font.fontSize;
      if (font.fontFamily !== undefined) result.fontFamily ??= font.fontFamily;
    }
  }
  // TASK 136 (battery keys ui-cut-paste-follow/ui-cut-span): the trial carries an empty style
  // instance on cut-moved cells but never serialises it — an all-default style serialises to nothing.
  if (Object.keys(result).length === 0) {
    cache?.set(style, undefined as unknown as Record<string, unknown>);
    return undefined;
  }
  /* TASK 141 (performance regression check): import clones one Style per source record and
    * copyTo/paste clones one per cell, so a 200k-cell paste carries 200k distinct `Style` objects
    * whose CONTENTS collapse to a handful of variants. Pre-fix every object was serialised into
    * its own record and the io writer re-interned identical content per cell (profile
    * `.probe/t141/p-export2.cpuprofile`: styleToJSON 1.7 s + the io style-key path 1.4 s in the
    * paste state). With the content key computed above, equal-content styles share ONE record
    * object — later clones skip the record build entirely and the io writer's per-style-object xf
    * memo hits the shared instance. Behaviour is unchanged: an interned record serialises to
    * exactly the same JSON text as the record it replaces, and `styleFromJSON` re-materialises an
    * independent `Style` per record instance either way. */
  if (slots && cache) {
    if (!interns) styleRecordInterns.set(cache, (interns = new Map()));
    const bucket = interns.get(internHash);
    if (bucket) bucket.push({ slots, record: result });
    else interns.set(internHash, [{ slots, record: result }]);
  }
  cache?.set(style, result);
  return result;
}
export function styleFromJSON(value: unknown): Style | string {
  if (typeof value === 'string') return value;
  const record = object(value);
  // TASK 145 (profile `.probe/t145`): `Object.assign(new Style(), record)` writes every member
  // through the prototype stub accessor installed by `instanceProperties`, whose set body is a
  // `defineProperty` — millions of accessor calls per big load (a parsed JSON tree hands one
  // record object per cell to this function). The stub set is exactly the descriptor written
  // here, so storing the own slots directly is behaviour-identical (same key insertion order,
  // same descriptors); only `font` keeps the real accessor, whose setter parses the shorthand
  // and caches the raw value.
  const style = Object.create(Style.prototype) as Style & Record<string, unknown>;
  for (const key of Object.keys(record)) {
    if (key === 'font') {
      style.font = record.font;
      continue;
    }
    Object.defineProperty(style, key, { value: record[key], writable: true, enumerable: true, configurable: true });
  }
  // TASK 136 (battery key ui-comment-date-copy): an official record carrying the format only in
  // the AutoFormatter slot must still format the cell — mirror it into the runtime formatter.
  const auto = style.autoFormatter as { formatCached?: string } | undefined;
  if (auto && typeof auto === 'object' && auto.formatCached !== undefined && style.formatter === undefined) style.formatter = auto.formatCached;
  for (const key of ['borderLeft', 'borderRight', 'borderTop', 'borderBottom', 'diagonalDown', 'diagonalUp'])
    if (style[key]) {
      const border = object(style[key]);
      // TASK 157 (`.probe/t157/k1k-import.mjs`): the trial materialises every loaded border as a
      // `LineBorder` whose colour is the constructor default `'black'` — reading
      // `getStyle(r, c).borderBottom.color` on a `{"style":1}` record gives `'black'` on the trial.
      // The colour is not written back out: `LineBorder.toJSON` drops the default colour, which is
      // what keeps a gallery border (`{style:1}`) round-tripping unchanged (TASK 111).
      style[key] = new LineBorder(String(border.color ?? 'black'), Number(border.style ?? 0));
      if (border.level !== undefined) (style[key] as LineBorder).level = Number(border.level);
    }
  return style;
}
export function differences(actual: unknown, expected: unknown, path = '$'): string[] {
  if (Object.is(actual, expected)) return [];
  if (actual && expected && typeof actual === 'object' && typeof expected === 'object') {
    const a = object(actual),
      b = object(expected);
    /* TASK 144: SSJSON is the FILE format — a hole in a live array (`toJSON()` answers
     * `undefined`) serialises to `null` in the file, so against a parsed fixture the two
     * spellings are the SAME member. (The Designer battery compares LIVE objects on both
     * sides and keeps the distinction — there the trial really answers `undefined`.) */
    const read = (o: object, key: string): unknown =>
      Array.isArray(o) && !Object.hasOwn(o, key) ? null : (o as Record<string, unknown>)[key];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((key) =>
      differences(read(a, key), read(b, key), `${path}.${key}`),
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
