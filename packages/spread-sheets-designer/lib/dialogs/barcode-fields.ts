export type BarcodeField = [
  label: string,
  path: string,
  editor: 'text' | 'number' | 'color' | 'combo',
  options?: string[],
];
export const barcodeTypeItems = [
  'QRCODE',
  'EAN13',
  'EAN8',
  'CODABAR',
  'CODE39',
  'CODE93',
  'CODE128',
  'GS1_128',
  'CODE49',
  'PDF417',
  'DATAMATRIX',
];
export const barcodeQrOptions: BarcodeField[] = [
  ['Error Correction Level', 'errorLevel', 'combo', ['L', 'M', 'Q', 'H']],
  ['Model', 'model', 'combo', ['1', '2']],
  [
    'Version',
    'version',
    'combo',
    ['auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  ],
  ['Mask', 'mask', 'combo', ['auto', '0', '1', '2', '3', '4', '5', '6', '7']],
];
export const barcodeLineOptions: BarcodeField[] = [
  ['Connection', 'connection', 'combo', ['false', 'true']],
  ['Connection No', 'connectionNo', 'number'],
  ['CharCode', 'charCode', 'text'],
  [
    'Charset',
    'charset',
    'combo',
    ['UTF-8', 'ISO-8859-1', 'ASCII', 'Shift-JIS', 'GB2312'],
  ],
  ['Show Label', 'showLabel', 'combo', ['false', 'true']],
  [
    'Label Position',
    'labelPosition',
    'combo',
    ['Top', 'Bottom', 'Left', 'Right'],
  ],
  ['Add On', 'addOn', 'text'],
  ['Add On Label Position', 'addOnLabelPosition', 'combo', ['Top', 'Bottom']],
  ['Text Align', 'textAlign', 'combo', ['Left', 'Center', 'Right']],
];
