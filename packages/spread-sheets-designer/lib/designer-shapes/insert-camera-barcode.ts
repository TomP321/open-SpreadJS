import { toA1 } from '../commands/insert.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet, activeRanges, topCell } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';

const insertColumnName = (index: number): string =>
  toA1({ row: 0, col: index, rowCount: 1, colCount: 1 }).replace(/\d+$/, '');

/** "Create camera shape" dialog with the current selection pre-filled ($A$1 style like the trial). */
export function showCameraDialog(d: Designer): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  const reference = range
    ? toA1(
        {
          row: Math.max(0, range.row),
          col: Math.max(0, range.col),
          rowCount: Math.max(1, range.rowCount),
          colCount: Math.max(1, range.colCount),
        },
        true,
      )
    : 'A1';
  d.showDialog(
    'cameraShapeDialogTemplate',
    { reference },
    (data) => {
      const value = String(data.reference ?? reference);
      try {
        d.runUndoable('applyCamera', { data: { reference: value } });
      } catch (error) {
        // The core/dialog rejection may carry a message; preserve the existing optional property access.
        d.showMessageBox(
          String(
            (error as { message?: unknown } | null | undefined)?.message ??
              error,
          ),
          messageText(d, 'createCameraShape', 'Create camera shape'),
          3,
        );
      }
    },
    (error) => {
      // The core/dialog rejection may carry a message; preserve the existing optional property access.
      if (
        (error as { message?: unknown } | null | undefined)?.message !==
        'Cancelled'
      )
        d.showMessageBox(
          String(error),
          messageText(d, 'createCameraShape', 'Create camera shape'),
          3,
        );
    },
  );
}

export function showBarcodeDialog(d: Designer): void {
  const { row, col } = topCell(activeSheet(d));
  const data = {
    location: `${insertColumnName(col)}${row + 1}`,
    value: '',
    color: '',
    backColor: '',
    quietLeft: '',
    quietTop: '',
    quietRight: '',
    quietBottom: '',
    barcodeType: '',
    errorLevel: 'L',
    model: '2',
    version: 'auto',
    mask: 'auto',
    connection: 'false',
    connectionNo: 0,
    charCode: '',
    charset: 'UTF-8',
    showLabel: 'false',
    labelPosition: 'Top',
    fontStyle: 'Normal',
    fontWeight: 'Normal',
    textDecoration: 'None',
    addOn: '',
    addOnLabelPosition: 'Top',
    textAlign: 'Center',
    fontFamily: 'sans-serif',
    fontSize: 12,
  };
  d.showDialog(
    'barcodeDialogTemplate',
    data,
    (submitted) => {
      if (!String(submitted.barcodeType ?? '')) return; // like the trial: no type, no barcode
      const clean = {
        ...submitted,
        connection:
          submitted.connection === true || submitted.connection === 'true',
        showLabel:
          submitted.showLabel === true || submitted.showLabel === 'true',
      };
      try {
        d.runUndoable('applyBarcode', { data: clean });
      } catch (error) {
        // The core/dialog rejection may carry a message; preserve the existing optional property access.
        d.showMessageBox(
          String(
            (error as { message?: unknown } | null | undefined)?.message ??
              error,
          ),
          messageText(d, 'barcodeDialog', 'Barcode Dialog'),
          3,
        );
      }
    },
    (error) => {
      // The core/dialog rejection may carry a message; preserve the existing optional property access.
      if (
        (error as { message?: unknown } | null | undefined)?.message !==
        'Cancelled'
      )
        d.showMessageBox(
          String(error),
          messageText(d, 'barcodeDialog', 'Barcode Dialog'),
          3,
        );
    },
  );
}
