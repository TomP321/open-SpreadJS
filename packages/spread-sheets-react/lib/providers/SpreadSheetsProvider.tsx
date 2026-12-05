import { useState, type FC, type ReactNode } from 'react';
import type { GC } from '@mescius/spread-sheets';
import {
  SpreadSheetsContext,
  SpreadSheetsWriterContext,
} from '../contexts/SpreadSheetsContext.ts';

/** Figli che contengono un solo host SpreadSheets e i componenti che ne usano il workbook. */
export interface SpreadSheetsProviderProps {
  children?: ReactNode;
}

/**
 * Mette a disposizione dei discendenti un solo workbook SpreadSheets tramite useSpreadSheets.
 * Usa un provider distinto per ciascun workbook. Un host autonomo può ometterlo.
 * @example
 * <SpreadSheetsProvider>
 *   <SpreadSheets />
 *   <WorkbookConsumer />
 * </SpreadSheetsProvider>
 * // WorkbookConsumer chiama useSpreadSheets() per leggere il workbook attivo.
 */
export const SpreadSheetsProvider: FC<SpreadSheetsProviderProps> = ({
  children,
}) => {
  const [workbook, setWorkbook] = useState<GC.Spread.Sheets.Workbook | null>(
    null,
  );
  return (
    <SpreadSheetsWriterContext.Provider value={setWorkbook}>
      <SpreadSheetsContext.Provider value={workbook}>
        {children}
      </SpreadSheetsContext.Provider>
    </SpreadSheetsWriterContext.Provider>
  );
};
