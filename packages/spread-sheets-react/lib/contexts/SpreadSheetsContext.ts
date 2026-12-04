import { createContext } from 'react';
import type { GC } from '@mescius/spread-sheets';

/**
 * Shares the live workbook, null before initialization or after host unmount,
 * or undefined outside a SpreadSheetsProvider. Prefer useSpreadSheets for
 * guarded access; cell changes do not replace the context value.
 */
export const SpreadSheetsContext = createContext<GC.Spread.Sheets.Workbook | null | undefined>(undefined);

/** Internal writer; deliberately not exposed from the public barrel. */
export const SpreadSheetsWriterContext = createContext<((workbook: GC.Spread.Sheets.Workbook | null) => void) | undefined>(undefined);
