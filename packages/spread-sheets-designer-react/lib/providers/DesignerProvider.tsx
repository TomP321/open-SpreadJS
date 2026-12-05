import { useState, type FC, type ReactNode } from 'react';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import {
  DesignerContext,
  DesignerWriterContext,
} from '../contexts/DesignerContext.ts';

/** Figli che contengono un solo host Designer e i componenti che ne usano l’istanza. */
export interface DesignerProviderProps {
  children?: ReactNode;
}

/**
 * Espone una sola istanza Designer ai discendenti tramite useDesigner.
 * Usa un provider per ciascun Designer. Un host autonomo non richiede un provider.
 * @example
 * <DesignerProvider>
 *   <Designer />
 *   <DesignerConsumer />
 * </DesignerProvider>
 */
export const DesignerProvider: FC<DesignerProviderProps> = ({ children }) => {
  const [designer, setDesigner] = useState<DesignerComponent | null>(null);
  return (
    <DesignerWriterContext.Provider value={setDesigner}>
      <DesignerContext.Provider value={designer}>
        {children}
      </DesignerContext.Provider>
    </DesignerWriterContext.Provider>
  );
};
