import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as pdfAddon from '@sheetsmith/spread-sheets-pdf';

it('exports a populated sheet to a PDF Blob through the public package entry', async () => {
  expect(Object.keys(pdfAddon)).toEqual([]);
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    workbook.getActiveSheet().setArray(0, 0, [
      ['Item', 'Quantity'],
      ['Notebook', 3],
    ]);

    const blob = await new Promise<Blob>((resolve, reject) => {
      workbook.savePDF(resolve, reject, { title: 'Inventory' }, 0);
    });
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('application/pdf');
    const pdf = Buffer.from(await blob.arrayBuffer()).toString('latin1');
    expect(pdf).toMatch(/^%PDF-1\.7\n/);
    expect(pdf).toContain('/Title (Inventory)');
    expect(pdf).toContain('/Count 1');
    expect(pdf.trimEnd()).toMatch(/%%EOF$/);
  } finally {
    workbook.destroy();
  }
});

it('reports an invalid sheet index to the error callback', async () => {
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    const error = await new Promise<unknown>((resolve, reject) => {
      workbook.savePDF(
        () => reject(new Error('Unexpected PDF for an invalid sheet index')),
        resolve,
        undefined,
        workbook.getSheetCount(),
      );
    });
    expect(error).toMatchObject({
      errorCode: 2,
      errorMessage: expect.stringMatching(/sheet index/i),
    });
  } finally {
    workbook.destroy();
  }
});

it('configures a shared PDF font fallback and rejects missing font faces', () => {
  const fonts = GC.Spread.Sheets.PDF.PDFFontsManager;
  try {
    expect(fonts.fallbackFont('Inventory Font')).toBe('Inventory Font');
    expect(() => fonts.registerFont('Inventory Font', {})).toThrow(
      /"font" must provide at least one of normal, bold, italic or boldItalic\./,
    );
    expect(fonts.fallbackFont('')).toBeNull();
  } finally {
    fonts.fallbackFont('');
  }
});
