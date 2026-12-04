import { useContext } from 'react';
import { SpreadSheetsWriterContext } from '../contexts/SpreadSheetsContext.ts';

/** Funzione di pubblicazione facoltativa: un host SpreadSheets autonomo non richiede un provider. */
export function useSpreadSheets_private() {
  return useContext(SpreadSheetsWriterContext);
}
