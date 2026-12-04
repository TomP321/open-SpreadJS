import { useContext } from 'react';
import type { GC } from '@mescius/spread-sheets';
import { SpreadSheetsContext } from '../contexts/SpreadSheetsContext.ts';

/**
 * Reads the workbook belonging to the enclosing SpreadSheetsProvider.
 * @returns The live workbook, or null before initialization or after unmount.
 * @throws If called outside a SpreadSheetsProvider.
 * @example const workbook = useSpreadSheets();
 */
export function useSpreadSheets(): GC.Spread.Sheets.Workbook | null {
  const workbook = useContext(SpreadSheetsContext);
  if (workbook === undefined) throw new Error('useSpreadSheets must be used within a SpreadSheetsProvider');
  return workbook;
}
