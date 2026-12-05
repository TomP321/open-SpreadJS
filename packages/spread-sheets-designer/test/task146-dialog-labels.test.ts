// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 146: Designer dialog parity fixes measured by the t146 battery
 * (apps/designer-compare dev battery, `?side=official` vs `?side=ours`, dumps in
 * .probe/t146/struct-*.json). Each test cites its battery key.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  extraTemplates,
  validationDefaults,
} from '../lib/dialogs/extra-templates.ts';
import { englishResources as resources } from '../lib/resources.ts';

const template = (name: string) =>
  extraTemplates.find((t) => t.templateName === name) as any;
const walk = (nodes: any[], out: any[] = []): any[] => {
  for (const n of nodes ?? []) {
    out.push(n);
    if (n.children) walk(n.children, out);
    if (n.items) walk(n.items, out);
  }
  return out;
};

describe('TASK 146 Standard Height / Standard Width labels (row-col/defaultRowHeight, defaultColumnWidth)', () => {
  it('the label AND the editor aria carry "Standard row height:" / "Standard column width:" (battery: ours showed "Size:")', () => {
    expect(resources.dialogs.standardRowHeightColon).toBe(
      'Standard row height:',
    );
    expect(resources.dialogs.standardColumnWidthColon).toBe(
      'Standard column width:',
    );
    for (const [name, labelKey] of [
      ['defaultRowHeightDialogTemplate', 'standardRowHeightColon'],
      ['defaultColumnWidthDialogTemplate', 'standardColumnWidthColon'],
    ] as const) {
      const tpl = template(name);
      const nodes = walk(tpl.content);
      expect(
        nodes.some(
          (n) =>
            n.type === 'TextBlock' && n.text === `\${res.dialogs.${labelKey}}`,
        ),
      ).toBe(true);
      const editor = nodes.find((n) => n.type === 'TextEditor');
      expect(editor.placeholder).toBe(`\${res.dialogs.${labelKey}}`);
    }
  });
});

describe('TASK 146 Protect Sheet password field (protect/protectSheet)', () => {
  it('the password input carries the trial aria "Password to unprotect sheet (optional)" (battery: ours had "Password:")', () => {
    const nodes = walk(template('protectSheetDialogTemplate').content);
    const password = nodes.find(
      (n) => n.type === 'TextEditor' && n.bindingPath === 'password',
    );
    expect(password.placeholder).toBe(
      '${res.dialogs.passwordToUnprotectSheetOptional}',
    );
    expect(resources.dialogs.passwordToUnprotectSheetOptional).toBe(
      'Password to unprotect sheet (optional)',
    );
  });
});

describe('TASK 146 Data Validation defaults (validation/dataValidation)', () => {
  it('"Ignore Blank" opens CHECKED on a cell without a validator (battery checked=official true, ours false)', () => {
    expect(validationDefaults.ignoreBlank).toBe(true);
  });
});

describe('TASK 146 Go To Special label (find-go/gotoSpecial)', () => {
  it('the radio reads "Data validation" (trial casing), not the "Data Validation" title casing', () => {
    expect(resources.dialogs.gotoDataValidation).toBe('Data validation');
  });
});

describe('TASK 146 Sort dialog header guess (sort-filter/customSortEditing)', () => {
  it('a partial multi-row selection (B2:C5 inside the A1:C5 block) opens with "My data has headers" CHECKED', async () => {
    const { sortDataFromSelection } =
      await import('../lib/dialogs/DataDialogs.tsx');
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Q1', 'Q2'],
      ['North', 120, 135],
      ['South', 90, 105],
      ['East', 75, 80],
      ['West', 110, 115],
    ] as any);
    sheet.setSelection(1, 1, 4, 2);
    sheet.setActiveCell(1, 1);
    const data = sortDataFromSelection({ getWorkbook: () => wb } as any) as any;
    expect(data.hasHeaders).toBe(true);
    // TASK 113 rule preserved: the selection IS the block's first row → unchecked.
    sheet.setSelection(0, 2, 1, 1);
    sheet.setActiveCell(0, 2);
    expect(
      (sortDataFromSelection({ getWorkbook: () => wb } as any) as any)
        .hasHeaders,
    ).toBe(false);
  });
});
