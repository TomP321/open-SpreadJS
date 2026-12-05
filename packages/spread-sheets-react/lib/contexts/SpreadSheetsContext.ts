import { createContext } from 'react';
import type { GC } from '@mescius/spread-sheets';

/**
 * Condivide il workbook attivo, null prima dell’inizializzazione o dopo lo smontaggio
 * dell’host, oppure undefined fuori da uno SpreadSheetsProvider. Preferisci
 * useSpreadSheets per verificare il provider; le modifiche alle celle non sostituiscono il valore del context.
 */
export const SpreadSheetsContext = createContext<
  GC.Spread.Sheets.Workbook | null | undefined
>(undefined);

/** Context interno di scrittura, volutamente non esposto dal barrel pubblico. */
export const SpreadSheetsWriterContext = createContext<
  ((workbook: GC.Spread.Sheets.Workbook | null) => void) | undefined
>(undefined);
