import { GeneralFormatter } from '../formatter.ts';
import type { Style } from '../primitives.ts';
import { STYLE_JSON_KEYS } from './style-keys.ts';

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
export const NULL_SLOT = Symbol('null-slot');
export const NAN_SLOT = Symbol('nan-slot');
const styleSlotSet = new Set<string>(STYLE_JSON_KEYS);
/**
 * TASK 145: the old loop walked all ~45 STYLE_JSON_KEYS per style (a prototype stub-getter call
 * for every slot the style never touches — 9 M calls per 200 k paste-clone styles). `for-in`
 * visits exactly the style's own enumerable data slots (the `instanceProperties` stubs are
 * non-enumerable, so a style reads its ~8 assigned members only); names outside the JSON slot
 * list are ignored and the `font` prototype accessor stays out exactly like the enumerable check
 * did. Values are canonicalized identically, so equal-content styles still share one record.
 */
export function canonicalizeStyleSlots(style: Style): unknown[] | null {
  const slots: unknown[] = [];
  for (const name in style) {
    if (!styleSlotSet.has(name)) continue;
    const v = style[name];
    if (v === undefined) continue;
    let tag: string;
    let value: unknown;
    switch (true) {
      case v === null:
        tag = 'N';
        value = NULL_SLOT;
        break;
      case v instanceof GeneralFormatter:
        tag = 'S';
        value = v.formatString();
        break;
      case typeof v === 'object': {
        // A slot may implement toJSON structurally, without a shared interface.
        const serializable = v as { toJSON?: () => unknown };
        if (typeof serializable.toJSON !== 'function') return null;
        const j = serializable.toJSON();
        if (j === null) {
          tag = 'JN';
          value = NULL_SLOT;
        } else {
          const t = typeof j;
          if (t !== 'string' && t !== 'number' && t !== 'boolean') return null;
          tag = `J${t[0]}`;
          value = String(j);
        }
        break;
      }
      default: {
        const type = typeof v;
        if (type !== 'string' && type !== 'number' && type !== 'boolean')
          return null;
        if (type === 'number' && v !== v) {
          tag = 'n';
          value = NAN_SLOT; // the old key string spelled NaN identically for every value
        } else {
          tag = type[0];
          value = v;
        }
      }
    }
    slots.push(name, tag, value);
  }
  return slots;
}
