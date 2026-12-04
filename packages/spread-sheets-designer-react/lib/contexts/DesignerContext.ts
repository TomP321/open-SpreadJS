import { createContext } from 'react';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';

/** The live Designer, null before initialization, or undefined outside a DesignerProvider. */
export const DesignerContext = createContext<DesignerComponent | null | undefined>(undefined);

/** Internal writer; deliberately not exposed from the public barrel. */
export const DesignerWriterContext = createContext<((designer: DesignerComponent | null) => void) | undefined>(undefined);
