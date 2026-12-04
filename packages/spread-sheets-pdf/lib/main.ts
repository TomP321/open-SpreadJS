/**
 * Entry dell’add-on: importala per il suo effetto di inizializzazione.
 * Verifica il costruttore Workbook nel core peer, che contiene già l’esportazione vettoriale.
 * Usa Workbook.savePDF e Sheets.PDF.PDFFontsManager per esportare e configurare i font. Import
 * ripetuti non modificano l’host.
 * Il modulo non esporta simboli. Sostituisci il segnaposto con l’alias del core installato.
 *
 * @example
 * import { GC } from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-pdf';
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
