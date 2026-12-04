import { useContext } from 'react';
import { DesignerWriterContext } from '../contexts/DesignerContext.ts';

/** Optional publisher for hosts nested under a DesignerProvider. */
export function useDesigner_private() {
  return useContext(DesignerWriterContext);
}
