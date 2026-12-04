import { useContext } from 'react';
import { SpreadSheetsWriterContext } from '../contexts/SpreadSheetsContext.ts';

/** Optional publisher: standalone SpreadSheets hosts need no enclosing provider. */
export function useSpreadSheets_private() {
  return useContext(SpreadSheetsWriterContext);
}
