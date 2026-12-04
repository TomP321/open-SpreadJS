/**
 * TASK 115 — XLSX drawing layer: charts (c:chartSpace) and pictures (xdr:pic) written into
 * `xl/drawings/drawingN.xml` (+ `xl/charts/chartN.xml`, `xl/media/imageN.*`) and read back
 * into the core workbook-JSON shapes (`shapes` shapeType 8 / `floatingObjects` typeName '1').
 * Black-box contract: the trial keeps charts in the sheet's `shapes` section and pictures in
 * `floatingObjects` (probe `.probe/t115`, official charts visible after importing off-obj.xlsx);
 * its own xlsx export places both on a per-sheet drawing anchor layer.
 */
export { bytesToBase64, base64ToBytes } from './drawing-base64.ts';
export { chartPartXml } from './chart-write.ts';
export { writeSheetDrawing, type DrawingSink } from './drawing-write.ts';
export { readSheetDrawing, type DrawingImport } from './drawing-read.ts';
