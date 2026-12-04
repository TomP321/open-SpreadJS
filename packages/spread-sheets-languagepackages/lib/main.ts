/**
 * Side-effect entry for the OpenSheets calculation language add-in.
 *
 * The core already supplies the Italian formula language. Importing this
 * module verifies the workbook host without selecting a language or
 * registering additional language data. There are no public exports.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-languagepackages';
 * GC.Spread.CalcEngine.LanguagePackages.languagePackages('it');
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
