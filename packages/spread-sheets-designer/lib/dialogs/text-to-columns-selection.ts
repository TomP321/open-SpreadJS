import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { Bounds, TextColumnFormat } from '../data-engine.ts';
import { boundsFromSelection } from './data-dialog-selection.ts';
import { T } from './t.ts';

export function readColumnTexts(designer: Designer, region: Bounds): string[] {
  const sheet = designer.getWorkbook().getActiveSheet();
  const texts: string[] = [];
  for (let r = 0; r < region.rowCount; r++) {
    const value = sheet.getText
      ? sheet.getText(region.row + r, region.col)
      : sheet.getValue(region.row + r, region.col);
    texts.push(String(value ?? ''));
  }
  return texts;
}

export function selectionAddress(designer: Designer): string {
  const sheet = designer.getWorkbook().getActiveSheet();
  const range = sheet.getSelections()[0];
  return `=${String.fromCharCode(65 + (range?.col ?? 0))}${(range?.row ?? 0) + 1}`;
}

export function textToColumnsDataFromSelection(designer: Designer): DialogData {
  const selection = boundsFromSelection(designer);
  // TASK 108 (trial probe): the wizard always opens with "The Text Wizard has determined that
  // your data is Delimited" — the trial does not sniff the text for a delimiter at all.
  const startAddress = `${String.fromCharCode(65 + selection.col)}${selection.row + 1}`;
  const endAddress = `${String.fromCharCode(65 + selection.col + selection.colCount - 1)}${selection.row + selection.rowCount - 1}`;
  const breaks: number[] = [];
  const formats: TextColumnFormat[] = [{ format: 'General', dateType: 'MDY' }];
  return {
    kind: 't2c',
    step: 1,
    mode: 'Delimited',
    region: selection,
    dialogTitle: T(
      'textToColumnsWizardStep',
      'Convert Text to Columns Wizard - Step {0} of 3',
    ).replace('{0}', '1'),
    delimiters: {
      tab: true,
      semicolon: false,
      comma: false,
      space: false,
      other: '',
    },
    consecutive: false,
    qualifier: '"',
    breaks,
    formats,
    selectedColumn: 0,
    destination:
      selection.rowCount === 1 && selection.colCount === 1
        ? `=${startAddress}`
        : `=${startAddress}:${endAddress}`,
    advancedOpen: false,
  };
}
