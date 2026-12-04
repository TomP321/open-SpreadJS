/**
 * Optional side-effect entry for data-bound table sheets. The core owns the
 * table sheet, data manager and panel; this entry checks the shared workbook
 * host without creating tabs, registering features or changing data.
 * Loading the module repeatedly is safe.
 */
import * as core from '@mescius/spread-sheets';
import { install } from './install.ts';

install(core);

export {};
