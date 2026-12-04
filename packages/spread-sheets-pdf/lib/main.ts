/**
 * Side-effect entry for the PDF add-in. The spreadsheet peer already contains
 * the vector export implementation; importing this module checks for its
 * workbook constructor without replacing or registering any PDF methods.
 *
 * Use the peer's `Workbook.savePDF` and `Sheets.PDF.PDFFontsManager`
 * to export printable content and configure embedded fonts.
 * Repeated imports do not modify the host.
 *
 * @example
 * import { GC } from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-pdf';
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
