import { createContext, useContext, useSyncExternalStore } from 'react';
import type { DesignerApi as Designer } from './designer-api.ts';

/**
 * Shared context for an existing Designer instance (null outside a provider).
 * Prefer DesignerProvider to supply it and useDesignerControls to consume it;
 * the underlying value also carries internal UI state.
 */
export const DesignerContext = createContext<Designer | null>(null);

/** Internal full-access hook, intentionally not exported from the public barrel. */
export function useDesigner(): Designer {
  const designer = useContext(DesignerContext);
  if (!designer) throw new Error('Designer context is missing');
  return designer;
}

/**
 * Subscribes to Designer UI invalidation within the nearest DesignerProvider.
 * @returns A monotonically increasing UI revision for that instance.
 * @throws If called outside a DesignerProvider or DesignerContext.
 * @example
 * useDesignerVersion();
 * const controls = useDesignerControls();
 * const sheet = controls.getWorkbook().getActiveSheet();
 */
export function useDesignerVersion(): number {
  const designer = useDesigner();
  return useSyncExternalStore(designer.subscribe, designer.getVersion, designer.getVersion);
}
