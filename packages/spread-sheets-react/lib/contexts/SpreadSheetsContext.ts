import { createContext } from 'react';
import type { GC } from '@mescius/spread-sheets';

/** The live workbook, null before initialization, or undefined outside a SpreadSheetsProvider. */
export const SpreadSheetsContext = createContext<GC.Spread.Sheets.Workbook | null | undefined>(undefined);

/** Internal writer; deliberately not exposed from the public barrel. */
export const SpreadSheetsWriterContext = createContext<((workbook: GC.Spread.Sheets.Workbook | null) => void) | undefined>(undefined);
