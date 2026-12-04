/**
 * Side-effect entry for the OpenSheets print add-in. Import after installing
 * the spreadsheet peer under the the reference `spread-sheets` package alias.
 *
 * The core already provides print settings, page geometry and browser printing.
 * This entry checks the shared host without registering any additional methods
 * or allocating a workbook; reloading it is safe. Import print APIs from the core.
 * @example
 * import '@opensheets/spread-sheets-print';
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
