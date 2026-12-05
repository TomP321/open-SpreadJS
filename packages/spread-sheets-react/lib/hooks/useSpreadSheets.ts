import { useContext } from 'react';
import type { GC } from '@mescius/spread-sheets';
import { SpreadSheetsContext } from '../contexts/SpreadSheetsContext.ts';

/**
 * Legge il workbook dello SpreadSheetsProvider che contiene il componente.
 * @returns {GC.Spread.Sheets.Workbook | null} - Il workbook attivo, o null prima dell’inizializzazione o dopo lo smontaggio.
 * @throws se chiamato fuori da uno SpreadSheetsProvider.
 * @example
 * const workbook = useSpreadSheets();
 */
export function useSpreadSheets(): GC.Spread.Sheets.Workbook | null {
  const workbook = useContext(SpreadSheetsContext);
  if (workbook === undefined)
    throw new Error(
      'useSpreadSheets must be used within a SpreadSheetsProvider',
    );
  return workbook;
}
