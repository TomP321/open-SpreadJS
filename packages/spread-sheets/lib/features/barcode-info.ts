/** Trial `getBarcodeInfo()` descriptors (probe bc46k: byte-for-byte match on the trial). */
export interface BarcodeInfo {
  fnName: string;
  minimum: number;
  /** The trial's own (misspelled) key name; kept for exact API parity. */
  maxmum: number;
  type: string;
  properties: string[];
  acceptsArrayArgIndex?: number;
}

/** Symbology keys are the upper-case encoder names (`CODABAR`, `GS1_128`, ...). */
export const BARCODE_INFOS: Record<string, BarcodeInfo> = {
  Codabar: {
    fnName: 'BC_CODABAR', minimum: 1, maxmum: 17, type: 'Codabar',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'checkDigit', 'nwRatio', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  Code128: {
    fnName: 'BC_CODE128', minimum: 1, maxmum: 16, type: 'Code128',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'codeSet', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  Code39: {
    fnName: 'BC_CODE39', minimum: 1, maxmum: 19, type: 'Code39',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'labelWithStartAndStopCharacter', 'checkDigit', 'nwRatio', 'fullASCII', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  Code49: {
    fnName: 'BC_CODE49', minimum: 1, maxmum: 17, type: 'Code49',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'grouping', 'groupNo', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  Code93: {
    fnName: 'BC_CODE93', minimum: 1, maxmum: 17, type: 'Code93',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'checkDigit', 'fullASCII', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  DataMatrix: {
    fnName: 'BC_DATAMATRIX', minimum: 1, maxmum: 14, type: 'DataMatrix',
    properties: ['text', 'color', 'backgroundColor', 'eccMode', 'ecc200SymbolSize', 'ecc200EncodingMode', 'ecc00_140SymbolSize', 'structuredAppend', 'structureNumber', 'fileIdentifier', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  EAN13: {
    fnName: 'BC_EAN13', minimum: 1, maxmum: 18, type: 'EAN13',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'addOn', 'addOnLabelPosition', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  EAN8: {
    fnName: 'BC_EAN8', minimum: 1, maxmum: 15, type: 'EAN8',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  GS1_128: {
    fnName: 'BC_GS1_128', minimum: 1, maxmum: 16, type: 'GS1_128',
    properties: ['text', 'color', 'backgroundColor', 'showLabel', 'labelPosition', 'fontFontFamily', 'fontFontStyle', 'fontFontWeight', 'fontTextDecoration', 'fontTextAlign', 'fontFontSize', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  PDF417: {
    fnName: 'BC_PDF417', minimum: 1, maxmum: 11, type: 'PDF417',
    properties: ['text', 'color', 'backgroundColor', 'errorCorrectionLevel', 'rows', 'columns', 'compact', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom'],
  },
  QRCode: {
    fnName: 'BC_QRCODE', minimum: 1, maxmum: 16, type: 'QRCode', acceptsArrayArgIndex: 9,
    properties: ['text', 'color', 'backgroundColor', 'errorCorrectionLevel', 'model', 'version', 'mask', 'connection', 'connectionNo', 'charCode', 'charset', 'quietZoneLeft', 'quietZoneRight', 'quietZoneTop', 'quietZoneBottom', 'quietZoneAddOn'],
  },
};

/** `CODABAR` -> the descriptor `Codabar`; also the reverse lookup. */
export const infoForSymbology = (symbology: string): BarcodeInfo | undefined => {
  const key = symbology.toUpperCase();
  for (const info of Object.values(BARCODE_INFOS))
    if (info.fnName === `BC_${key}` || info.type.toUpperCase() === key) return info;
  return undefined;
};

/** symbology key (`CODABAR`) <-> descriptor type (`Codabar`). */
export const symbologyKey = (type: string): string => type.toUpperCase();

/** The barcode symbologies whose payload the trial validates character by character. */
export const LINEAR_SYMBOLOGIES = ['EAN13', 'EAN8', 'CODABAR', 'CODE39', 'CODE93', 'CODE128', 'GS1_128'];
