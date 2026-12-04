/**
 * Row/column structure for `Worksheet`: axis resize, full-axis and band
 * shifts, `clear` and `copyTo`/`moveTo` transfer and the sparse undo
 * snapshots. Bodies moved out of `worksheet.ts` unchanged (`this` renamed to
 * the `sheet` parameter); the class keeps thin delegating methods.
 */
export { resizeAxis } from './sheet-shifts/resize-axis.ts';
export { shiftAxisBand } from './sheet-shifts/shift-band.ts';
export { shiftAxis } from './sheet-shifts/shift-axis.ts';
export { clearRange } from './sheet-shifts/clear-range.ts';
export { transferRange } from './sheet-shifts/transfer-range.ts';
export { transferRangeCross } from './sheet-shifts/cross-range.ts';
export { snapshotRanges } from './sheet-shifts/snapshot-ranges.ts';
