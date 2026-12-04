import { useContext } from 'react';
import { DesignerWriterContext } from '../contexts/DesignerContext.ts';

/** Funzione di pubblicazione facoltativa per gli host contenuti in un DesignerProvider. */
export function useDesigner_private() {
  return useContext(DesignerWriterContext);
}
