/**
 * Ordered mutable collection used by Gantt style rules.
 *
 * Trial parity (TASK 54 probe `.probe/t54/`, steps `t54-gantt`/`t54-coll`, cases
 * `collection:surface` and `coll:shape`; trial values recorded in docs/STATUS.md):
 * - `length` is a NON-ENUMERABLE ACCESSOR ON THE PROTOTYPE (`own` has no `length`, the
 *   prototype descriptor is `{get:true}`), and it reports a NUMBER — `collection.length()`
 *   throws `collection.length is not a function` in the trial;
 * - the instance mirrors NOTHING: `collection[0]` is undefined and `Array.from(collection)`
 *   only works through the array-like protocol, so it yields `length` UNDEFINED entries;
 * - spread stays broken (no `Symbol.iterator` in either runtime);
 * - `all()` returns the live internal array (the same object on every call) and direct
 *   mutations of it keep `length` correct.
 * The published type keeps `length` callable (`(() => number) & number`) so TypeScript code
 * written against the official `length(): number` declaration still compiles, exactly like the
 * trial type does while its runtime throws.
 */
export type CollectionLength = number & (() => number);

/** Mutable ordered collection of style rules. Use the numeric length and all(), not length() or array indexing. */
export class Collection<T> {
  private items: T[];

  constructor(items: T[] = []) { this.items = items; }

  /** Trial-measured accessor; the callable intersection cannot express the numeric runtime value. */
  get length(): CollectionLength { return this.items.length as unknown as CollectionLength; }

  add(item: T): void { this.items.push(item); }
  /** Returns the live backing array, not a snapshot. */
  all(): T[] { return this.items; }
  clear(): void { this.items.length = 0; }
  getIndexByItem(item: T): number { return this.items.indexOf(item); }
  getItemAt(index: number): T { return this.items[index]; }
  /** Looks up the first item with this name; returns null if none matches. */
  getRule(name: string): T | null {
    // The generic collection is unconstrained; name lookup also tolerates nullish entries.
    return this.items.find(item => (item as { name?: string } | null | undefined)?.name === name) ?? null;
  }
  insert(index: number, item: T): void { this.items.splice(index, 0, item); }
  /** Removes by identity; pass only existing items (a missing item removes the last entry). */
  remove(item: T): void { this.items.splice(this.items.indexOf(item), 1); }
  removeAt(index: number): void { this.items.splice(index, 1); }
  setItemAt(index: number, item: T): void { this.items[index] = item; }
}
