/**
 * Side-effect entry for the OpenSheets Gantt sheet add-in.
 *
 * The spreadsheet core already owns the Gantt sheet, task scheduler and
 * rendering. Import this module alongside the core to verify the host is
 * available; repeated imports do not add or replace any namespace members.
 * There are no public exports from this package.
 *
 * @example
 * import * as GC from '@opensheets/spread-sheets';
 * import '@opensheets/spread-sheets-ganttsheet';
 * const sheet = new GC.Spread.Sheets.GanttSheet.GanttSheet('Plan');
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
