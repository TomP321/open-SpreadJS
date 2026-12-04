/**
 * Optional side-effect entry for worksheet table slicers, pivot slicers and
 * date timelines. The core already owns the models and filtering logic;
 * importing this module checks the shared workbook host without registering
 * new features or modifying any worksheet. Repeated loading is safe.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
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
