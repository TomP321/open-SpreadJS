/**
 * TASK 115 — Layer di disegno XLSX: grafici (c:chartSpace) e immagini (xdr:pic) vengono scritti in
 * `xl/drawings/drawingN.xml` (+ `xl/charts/chartN.xml`, `xl/media/imageN.*`) e riletti
 * nelle strutture del JSON del workbook (`shapes` shapeType 8 / `floatingObjects` typeName '1').
 * Contratto osservato via black-box: il componente di riferimento conserva i grafici in `shapes` e le immagini in
 * `floatingObjects` (probe `.probe/t115`, grafici visibili dopo l'importazione di off-obj.xlsx);
 * la sua esportazione XLSX colloca entrambi in un layer di ancoraggio per foglio.
 */
export { bytesToBase64, base64ToBytes } from './drawing-base64.ts';
export { chartPartXml } from './chart-write.ts';
export { writeSheetDrawing, type DrawingSink } from './drawing-write.ts';
export { readSheetDrawing, type DrawingImport } from './drawing-read.ts';
