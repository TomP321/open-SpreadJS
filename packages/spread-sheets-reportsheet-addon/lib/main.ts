/**
 * Optional report-sheet entry for OpenSheets. Import it for its side effect:
 * the host check confirms that the core Workbook constructor is available.
 * ReportSheet, TemplateSheet, data bindings and paginated previews already
 * belong to the core, so loading this module does not alter the workbook.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-reportsheet-addon';
 * const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });
 * const report = workbook.addSheetTab(0, 'Orders', GC.Spread.Sheets.SheetType.reportSheet);
 * workbook.destroy();
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
