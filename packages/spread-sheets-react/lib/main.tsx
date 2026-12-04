export { SpreadSheets } from './components.tsx';
export { Worksheet } from './components.tsx';
export { Column } from './components.tsx';
/**
 * Stili dell’host del workbook, opzioni, callback di inizializzazione e gestori degli eventi del modello.
 * Usa workbookInitialized per accedere al workbook dopo la configurazione dei fogli.
 */
export type { SpreadSheetsProp } from './props.ts';
/**
 * Dimensioni dichiarative del foglio, opzioni, dati associati e marker Column annidati.
 * Il numero di righe e colonne rappresenta una dimensione, non un indice finale.
 */
export type { WorksheetProp } from './props.ts';
/**
 * Proprietà di un marker Column posizionale: larghezza in pixel,
 * formattazione, testo dell’intestazione e nome facoltativo del campo dell’origine dati.
 */
export type { ColumnProp } from './props.ts';
/**
 * Primo argomento delle callback degli eventi del workbook; type è il nome dell’evento del modello.
 * Il secondo argomento contiene i dettagli specifici dell’evento.
 */
export type { IEventTypeObj } from './props.ts';
export { SpreadSheetsContext } from './contexts/SpreadSheetsContext.ts';
export { SpreadSheetsProvider } from './providers/SpreadSheetsProvider.tsx';
export type { SpreadSheetsProviderProps } from './providers/SpreadSheetsProvider.tsx';
export { useSpreadSheets } from './hooks/useSpreadSheets.ts';
