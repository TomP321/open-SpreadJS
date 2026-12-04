/**
 * Install-time entry for the Charts add-in. Import for its side effects only:
 * the peer already provides the chart collection on every worksheet, so this
 * entry checks for a workbook constructor without modifying the core.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-charts';
 * const workbook = new GC.Spread.Sheets.Workbook();
 * const charts = workbook.getActiveSheet().charts;
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
