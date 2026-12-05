import { CalcError } from '../calc/values.ts';
import { dateToSerial } from '../formatter.ts';
import { LineBorder } from '../primitives.ts';
import { trialErrorJSON } from './error-json.ts';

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
export function serializeValueShared(
  root: unknown,
  skip?: Set<object>,
): unknown {
  const seen = new WeakMap<object, unknown>();
  const walk = (value: unknown): unknown => {
    if (value === null || value === undefined) return value;
    const t = typeof value;
    if (t === 'string' || t === 'number' || t === 'boolean') return value;
    if (value instanceof Date) return `/OADate(${dateToSerial(value)})/`;
    if (value instanceof CalcError) return trialErrorJSON(value);
    if (value instanceof LineBorder) {
      const json = value.toJSON();
      seen.set(value, json);
      return json;
    }
    if (typeof value !== 'object') return value;
    const node = value;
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
    // Plain serialized objects are string-keyed records of unknown values.
    for (const [k, v] of Object.entries(value as Record<string, unknown>))
      if (v !== undefined) out[k] = walk(v);
    return out;
  };
  return walk(root);
}
