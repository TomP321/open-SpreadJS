/**
 * Entry dell’add-on: importala per il suo effetto di inizializzazione.
 * Verifica il costruttore Workbook nel core peer, che già fornisce la collezione di grafici su
 * ogni foglio. Non modifica il core.
 * Il modulo non esporta simboli. Sostituisci il segnaposto con l’alias del core installato.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@sheetsmith/spread-sheets-charts';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * const charts = workbook.getActiveSheet().charts;
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
