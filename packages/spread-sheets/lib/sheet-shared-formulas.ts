/**
 * Shared-formula serialisation (trial JSON parity, TASK 75).
 *
 * The reference core coalesces formula cells that share the same *relative*
 * reference pattern when it serialises a sheet: every member cell stores
 * `{"si": n}` and the group (anchored at the top-left member) lives in the
 * sheet-level `sharedFormulas` record with its bounding box. Cells whose
 * formula cannot be parsed, array formulas and patterns used by a single cell
 * stay plain strings. `fromJSON` materialises the members back to concrete
 * formula text by translating the group's references to each cell position.
 */
export { expandSharedFormula } from './sheet-serialization/formula-translation.ts';
export { coalesceSharedFormulas } from './sheet-serialization/coalesce-formulas.ts';
