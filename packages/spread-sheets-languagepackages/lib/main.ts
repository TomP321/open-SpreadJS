/**
 * Entry dell’add-on: importala per il suo effetto di inizializzazione.
 * Verifica il costruttore Workbook nel core peer, che contiene già la lingua italiana delle
 * formule. Non seleziona lingue né registra dati aggiuntivi.
 * Il modulo non esporta simboli. Sostituisci il segnaposto con l’alias del core installato.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-languagepackages';
 * GC.Spread.CalcEngine.LanguagePackages.languagePackages('it');
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
