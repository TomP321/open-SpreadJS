/**
 * Entry dell’add-on: importala per il suo effetto di inizializzazione.
 * Verifica la disponibilità del core peer, che implementa già le pivot e il motore di
 * aggregazione. Non modifica le pivot esistenti.
 * Il modulo non esporta simboli. Sostituisci il segnaposto con l’alias del core installato.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-pivot-addon';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * const pivots = workbook.getActiveSheet().pivotTables;
 * console.log(pivots.all());
 * workbook.destroy();
 * @module
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
