import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SS = GC.Spread.Sheets;

it('stores collaboration permissions without blocking edits and skips unsupported replay operations', () => {
  const workbook = new SS.Workbook();
  const sheet = workbook.getActiveSheet();
  const collaboration = workbook.collaboration;
  const { BrowsingMode, PermissionTypes, OpType } = SS.Collaboration;
  const permission = {
    mode: BrowsingMode.view,
    viewModePermissions:
      PermissionTypes.allowFilter | PermissionTypes.allowSort,
  };
  collaboration.setPermission(permission);
  expect(collaboration.getPermission()).toEqual(permission);
  sheet.setValue(0, 0, 'local');
  collaboration.applyChangeSet({
    ops: [
      {
        type: OpType.addSheet,
        sheetName: 'Other',
        row: 0,
        col: 0,
        value: 'ignored',
      },
      {
        type: OpType.setValueForRemoteOp,
        sheetName: 'Missing',
        row: 0,
        col: 0,
        value: 'ignored',
      },
    ],
  });
  expect(workbook.getSheetCount()).toBe(1);
  expect(sheet.getValue(0, 0)).toBe('local');
  workbook.destroy();
});

it('exposes file integration codes without providing standalone workbook file loading', () => {
  expect([SS.FileType.excel, SS.FileType.ssjson, SS.FileType.csv]).toEqual([
    0, 1, 2,
  ]);
  expect([
    SS.OpenMode.normal,
    SS.OpenMode.lazy,
    SS.OpenMode.incremental,
  ]).toEqual([0, 1, 2]);
  expect(SS.IO).toMatchObject({
    ErrorCode: {
      fileIOError: 0,
      fileFormatError: 1,
      noPassword: 2,
      invalidPassword: 3,
    },
  });
  const workbook = new SS.Workbook();
  expect(Reflect.get(workbook, 'open')).toBeUndefined();
  expect(Reflect.get(workbook, 'import')).toBeUndefined();
  workbook.destroy();
});

it('reports the same public file-format code when no parser has been registered', async () => {
  const result = await new Promise<unknown>((resolve, reject) => {
    SS.IO.getPartialValues(
      [{ name: 'Source.xlsx' }],
      () => new Blob(['unparsed']),
      reject,
      resolve,
    );
  });
  expect(SS.IO).toMatchObject({ ErrorCode: { fileFormatError: 1 } });
  expect(result).toEqual({ errorCode: 1, errorMessage: 'error file' });
});
