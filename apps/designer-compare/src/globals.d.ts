declare module '@mescius/spread-sheets-barcode';
declare module '@mescius/spread-sheets-shapes';
declare module '@mescius/spread-sheets-charts';
declare module '@mescius/spread-sheets-print';
declare module '@mescius/spread-sheets-pdf';
declare module '@mescius/spread-sheets-io';
declare module '@mescius/spread-sheets-designer-resources-en';
declare module '@mescius/spread-sheets-pivot-addon';
declare module '@mescius/spread-sheets-designer';
declare module '@mescius/spread-sheets-designer-react';
declare module '@mescius/spread-sheets-languagepackages';
// Our IO add-in is loaded from its built ESM entry (a relative path, so the ambient
// `@mescius/spread-sheets-io` declaration above never matches it); pattern-declared here.
declare module '*/gc.spread.sheets.io.esm.js';

// Set by bootSide before the tests interact with the workbook.
interface Window {
  __designerCompare: {
    designer: import('@opensheets/spread-sheets-designer').Designer;
    spread: import('@opensheets/spread-sheets').default.Spread.Sheets.Workbook;
    ready: boolean;
  };
}
