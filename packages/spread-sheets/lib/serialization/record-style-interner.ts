import type { Style } from '../primitives.ts';
import type { JsonRecord } from './json-record.ts';
import { sameSlots } from './style-hash.ts';
import { styleFromJSON } from './style-from-json.ts';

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
export function recordStyleInterner(
  identity: WeakMap<object, Style | string>,
): (record: object) => Style {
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
    // The object-record cache holds materialized Style instances; string styles bypass it.
    if (shared !== undefined) return shared as Style;
    scratch.length = 0;
    let hash = 2166136261;
    // The caller supplies an enumerable style record, indexed by its serialized slot names.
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
      switch (true) {
        case v === null:
          tag = 'N';
          value = LOAD_NULL;
          break;
        case t === 'object':
          tag = 'O';
          value = JSON.stringify(v);
          break;
        case t === 'number' && v !== v:
          tag = 'number';
          value = LOAD_NULL; // JSON can never hold NaN; a user-built tree may — merge them like null
          break;
        default:
          tag = t;
          value = v;
      }
      scratch.push(name, tag, value);
      let c = codeFor(name);
      hash = Math.imul(hash ^ c, 16777619) >>> 0;
      c = codeFor(tag);
      hash = Math.imul(hash ^ c, 16777619) >>> 0;
      switch (typeof value) {
        case 'string':
          for (let j = 0; j < value.length; j++)
            hash = Math.imul(hash ^ value.charCodeAt(j), 16777619) >>> 0;
          break;
        case 'number':
          hash = Math.imul(hash ^ (value | 0), 16777619) >>> 0;
          break;
        case 'boolean':
          hash = Math.imul(hash ^ (value ? 1 : 2), 16777619) >>> 0;
          break;
        default:
          hash = Math.imul(hash ^ 3, 16777619) >>> 0;
      }
    }
    const bucket = buckets.get(hash);
    if (bucket)
      for (const entry of bucket)
        if (sameSlots(entry.slots, scratch)) {
          identity.set(srcStyle, entry.style);
          return entry.style;
        }
    // Object input cannot select the named-style string branch of styleFromJSON.
    const style = styleFromJSON(srcStyle) as Style;
    if (bucket) bucket.push({ slots: scratch.slice(), style });
    else buckets.set(hash, [{ slots: scratch.slice(), style }]);
    identity.set(srcStyle, style);
    return style;
  };
}
