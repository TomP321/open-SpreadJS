/**
 * Entry dell’add-on per le forme automatiche. Importalo per verificare che il
 * peer del core sia caricato. Modelli e collezioni delle forme appartengono
 * al core; l’import non aggiunge simboli e non modifica le forme esistenti.
 * Sostituisci il segnaposto con l’alias installato per il core.
 *
 * @example
 * import * as GC from '<spread-sheets esistente>';
 * import '@sheetsmith/spread-sheets-shapes';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * const sheet = workbook.getActiveSheet();
 * sheet.shapes.add('Box', GC.Spread.Sheets.Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
 * workbook.destroy();
 * @module
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
