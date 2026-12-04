/**
 * Auto Shapes add-in entry. Import for its side effect: checking the spreadsheet
 * peer is loaded. The shape model and worksheet collection belong to the core,
 * so loading this module adds no symbols and does not modify existing shapes.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-shapes';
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
