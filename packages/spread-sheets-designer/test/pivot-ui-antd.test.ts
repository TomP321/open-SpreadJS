// @vitest-environment jsdom
import React, { act, useState, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  InsertPivotTableBody,
  FieldSettingsBody,
  PivotGroupingBody,
  ValueFieldSettingsBody,
  CalculatedFieldBody,
} from '../lib/pivot-dialogs.tsx';
import { PivotItemMenu } from '../lib/pivot-panel.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, DialogData } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { SUBTOTAL_ITEMS } from '../lib/pivot-designer.ts';
import { stubCanvas2d } from './canvas-stub.js';
import type { PivotBodyProps } from '../lib/pivot-ui/types.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();
// The reused FormatDialogContent measures tab widths via Range in browsers.
if (!Range.prototype.getClientRects) {
  Object.defineProperty(Range.prototype, 'getClientRects', {
    configurable: true,
    value: () => [],
  });
}

describe('Ant Design pivot controls', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let data: DialogData;
  let workbook: GC.Spread.Sheets.Workbook;
  const closeDialog = vi.fn();
  const fixture = () => ({
    gc: GC,
    resources: englishResources,
    getWorkbook: () => workbook,
    dialog: null,
    activePivot: () => null,
    closeDialog,
  });
  const render = (Body: FC<PivotBodyProps>, initial: DialogData): void => {
    const Harness: FC = () => {
      const [state, setState] = useState(initial);
      data = state;
      // This fixture implements the Designer methods called by the body.
      const designer = fixture() as unknown as DesignerApi;
      return React.createElement(Body, {
        designer,
        data: state,
        update: (key, value) => {
          if (key) setState((prev) => ({ ...prev, [key]: value }));
        },
      });
    };
    act(() => root.render(React.createElement(Harness)));
  };
  const named = (
    selector: string,
    name: string,
    scope: ParentNode = host,
  ): HTMLElement => {
    const element = [...scope.querySelectorAll<HTMLElement>(selector)].find(
      (item) =>
        item.getAttribute('aria-label') === name ||
        item.textContent?.trim() === name ||
        (item instanceof HTMLInputElement &&
          item.labels &&
          [...item.labels].some((label) => label.textContent?.trim() === name)),
    );
    expect(element, name).toBeDefined();
    return element!;
  };
  const click = (selector: string, name: string): void => {
    act(() => named(selector, name).click());
  };
  const edit = (name: string, value: string): void => {
    const input = named('input', name);
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    closeDialog.mockClear();
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  });

  it('changes placement and enables the same location binding', () => {
    render(InsertPivotTableBody, {
      placement: 'new',
      range: 'Data!A1:B5',
      location: '',
    });
    expect((named('input', 'Location') as HTMLInputElement).disabled).toBe(
      true,
    );
    click('input[type=radio]', 'Existing Worksheet');
    expect(data.placement).toBe('existing');
    expect((named('input', 'Location') as HTMLInputElement).disabled).toBe(
      false,
    );
    edit('Location', 'Data!D1');
    edit('Table/Range', 'Data!A1:B8');
    expect(data).toEqual({
      placement: 'existing',
      range: 'Data!A1:B8',
      location: 'Data!D1',
    });
  });

  it('toggles grouping units and retains the string interval binding', () => {
    render(PivotGroupingBody, {
      kind: 'date',
      bys: [false, false, false, false, true, true, true],
      interval: '1',
    });
    const options = [...host.querySelectorAll<HTMLElement>('[role=option]')];
    expect(options).toHaveLength(7);
    const interval = named(
      '[role=spinbutton]',
      'Number of days:',
    ) as HTMLInputElement;
    expect(interval.disabled).toBe(true);
    act(() => options[3].click());
    expect(data.bys).toEqual([false, false, false, true, true, true, true]);
    expect(interval.disabled).toBe(false);
    edit('Number of days:', '5');
    expect(data.interval).toBe('5');
  });

  it('retains the full subtotal list and commits the chosen value', () => {
    render(ValueFieldSettingsBody, { subtotal: 8, customName: 'Total' });
    expect(
      [...host.querySelectorAll('[role=option]')].map((option) =>
        option.textContent?.trim(),
      ),
    ).toEqual(SUBTOTAL_ITEMS.map((item) => item.text));
    click('[role=option]', 'Count Numbers');
    expect(data.subtotal).toBe(2);
    edit('Custom Name', 'Count');
    expect(data.customName).toBe('Count');
    click('button', 'OK');
    expect(closeDialog).toHaveBeenCalledExactlyOnceWith(
      'pivotValueFieldSettingsDialogTemplate',
      true,
    );
  });

  it('opens the nested format modal and cancels without submitting the pivot settings', async () => {
    render(ValueFieldSettingsBody, {
      subtotal: 8,
      customName: 'Total',
      format: '0.00',
    });
    await act(async () => {
      named('button', 'Number Format').click();
    });
    const modal = document.querySelector<HTMLElement>('[role=dialog]');
    expect(modal).not.toBeNull();
    expect(modal?.textContent).toContain('Format Cells');
    expect(
      modal?.querySelector('[data-template="pivotNumberFormatDialog"]'),
    ).not.toBeNull();
    await act(async () => {
      named('button', 'Cancel', modal!).click();
    });
    expect(data.format).toBe('0.00');
    expect(closeDialog).not.toHaveBeenCalled();
    expect(named('input', 'Custom Name')).toHaveProperty('value', 'Total');
  });

  it('preserves custom subtotal multiselection and print settings across tabs', () => {
    render(FieldSettingsBody, { subtotals: 'automatic', customFunctions: [] });
    click('input[type=radio]', 'Custom');
    click('[role=option]', 'Sum');
    click('[role=option]', 'Count');
    expect(data.customFunctions).toEqual(['Sum', 'Count']);
    click('[role=tab]', 'Layout & Print');
    click('input[type=checkbox]', 'Show items with no data');
    expect(data.showNoData).toBe(true);
    click('[role=tab]', 'Subtotals');
    expect(named('[role=option]', 'Sum').getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(named('[role=option]', 'Count').getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('inserts quoted field references into the formula binding', () => {
    render(CalculatedFieldBody, {
      formula: '= 0',
      sourceFields: ['Region', 'Total Sales'],
    });
    click('[role=option]', 'Total Sales');
    click('button', 'Insert Field');
    expect(data.formula).toBe("= 0 'Total Sales'");
    expect((named('input', 'Formula') as HTMLInputElement).value).toBe(
      data.formula,
    );
  });

  it('dispatches the menu command with the original field target still set', () => {
    const sheet = workbook.getActiveSheet();
    sheet.name('Data');
    sheet.setArray(0, 0, [
      ['Region', 'Amount'],
      ['North', 10],
      ['South', 20],
    ]);
    sheet.tables.add('Source1', 0, 0, 3, 2);
    const P = GC.Spread.Pivot;
    sheet.pivotTables.add(
      'PivotTable1',
      'Source1',
      8,
      1,
      P.PivotTableLayoutType.compact,
      P.PivotTableThemes.medium2,
    );
    const pivot = sheet.pivotTables.get('PivotTable1');
    pivot.add('Region', 'Region', P.PivotTableFieldType.rowField);
    const target = { fieldName: 'Region', x: 10, y: 20, nonce: 1 };
    const designer = {
      ...fixture(),
      _pivotFieldListName: 'PivotTable1',
      _pivotItemMenu: target as typeof target | null,
      subscribe: () => () => undefined,
      getVersion: () => 0,
      invalidate: vi.fn(),
      executeSpecial: vi.fn(() =>
        expect(designer._pivotItemMenu).toEqual(target),
      ),
    };
    // Fixture exposes the actual pivot model plus the fields consumed by the menu.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(PivotItemMenu),
        ),
      ),
    );
    expect(
      named('[role=menuitem]', 'Move Up').getAttribute('aria-disabled'),
    ).toBe('true');
    expect(
      named('[role=menuitem]', 'Move to Row Labels').getAttribute(
        'aria-disabled',
      ),
    ).toBe('true');
    click('[role=menuitem]', 'Move to Values');
    expect(designer.executeSpecial).toHaveBeenCalledExactlyOnceWith(
      'pivotItemToValues',
      null,
    );
    expect(designer._pivotItemMenu).toBeNull();
  });
});
