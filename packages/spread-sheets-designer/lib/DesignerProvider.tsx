import type { FC, ReactNode } from 'react';
import type { Designer } from './designer.ts';
import { DesignerContext } from './store.ts';

/**
 * Props per condividere un Designer imperativo già creato con i componenti React.
 * @example
 * const props: DesignerProviderProps = { designer };
 */
export interface DesignerProviderProps {
  /** Istanza inizializzata, posseduta e distrutta dal chiamante. */
  designer: Designer;
  /** Componenti che devono accedere a questo Designer. */
  children?: ReactNode;
}

/**
 * Condivide un Designer esistente in un sottoalbero React.
 * Non crea né distrugge il Designer o il workbook; i provider annidati
 * espongono ai componenti l'istanza del provider più vicino.
 * @param {DesignerProviderProps} props - Istanza da condividere e componenti figli.
 * @returns {ReactNode} - Figli con accesso al contesto.
 * @example
 * <DesignerProvider designer={designer}><DesignerActions /></DesignerProvider>
 */
export const DesignerProvider: FC<DesignerProviderProps> = ({
  designer,
  children,
}) => (
  <DesignerContext.Provider value={designer}>
    {children}
  </DesignerContext.Provider>
);
