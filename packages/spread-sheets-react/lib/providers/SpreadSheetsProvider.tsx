import { useState, type FC, type ReactNode } from 'react';
import type { GC } from '@mescius/spread-sheets';
import { SpreadSheetsContext, SpreadSheetsWriterContext } from '../contexts/SpreadSheetsContext.ts';

/** Children containing one SpreadSheets host and any workbook consumers. */
export interface SpreadSheetsProviderProps {
  children?: ReactNode;
}

/**
 * Makes a single SpreadSheets workbook available to descendants through useSpreadSheets.
 * Use a separate provider for each workbook. Standalone hosts may omit the provider.
 * @example
 * <SpreadSheetsProvider>
 *   <SpreadSheets />
 *   <WorkbookConsumer />
 * </SpreadSheetsProvider>
 * // WorkbookConsumer calls useSpreadSheets() to read the live workbook.
 */
export const SpreadSheetsProvider: FC<SpreadSheetsProviderProps> = ({ children }) => {
  const [workbook, setWorkbook] = useState<GC.Spread.Sheets.Workbook | null>(null);
  return (
    <SpreadSheetsWriterContext.Provider value={setWorkbook}>
      <SpreadSheetsContext.Provider value={workbook}>{children}</SpreadSheetsContext.Provider>
    </SpreadSheetsWriterContext.Provider>
  );
};
