import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as barcodeAddon from '@sheetsmith/spread-sheets-barcode';

const { Workbook } = GC.Spread.Sheets;

it('exposes only a side-effect entry and evaluates the README literal formulas', () => {
  expect(Object.keys(barcodeAddon)).toEqual([]);
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
    sheet.setFormula(0, 1, '=BC_CODE128("Abc-123")');

    expect(sheet.getValue(0, 0)).toMatchObject({
      name: 'BC_QRCODE',
      typeName: 'SparklineExValue',
      value: { text: 'Inventory-42', type: 'QRCode', isBarcode: true },
    });
    expect(sheet.getValue(0, 1)).toMatchObject({
      name: 'BC_CODE128',
      typeName: 'SparklineExValue',
      value: { text: 'Abc-123', type: 'Code128', isBarcode: true },
    });
    expect(sheet.getText(0, 0)).toBe('');
    expect(sheet.getText(0, 1)).toBe('');
  } finally {
    workbook.destroy();
  }
});

it.each([
  ['BC_EAN13', '4006381333931', 'EAN13'],
  ['BC_EAN8', '96385074', 'EAN8'],
  ['BC_CODABAR', '12345678', 'Codabar'],
  ['BC_CODE39', 'ABC123', 'Code39'],
  ['BC_CODE93', 'ABC123', 'Code93'],
  ['BC_GS1_128', '00310279198643', 'GS1_128'],
  ['BC_CODE49', '1234', 'Code49'],
  ['BC_PDF417', 'PDF417 test 12345', 'PDF417'],
  ['BC_DATAMATRIX', 'hello', 'DataMatrix'],
])(
  'evaluates %s with a literal payload through the public entry',
  (name, payload, type) => {
    const workbook = new Workbook();
    try {
      const sheet = workbook.getActiveSheet();
      sheet.setFormula(0, 0, `=${name}("${payload}")`);
      expect(sheet.getValue(0, 0)).toMatchObject({
        name,
        typeName: 'SparklineExValue',
        value: { text: payload, type, isBarcode: true },
      });
      expect(sheet.getText(0, 0)).toBe('');
    } finally {
      workbook.destroy();
    }
  },
);

it('rejects an unsupported Codabar literal payload', () => {
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setFormula(0, 0, '=BC_CODABAR("HELLO")');
    expect(sheet.getText(0, 0)).toBe('#VALUE!');
  } finally {
    workbook.destroy();
  }
});
