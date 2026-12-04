/**
 * Italian localization entry for the spreadsheet core.
 *
 * Importing this package registers the Italian culture and UI resources on the
 * core peer and selects the Italian formula language when supported. Selecting
 * the UI culture is a separate step: call CultureManager.culture('it-it').
 * The registration can run before creating any workbook.
 */
import * as core from '@mescius/spread-sheets';
import { culture, cultureDisplayName, cultureName, registerItalian, resources } from './register.ts';

export { culture };
export { cultureDisplayName };
export { cultureName };
export { registerItalian };
export { resources };

registerItalian(core);
