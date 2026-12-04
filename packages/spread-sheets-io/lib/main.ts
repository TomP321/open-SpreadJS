/**
 * Optional file I/O side-effect entry point. Registers import/export and open/save
 * on the peer Workbook and connects the core's partial-value reader to XLSX decoding.
 * There are no module exports; applications use the methods on their existing workbook.
 * @example
 * import '@opensheets/spread-sheets-io';
 * @packageDocumentation
 */
import * as GC from '@mescius/spread-sheets';
import { install } from './install.ts';
install(GC);
