import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as io from '@sheetsmith/spread-sheets-io';

const { Workbook, FileType } = GC.Spread.Sheets;

it.each([
  {
    fileType: FileType.excel,
    extension: 'xlsx',
    mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  {
    fileType: FileType.ssjson,
    extension: 'ssjson',
    mime: 'text/plain;charset=utf-8',
  },
  {
    fileType: FileType.csv,
    extension: 'csv',
    mime: 'text/plain;charset=utf-8',
  },
])(
  'round trips $extension through the published ESM side-effect entry',
  async ({ fileType, extension, mime }) => {
    expect(Object.keys(io)).toEqual([]);
    const source = new Workbook();
    const target = new Workbook();
    try {
      source.getActiveSheet().setValue(0, 0, 'Quarterly report');
      source.getActiveSheet().setValue(0, 1, 42);
      const blob = await new Promise<Blob>((resolve, reject) =>
        source.export(resolve, reject, { fileType }),
      );
      expect(blob.type).toBe(mime);
      const file = new File([blob], `report.${extension}`);
      const result = await new Promise<unknown>((resolve, reject) =>
        target.import(file, resolve, reject, { fileType }),
      );
      expect(result).toEqual(fileType === FileType.excel ? {} : 'file loaded');
      expect(target.getActiveSheet().getValue(0, 0)).toBe('Quarterly report');
      expect(target.getActiveSheet().getValue(0, 1)).toBe(42);
    } finally {
      source.destroy();
      target.destroy();
    }
  },
);

it.each(['sjs', 'xlsx'])(
  'opens a named %s file using the public workbook methods',
  async (extension) => {
    const source = new Workbook();
    const target = new Workbook();
    try {
      source.getActiveSheet().setValue(0, 0, 'Saved report');
      const blob = await new Promise<Blob>((resolve, reject) => {
        if (extension === 'sjs') source.save(resolve, reject);
        else source.export(resolve, reject, { fileType: FileType.excel });
      });
      if (extension === 'sjs') expect(blob.type).toBe('application/zip');
      const file = new File([blob], `report.${extension}`);
      const result = await new Promise<unknown>((resolve, reject) =>
        target.open(file, resolve, reject),
      );
      expect(result).toEqual({});
      expect(target.getActiveSheet().getValue(0, 0)).toBe('Saved report');
    } finally {
      source.destroy();
      target.destroy();
    }
  },
);

it('reports an unsupported import option through the error callback', async () => {
  const workbook = new Workbook();
  try {
    const file = new File([], 'report.xlsx');
    const result = new Promise<unknown>((resolve, reject) =>
      workbook.import(file, resolve, reject, {
        fileType: FileType.excel,
        frozenColumnsAsRowHeaders: true,
      }),
    );
    await expect(result).rejects.toEqual({
      errorCode: 0,
      errorMessage: 'NotImplemented: IO frozenColumnsAsRowHeaders',
    });
  } finally {
    workbook.destroy();
  }
});
