import type { GeneralSlicerData } from './general-data.ts';
import type { Slicer } from './slicer.ts';
import type { SlicerModelState } from './slicer-model-state.ts';

export function slicerBindData(
  receiver: Slicer,
  data: GeneralSlicerData | null,
  columnName: string,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as SlicerModelState;
  state.slicerData = data;
  state.columnNameValue = columnName;
  if (
    state.customProps.captionName === undefined ||
    state.customProps.captionName === ''
  )
    state.customProps.captionName = columnName;
  state.customProps.slicerCacheName = state.nameInFormula();
}

export function slicerRefresh(receiver: Slicer): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as SlicerModelState;
  state.slicerData?.refresh();
  state._sheet?._view()?.schedule();
}
