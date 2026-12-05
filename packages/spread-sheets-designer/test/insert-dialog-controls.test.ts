// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import type { DesignerApi, DialogData } from '../lib/designer-api.ts';
import {
  BarcodeBody,
  HyperlinkPlaceBody,
  MoveChartBody,
  PageHeaderFooter,
  PageMargins,
  PageSetupPage,
  PageSheetTab,
  SlicerFieldList,
} from '../lib/dialogs/InsertDialogs.tsx';
import { PageSetupSpinner } from '../lib/dialogs/PageSetupSpinner.tsx';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function input(label: string): HTMLInputElement {
  const control = host.querySelector<HTMLInputElement>(
    `input[aria-label="${label}"]`,
  );
  expect(control).not.toBeNull();
  if (!control) throw new Error('Missing input: ' + label);
  return control;
}
function edit(control: HTMLInputElement, value: string): void {
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set?.call(control, value);
    control.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function click(control: HTMLElement): void {
  act(() => control.click());
}
function press(control: HTMLElement, key: string): void {
  act(() =>
    control.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    ),
  );
}
function button(label: string, parent: ParentNode = host): HTMLButtonElement {
  const control = Array.from(parent.querySelectorAll('button')).find(
    (item) =>
      (item.getAttribute('aria-label') ?? item.textContent?.trim()) === label,
  );
  if (!control) throw new Error('Missing button: ' + label);
  return control;
}
function fixture() {
  const workbook = new GC.Spread.Sheets.Workbook();
  const print = vi.fn();
  const designer: DesignerApi = Object.assign(
    Object.create(Designer.prototype),
    {
      gc: GC,
      getWorkbook: () => workbook,
      print,
      resources: {},
    },
  );
  return { workbook, designer, print };
}

describe('Ant Design Insert and Page Setup controls', () => {
  it('edits Barcode text, number and color values as strings and preserves type-specific fields', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(BarcodeBody, {
          data: { barcodeType: 'EAN13', color: '#123456' },
          update,
        }),
      ),
    );
    expect(input('Color').value).toBe('#123456');
    edit(input('Location Reference'), 'B2');
    edit(input('Quiet Zone Left'), '5');
    edit(input('Color'), 'blue');
    edit(input('CharCode'), 'data');
    expect(update.mock.calls).toEqual([
      ['location', 'B2'],
      ['quietLeft', '5'],
      ['color', 'blue'],
      ['charCode', 'data'],
    ]);
    act(() =>
      root.render(
        createElement(BarcodeBody, { data: { barcodeType: 'QRCODE' }, update }),
      ),
    );
    expect(host.querySelector('input[aria-label="CharCode"]')).toBeNull();
    expect(
      host.querySelector(
        '[role=combobox][aria-label="Error Correction Level"]',
      ),
    ).toBeTruthy();
  });

  it('keeps Move Chart choices, keyboard navigation and Slicer checkbox bindings', () => {
    let data: DialogData = {
      mode: 'object',
      newSheetName: 'Chart1',
      sheets: ['Data'],
      sheetName: 'Data',
    };
    const update = vi.fn((path: string, value: unknown) => {
      data = { ...data, [path]: value };
      root.render(createElement(MoveChartBody, { data, update }));
    });
    act(() => root.render(createElement(MoveChartBody, { data, update })));
    expect(input('New sheet name').disabled).toBe(true);
    const object = input('Object in:');
    expect(object.checked).toBe(true);
    expect(object.name).toBe(input('New sheet:').name);
    press(object, 'ArrowUp');
    expect(input('New sheet:').checked).toBe(true);
    expect(document.activeElement).toBe(input('New sheet:'));
    expect(input('New sheet name').disabled).toBe(false);
    edit(input('New sheet name'), 'Chart2');
    expect(update.mock.calls).toEqual([
      ['mode', 'new'],
      ['newSheetName', 'Chart2'],
    ]);
    const fields = [
      { id: 'a', pivot: 'P', field: 'City', checked: false },
      { id: 'b', pivot: 'P', field: 'Country', checked: true },
    ];
    const updateFields = vi.fn();
    act(() =>
      root.render(
        createElement(SlicerFieldList, {
          data: { fields },
          update: updateFields,
        }),
      ),
    );
    expect(input('Country').checked).toBe(true);
    // Native slicer checkboxes leave Enter to the dialog default.
    press(input('City'), 'Enter');
    expect(updateFields).not.toHaveBeenCalled();
    click(input('City'));
    expect(updateFields).toHaveBeenCalledExactlyOnceWith('fields', [
      { ...fields[0], checked: true },
      fields[1],
    ]);
  });

  it('keeps both Hyperlink lists and quotes sheet names when selecting by click or arrow', () => {
    const { workbook, designer } = fixture();
    workbook.getSheet(0).name('Data');
    workbook.addSheet(1, new GC.Spread.Sheets.Worksheet("Bob's report"));
    workbook.addCustomName('Revenue', '=Data!$A$1', 0, 0);
    const update = vi.fn();
    act(() =>
      root.render(createElement(HyperlinkPlaceBody, { designer, update })),
    );
    const options = Array.from(
      host.querySelectorAll<HTMLElement>('[role=option]'),
    );
    expect(options.map((item) => item.getAttribute('aria-label'))).toEqual([
      'Data',
      "Bob's report",
      'Revenue',
    ]);
    click(options[0]);
    press(options[0], 'ArrowDown');
    expect(document.activeElement).toBe(options[1]);
    click(options[2]);
    expect(update.mock.calls).toEqual([
      ['reference', 'Data!A1'],
      ['reference', "'Bob''s report'!A1"],
      ['reference', '=Revenue'],
    ]);
    expect(
      host.querySelector('[role=listbox][aria-label="Defined Names"]'),
    ).toBeTruthy();
  });

  it('keeps spinner draft validation, decimal stepping, disabled controls and Auto sentinel', () => {
    const onChange = vi.fn();
    const onText = vi.fn();
    act(() =>
      root.render(
        createElement(PageSetupSpinner, {
          ariaLabel: 'Top:',
          value: 0.75,
          step: 0.25,
          onChange,
        }),
      ),
    );
    click(button('Increase'));
    expect(onChange).toHaveBeenLastCalledWith(1);
    click(button('Decrease'));
    expect(onChange).toHaveBeenLastCalledWith(0.5);
    edit(input('Top:'), '-5');
    expect(onChange).toHaveBeenLastCalledWith(0);
    act(() =>
      root.render(
        createElement(PageSetupSpinner, {
          ariaLabel: 'Top:',
          value: 0.75,
          disabled: true,
          onChange,
        }),
      ),
    );
    expect(input('Top:').value).toBe('');
    expect(button('Increase').disabled).toBe(true);
    expect(button('Decrease').disabled).toBe(true);
    act(() =>
      root.render(
        createElement(PageSetupSpinner, {
          ariaLabel: 'First page number:',
          value: 1,
          freeText: { text: 'Auto', onText },
          onChange,
        }),
      ),
    );
    expect(input('First page number:').value).toBe('Auto');
    edit(input('First page number:'), '3');
    expect(onText).toHaveBeenLastCalledWith('3');
    edit(input('First page number:'), 'Auto');
    press(input('First page number:'), 'Enter');
    expect(onText).toHaveBeenLastCalledWith('Auto');
  });

  it('keeps all Insert combo option sets and their original value bindings', () => {
    const update = vi.fn();
    function choose(
      label: string,
      keys: string[],
      expectedOptions?: string[],
    ): void {
      const field = host.querySelector<HTMLElement>(
        `[role=combobox][aria-label="${label}"]`,
      );
      if (!field) throw new Error('Missing combo: ' + label);
      press(field, 'ArrowDown');
      const list = document.getElementById(
        field.getAttribute('aria-controls') ?? '',
      );
      expect(list?.getAttribute('aria-label')).toBe(label);
      if (expectedOptions) {
        expect(
          Array.from(list!.querySelectorAll('[role=option]')).map(
            (item) => item.textContent,
          ),
        ).toEqual(expectedOptions);
      }
      for (const key of keys) press(field, key);
      expect(field.getAttribute('aria-expanded')).toBe('false');
    }
    act(() =>
      root.render(
        createElement(BarcodeBody, {
          data: {
            barcodeType: 'QRCODE',
            errorLevel: 'M',
            model: '1',
            version: 'auto',
            mask: 'auto',
          },
          update,
        }),
      ),
    );
    choose(
      'Barcode Type',
      ['ArrowDown', 'Enter'],
      [
        '',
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
      ],
    );
    expect(update).toHaveBeenLastCalledWith('barcodeType', 'EAN13');
    choose('Error Correction Level', ['End', 'Enter'], ['L', 'M', 'Q', 'H']);
    expect(update).toHaveBeenLastCalledWith('errorLevel', 'H');
    choose('Model', ['End', 'Enter'], ['1', '2']);
    expect(update).toHaveBeenLastCalledWith('model', '2');
    choose(
      'Version',
      ['End', 'Enter'],
      ['auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    );
    expect(update).toHaveBeenLastCalledWith('version', '10');
    choose(
      'Mask',
      ['End', 'Enter'],
      ['auto', '0', '1', '2', '3', '4', '5', '6', '7'],
    );
    expect(update).toHaveBeenLastCalledWith('mask', '7');
    act(() =>
      root.render(
        createElement(BarcodeBody, {
          data: { barcodeType: 'EAN13', connection: 'false' },
          update,
        }),
      ),
    );
    choose('Connection', ['End', 'Enter'], ['false', 'true']);
    expect(update).toHaveBeenLastCalledWith('connection', 'true');
    choose(
      'Charset',
      ['End', 'Enter'],
      ['UTF-8', 'ISO-8859-1', 'ASCII', 'Shift-JIS', 'GB2312'],
    );
    expect(update).toHaveBeenLastCalledWith('charset', 'GB2312');
    choose('Show Label', ['End', 'Enter'], ['false', 'true']);
    expect(update).toHaveBeenLastCalledWith('showLabel', 'true');
    choose(
      'Label Position',
      ['End', 'Enter'],
      ['Top', 'Bottom', 'Left', 'Right'],
    );
    expect(update).toHaveBeenLastCalledWith('labelPosition', 'Right');
    choose('Add On Label Position', ['End', 'Enter'], ['Top', 'Bottom']);
    expect(update).toHaveBeenLastCalledWith('addOnLabelPosition', 'Bottom');
    choose('Text Align', ['End', 'Enter'], ['Left', 'Center', 'Right']);
    expect(update).toHaveBeenLastCalledWith('textAlign', 'Right');
    act(() =>
      root.render(
        createElement(MoveChartBody, {
          data: {
            mode: 'object',
            sheets: ['Data', 'Report'],
            sheetName: 'Data',
          },
          update,
        }),
      ),
    );
    choose('Object in', ['End', 'Enter'], ['Data', 'Report']);
    expect(update).toHaveBeenLastCalledWith('sheetName', 'Report');
    act(() =>
      root.render(
        createElement(MoveChartBody, {
          data: { mode: 'new', sheets: ['Data'], sheetName: 'Data' },
          update,
        }),
      ),
    );
    expect(
      host.querySelector('[role=combobox][aria-label="Object in"]'),
    ).toHaveProperty('disabled', true);
    const { designer } = fixture();
    const ctx = { designer };
    act(() =>
      root.render(
        createElement(PageSetupPage, { data: { draft: {} }, ctx, update }),
      ),
    );
    choose(
      'Paper size:',
      ['End', 'Enter'],
      [
        'Letter',
        'Tabloid',
        'Legal',
        'Statement',
        'Executive',
        'A3',
        'A4',
        'A5',
        'B4 (JIS)',
        'B5 (JIS)',
      ],
    );
    expect(update).toHaveBeenLastCalledWith('draft.paperName', 'B5 (JIS)');
    act(() =>
      root.render(
        createElement(PageHeaderFooter, { data: { draft: {} }, ctx, update }),
      ),
    );
    choose('Header:', ['ArrowDown', 'Enter']);
    expect(update).toHaveBeenLastCalledWith('draft.header', {
      left: '',
      center: 'Page &P',
      right: '',
    });
    choose('Footer:', ['ArrowDown', 'ArrowDown', 'Enter']);
    expect(update).toHaveBeenLastCalledWith('draft.footer', {
      left: '',
      center: 'Page &P of &N',
      right: '',
    });
  });

  it('keeps Page Setup draft updates, named range pickers, print and header/footer actions', () => {
    const { workbook, designer, print } = fixture();
    workbook.getActiveSheet().setSelection(1, 1, 2, 2);
    const showCustomHeaderFooter = vi.fn();
    Object.assign(designer, { showCustomHeaderFooter });
    const ctx = { designer };
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(PageSetupPage, { data: { draft: {} }, ctx, update }),
      ),
    );
    click(input('Landscape'));
    expect(update).toHaveBeenLastCalledWith('draft.orientation', 2);
    click(input('Fit to:'));
    expect(update).toHaveBeenLastCalledWith('draft.scaling', 'fit');
    click(button('Print Preview'));
    expect(print).toHaveBeenCalledTimes(1);
    act(() =>
      root.render(
        createElement(PageMargins, { data: { draft: {} }, ctx, update }),
      ),
    );
    click(input('Horizontally'));
    expect(update).toHaveBeenLastCalledWith('draft.centerH', true);
    act(() =>
      root.render(
        createElement(PageSheetTab, { data: { draft: {} }, ctx, update }),
      ),
    );
    edit(input('Print area:'), 'A1:D5');
    expect(update).toHaveBeenLastCalledWith('draft.printArea', 'A1:D5');
    click(button('Print area:'));
    // Preserve the pre-migration PageSheetTab reference calculation, including
    // its existing zero-based final row; fixing that is a separate change.
    expect(update).toHaveBeenLastCalledWith('draft.printArea', 'B2:C2');
    click(input('Gridlines'));
    expect(update).toHaveBeenLastCalledWith('draft.printGridlines', true);
    click(input('Over, then down'));
    expect(update).toHaveBeenLastCalledWith('draft.pageOrder', 2);
    act(() =>
      root.render(
        createElement(PageHeaderFooter, { data: { draft: {} }, ctx, update }),
      ),
    );
    click(input('Different first page'));
    expect(update).toHaveBeenLastCalledWith('draft.differentFirstPage', true);
    click(button('Custom Header...'));
    expect(showCustomHeaderFooter).toHaveBeenCalledWith(
      'header',
      {},
      expect.any(Function),
    );
  });
});
