/**
 * Entry dell’add-on: importala per il suo effetto di inizializzazione.
 * Verifica la disponibilità del core peer, che contiene foglio Gantt, scheduler e rendering.
 * Import ripetuti non modificano il namespace.
 * Il modulo non esporta simboli. Sostituisci il segnaposto con l’alias del core installato.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-ganttsheet';
 * const sheet = new GC.Spread.Sheets.GanttSheet.GanttSheet('Plan');
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
