/**
 * TASK 93 item 4 (revised by TASK 135): the Cell Types gallery commands. The both-sides
 * battery (run-official-final, checkboxCellType/comboBoxCellType/… .postOverlays) shows the
 * official does NOT stamp the cell type on execute — it opens the type's SETTING dialog and
 * writes the type only on OK. Our core ships CheckBox / ComboBox / HyperLink / Button /
 * CheckBoxList / RadioButtonList / ButtonList / Diagonal / DataObject / FileUpload /
 * RangeTemplate as `GC.Spread.Sheets.CellTypes` classes, so those gallery items open their
 * (core) setting dialog — NOT the "requires the cell editors add-in" notice. Only the
 * "Cell Dropdowns" editors (calculator, color picker, date/time picker, list, month picker,
 * slider) are not core classes: they open the Format Cells dialog.
 */
// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { applySelectionCellType } from '../lib/designer-sheet-dialogs.ts';
import { englishResources } from '../lib/resources.ts';

const CellTypes = (GC as any).Spread.Sheets.CellTypes;

let sheet: any, d: any;
const boxes: string[] = [];
const dialogs: { template: string; success: (submitted: any) => void }[] = [];
let formatCells = 0;
beforeEach(() => {
  boxes.length = 0;
  dialogs.length = 0;
  formatCells = 0;
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(1);
  sheet = workbook.getActiveSheet();
  sheet.name('Data');
  sheet.setValue(0, 0, 'x');
  sheet.setSelection(0, 0, 2, 2);
  d = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    resources: englishResources,
    showMessageBox: (text: string) => {
      boxes.push(String(text));
    },
    showFormatCells: () => {
      formatCells++;
    },
    showDialog: (
      template: string,
      _data: any,
      success: (submitted: any) => void,
    ) => {
      dialogs.push({ template, success });
    },
  });
});

describe('TASK 93 Cell Types gallery (TASK 135 dialog-first parity)', () => {
  it('opens each contract cell type setting dialog and applies the type on OK', () => {
    const expected: [string, string][] = [
      ['rangeTemplateCellType', 'RangeTemplate'],
      ['dataObjectCellType', 'DataObject'],
      ['diagonalCellType', 'Diagonal'],
      ['checkboxListCellType', 'CheckBoxList'],
      ['radioListCellType', 'RadioButtonList'],
      ['buttonListCellType', 'ButtonList'],
      ['checkboxCellType', 'CheckBox'],
      ['fileUploadCellType', 'FileUpload'],
    ];
    for (const [command, className] of expected) {
      const before = sheet.getCellType(0, 0);
      applySelectionCellType(d, command);
      // The gallery item opens its setting dialog; it changes no data yet (matches the
      // official: wb stays untouched until the dialog's OK).
      expect(boxes, command).toHaveLength(0);
      expect(sheet.getCellType(0, 0), command).toBe(before);
      expect(dialogs.length, command).toBe(1);
      // OK applies the editor's result.
      dialogs[0].success({});
      const type = sheet.getCellType(0, 0);
      expect(type, command).toBeInstanceOf(CellTypes[className]);
      dialogs.length = 0;
    }
  });

  it('routes the cell-dropdown editors to Format Cells, not the add-in notice', () => {
    const before = sheet.getCellType(0, 0);
    applySelectionCellType(d, 'sliderCellType');
    expect(formatCells).toBe(1);
    expect(boxes.join('\n')).not.toContain('add-in');
    expect(sheet.getCellType(0, 0)).toBe(before);
  });
});
