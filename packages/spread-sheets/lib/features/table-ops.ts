/**
 * Structural and serialization operations of `Tables` (`Table` class):
 * attach, resize, shift, banded style resolution and SSJSON import/export.
 * Bodies moved out of `features/tables.ts` unchanged (`this` renamed to the
 * `table` parameter); the class keeps thin delegating methods.
 */

export { _attach, _resize } from './table-structure-ops.ts';
export { _shift } from './table-shift.ts';
export { _styleFor } from './table-cell-style.ts';
export { toJSON } from './table-json-write.ts';
export { fromJSON } from './table-json-read.ts';
