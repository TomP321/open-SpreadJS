import { SlicerStyle } from './styles.ts';
import { DEFAULT_SLICER_STYLE, builtInSlicerStyle } from './state.ts';
import type { Slicer } from './slicer.ts';
import type { SlicerModelState } from './slicer-model-state.ts';

export function slicerResolvedStyle(receiver: Slicer): SlicerStyle {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as SlicerModelState;
  if (state.styleObject) return state.styleObject;
  const name = String(state.customProps.style ?? DEFAULT_SLICER_STYLE);
  // WorkbookHost is structural and does not include the optional installed theme manager.
  const custom = (
    state._sheet?.parent as
      | { customSlicerThemes?: { get(n: string): SlicerStyle | undefined } }
      | undefined
  )?.customSlicerThemes?.get?.(name);
  return (
    custom ??
    builtInSlicerStyle(name) ??
    builtInSlicerStyle(DEFAULT_SLICER_STYLE)!
  );
}
