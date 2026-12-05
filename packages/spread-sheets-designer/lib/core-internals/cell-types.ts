import type { GCRoot } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/**
 * The `CellTypes` namespace viewed as a name -> constructor record: the Cell Types gallery
 * resolves the built-in and add-in-registered types by their class name (the contract
 * declares each class individually, which a dynamic lookup cannot index).
 */
export interface CellTypesRecord {
  [name: string]: (new () => unknown) | undefined;
}
export function cellTypesNamespace(gc: GCRoot): CellTypesRecord {
  const ns = gc.Spread?.Sheets?.CellTypes ?? {};
  return extendView<CellTypesRecord, object>(ns);
}
