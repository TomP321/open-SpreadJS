/**
 * Pivot-table add-in entry. Import for its side effect: checking the
 * spreadsheet peer is available. Pivots and their aggregation engine live in
 * the core; this module exports no symbols and leaves existing pivots intact.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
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
