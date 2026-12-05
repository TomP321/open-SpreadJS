import { Events } from '../../events.ts';
import type { Slicer } from './slicer.ts';
import type { SlicerModelState } from './slicer-model-state.ts';

export function slicerEmit(receiver: Slicer, propertyName: string): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as SlicerModelState;
  const sheet = state._sheet;
  if (!sheet) return;
  sheet._emit(Events.SlicerChanged, {
    sheet,
    sheetName: sheet.name(),
    slicer: state,
    propertyName,
  });
}
