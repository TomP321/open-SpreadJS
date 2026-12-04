import type { FC, ReactNode } from 'react';
import type { Designer } from './designer.ts';
import { DesignerContext } from './store.ts';

/** Props for sharing an existing imperative Designer instance with React descendants. */
export interface DesignerProviderProps {
  /** The initialized instance, owned and disposed by the caller. */
  designer: Designer;
  /** Components that need programmatic access to this Designer. */
  children?: ReactNode;
}

/**
 * Shares an existing Designer instance within a React subtree.
 * This provider neither creates nor disposes the Designer or its workbook.
 * Nested providers scope consumers to the nearest instance.
 * @example
 * <DesignerProvider designer={designer}><DesignerActions /></DesignerProvider>
 */
export const DesignerProvider: FC<DesignerProviderProps> = ({ designer, children }) => (
  <DesignerContext.Provider value={designer}>{children}</DesignerContext.Provider>
);
