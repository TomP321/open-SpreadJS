import { createContext, useContext, useSyncExternalStore } from 'react';
import type { DesignerApi as Designer } from './designer-api.ts';

/**
 * Contesto condiviso per un'istanza Designer esistente (null fuori dal provider).
 * Usa DesignerProvider per valorizzarlo e useDesignerControls per accedere ai
 * controlli pubblici: il valore del context contiene anche lo stato interno.
 * @example
 * const designer = useContext(DesignerContext);
 */
export const DesignerContext = createContext<Designer | null>(null);

/** Internal full-access hook, intentionally not exported from the public barrel. */
export function useDesigner(): Designer {
  const designer = useContext(DesignerContext);
  if (!designer) throw new Error('Designer context is missing');
  return designer;
}

/**
 * Sottoscrive il componente agli aggiornamenti della UI del Designer più vicino.
 * @returns {number} - Contatore di revisione crescente dell'istanza.
 * @throws se chiamato fuori da DesignerProvider o DesignerContext valorizzato.
 * @example
 * useDesignerVersion();
 * const controls = useDesignerControls();
 * const sheet = controls.getWorkbook().getActiveSheet();
 */
export function useDesignerVersion(): number {
  const designer = useDesigner();
  return useSyncExternalStore(
    designer.subscribe,
    designer.getVersion,
    designer.getVersion,
  );
}
