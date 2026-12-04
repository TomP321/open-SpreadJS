import { useContext } from 'react';
import { DesignerContext } from '../contexts/DesignerContext.ts';

/**
 * Reads the control belonging to the enclosing DesignerProvider.
 * @returns The live Designer, or null before initialization or after unmount.
 * @throws If called outside a DesignerProvider.
 * @example
 * const designer = useDesigner();
 * const workbook = designer?.getWorkbook();
 */
export function useDesigner() {
  const designer = useContext(DesignerContext);
  if (designer === undefined) throw new Error('useDesigner must be used within a DesignerProvider');
  return designer;
}
