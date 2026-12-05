import { useContext } from 'react';
import { DesignerContext } from '../contexts/DesignerContext.ts';

/**
 * Legge il controllo del DesignerProvider che contiene il componente.
 * @returns {Designer | null} - Il Designer attivo, o null prima dell’inizializzazione o dopo lo smontaggio.
 * @throws se chiamato fuori da un DesignerProvider.
 * @example
 * const designer = useDesigner();
 * const workbook = designer?.getWorkbook();
 */
export function useDesigner() {
  const designer = useContext(DesignerContext);
  if (designer === undefined)
    throw new Error('useDesigner must be used within a DesignerProvider');
  return designer;
}
