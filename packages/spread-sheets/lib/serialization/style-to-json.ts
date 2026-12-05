import type { Style } from '../primitives.ts';
import { canonicalizeStyleSlots } from './style-slots.ts';
import { hashSlots, sameSlots } from './style-hash.ts';
import { buildStyleRecord } from './style-record.ts';

interface StyleInternEntry {
  slots: unknown[];
  record: Record<string, unknown>;
}
const styleRecordInterns = new WeakMap<
  object,
  Map<number, StyleInternEntry[]>
>();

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
  const result = buildStyleRecord(style);
  // TASK 136 (battery keys ui-cut-paste-follow/ui-cut-span): the trial carries an empty style
  // instance on cut-moved cells but never serialises it — an all-default style serialises to nothing.
  if (Object.keys(result).length === 0) {
    // Preserve the existing undefined cache entry without widening the public WeakMap type.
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
