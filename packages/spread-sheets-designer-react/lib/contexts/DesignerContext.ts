import { createContext } from 'react';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';

/**
 * Read-only access to the shared Designer through React context.
 * Its value is the live control, null without a mounted host (including after
 * unmount), or undefined outside a DesignerProvider.
 * Prefer useDesigner to check that the provider is present.
 */
export const DesignerContext = createContext<DesignerComponent | null | undefined>(undefined);

/** Internal writer; deliberately not exposed from the public barrel. */
export const DesignerWriterContext = createContext<((designer: DesignerComponent | null) => void) | undefined>(undefined);
