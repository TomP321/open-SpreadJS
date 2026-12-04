/**
 * Entry dell’add-on: importala per il suo effetto di inizializzazione.
 * Abilita le formule BC_* sul core peer. Calcolo e disegno restano nel core; registrazioni
 * ripetute non duplicano le funzioni.
 * Il modulo non esporta simboli. Sostituisci il segnaposto con l’alias del core installato.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-barcode';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * workbook.getActiveSheet().setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
