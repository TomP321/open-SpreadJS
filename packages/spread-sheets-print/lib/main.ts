/**
 * Entry per l’inizializzazione dell’add-on di stampa. Importalo dopo aver
 * installato il peer del core con l’alias del pacchetto di riferimento.
 * Il core fornisce già impostazioni, geometria delle pagine e stampa nel browser.
 * Questa entry verifica il peer condiviso senza registrare metodi né creare
 * workbook; il caricamento ripetuto è sicuro. Le API di stampa sono nel core.
 *
 * @example
 * import '@opensheets/spread-sheets-print';
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
