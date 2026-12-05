/**
 * Shared model plumbing used by `worksheet.ts`, `workbook.ts` and the
 * `sheet-*.ts` helper modules: coordinate guards, cell/area storage shapes,
 * serialization option types and the paint/calc batching helper.
 *
 * This module is a LEAF: it imports only other leaves (enums, primitives,
 * structures) so no class module can be dragged into a cycle through it.
 */
export { coordinate, outOfBounds, count } from './sheet-common/coordinates.ts';
export {
  _worksheetDataChanged,
  _deferWorksheetDataChanged,
} from './sheet-common/data-events.ts';
export { subtractRange } from './sheet-common/subtract-range.ts';
export type {
  CellData,
  AreaData,
  DirtyCell,
} from './sheet-common/storage-types.ts';
export type {
  SerializationOptions,
  LiveWorkbookOptions,
  WorkbookOptions,
  WorksheetOptions,
} from './sheet-common/option-types.ts';
export { Batching } from './sheet-common/batching.ts';
