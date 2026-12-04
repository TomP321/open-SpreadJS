import { useState, type FC, type ReactNode } from 'react';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';
import { DesignerContext, DesignerWriterContext } from '../contexts/DesignerContext.ts';

/** Children containing one Designer host and any consumers of that instance. */
export interface DesignerProviderProps {
  children?: ReactNode;
}

/**
 * Exposes a single Designer instance to descendants through useDesigner.
 * Use one provider per Designer. Standalone hosts do not need a provider.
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
      <DesignerContext.Provider value={designer}>{children}</DesignerContext.Provider>
    </DesignerWriterContext.Provider>
  );
};
