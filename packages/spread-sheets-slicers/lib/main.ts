/**
 * Entry opzionale per gli slicer di tabelle e pivot e per le timeline.
 * I modelli e la logica di filtro appartengono già al core. L’import verifica
 * il peer condiviso senza registrare nuove funzionalità o modificare fogli.
 * Il caricamento ripetuto è sicuro.
 * Sostituisci il segnaposto con l’alias installato per il core.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@opensheets/spread-sheets-slicers';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * const sheet = workbook.getActiveSheet();
 * sheet.setArray(0, 0, [['Region'], ['East'], ['West']]);
 * sheet.tables.add('Sales', 0, 0, 3, 1);
 * sheet.slicers.add('Regions', 'Sales', 'Region');
 * workbook.destroy();
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
