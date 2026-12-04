/**
 * Install-time entry for barcode formulas. Import this module for its side
 * effect: it enables the BC_* functions on the spreadsheet core peer.
 * Barcode evaluation and drawing remain in the core; repeated registration
 * leaves the same functions available. This module exports no symbols.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-barcode';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * workbook.getActiveSheet().setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
