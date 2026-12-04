/**
 * Entry point opzionale per I/O, con effetto collaterale. Registra import/export e open/save
 * sul Workbook del peer e collega la lettura dei valori parziali del core alla decodifica XLSX.
 * Il modulo non ha export: le applicazioni usano i metodi sul proprio workbook.
 * @example
 * import '@opensheets/spread-sheets-io';
 * @packageDocumentation
 */
import * as GC from '@mescius/spread-sheets';
import { install } from './install.ts';
install(GC);
