/**
 * Entry opzionale per i fogli report. L’import verifica che il costruttore
 * Workbook del core sia disponibile. ReportSheet, TemplateSheet, binding ai
 * dati e anteprime paginate appartengono già al core, quindi il caricamento
 * del modulo non modifica il workbook.
 * Sostituisci il segnaposto con l’alias installato per il core.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-reportsheet-addon';
 * const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });
 * const report = workbook.addSheetTab(0, 'Orders', GC.Spread.Sheets.SheetType.reportSheet);
 * workbook.destroy();
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
