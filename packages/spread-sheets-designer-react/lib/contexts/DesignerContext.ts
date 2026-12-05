import { createContext } from 'react';
import type { Designer as DesignerComponent } from '@mescius/spread-sheets-designer';

/**
 * Accesso in sola lettura al Designer condiviso tramite il context React.
 * Il valore è il controllo attivo, null se non c’è un host montato (anche dopo
 * lo smontaggio), oppure undefined fuori da un DesignerProvider.
 * Preferisci useDesigner per verificare che il provider sia presente.
 */
export const DesignerContext = createContext<
  DesignerComponent | null | undefined
>(undefined);

/** Context interno di scrittura, volutamente non esposto dal barrel pubblico. */
export const DesignerWriterContext = createContext<
  ((designer: DesignerComponent | null) => void) | undefined
>(undefined);
