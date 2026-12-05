// @vitest-environment jsdom
import { act, createElement, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { PivotFieldListPanel } from '../lib/pivot-panel.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, DockPane } from '../lib/designer-api.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
stubCanvas2d();

it('keeps the pivot panel across targets and hiding, and cleans up its host on detach', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  [
    ['Region', 'Sales'],
    ['North', 1],
    ['South', 2],
  ].forEach((row, r) => row.forEach((value, c) => sheet.setValue(r, c, value)));
  sheet.tables.add('Source1', 0, 0, 3, 2, undefined, { showHeader: true });
  const P = GC.Spread.Pivot;
  const first = sheet.pivotTables.add(
    'First',
    'Source1',
    8,
    1,
    P.PivotTableLayoutType.compact,
    P.PivotTableThemes.medium2,
  );
  const second = sheet.pivotTables.add(
    'Second',
    'Source1',
    16,
    1,
    P.PivotTableLayoutType.compact,
    P.PivotTableThemes.medium2,
  );
  first.add('Region', 'Region', P.PivotTableFieldType.rowField);
  second.add('Sales', 'Sales', P.PivotTableFieldType.rowField);
  const designer = {
    gc: GC,
    getWorkbook: () => workbook,
    resources: {
      pivotPanel: { title: 'Campi pivot', search: 'Cerca', areaRows: 'Righe' },
    },
    subscribe: () => () => undefined,
    getVersion: () => 0,
    invalidate: vi.fn(),
    _dockPanes: ['pivot'] as DockPane[],
    _dockActive: 'pivot',
    pivotFieldListOpen: true,
    _pivotFieldListName: 'First',
    _pivotItemMenu: null,
  };
  const render = () =>
    act(() =>
      root.render(
        createElement(
          StrictMode,
          null,
          createElement(
            DesignerContext.Provider,
            {
              // The fixture provides the field-list state, workbook and subscriptions used by the panel.
              value: designer as unknown as DesignerApi,
            },
            createElement(PivotFieldListPanel),
          ),
        ),
      ),
    );
  const pivotHost = () =>
    host.querySelector<HTMLDivElement>('.gc-designer-pivot-table-fields-host')!;
  const drop = (element: HTMLElement) =>
    act(() => element.dispatchEvent(new Event('drop', { bubbles: true })));
  try {
    render();
    const element = pivotHost();
    const panel = P.PivotPanel.findControl(element);
    expect(panel).toBeTruthy();
    expect(element.querySelector('h2')?.textContent).toBe('Campi pivot');
    const attach = vi.spyOn(panel, 'attach');
    designer.pivotFieldListOpen = false;
    render();
    expect(pivotHost()).toBe(element);
    expect(P.PivotPanel.findControl(element)).toBe(panel);
    expect(attach).not.toHaveBeenCalled();
    designer._pivotFieldListName = 'Second';
    render();
    expect(P.PivotPanel.findControl(element)).toBe(panel);
    expect(attach).toHaveBeenCalledExactlyOnceWith(second);
    second.name('Renamed');
    designer._pivotFieldListName = 'Renamed';
    render();
    expect(attach).toHaveBeenCalledTimes(2);
    expect(attach).toHaveBeenLastCalledWith(second);
    expect(P.PivotPanel.findControl(element)).toBe(panel);
    const chevron = element.querySelector<HTMLElement>(
      '.gc-panel-field-area-list-item-dropdown, .gc-panel-field-dropdown',
    )!;
    const item = chevron.closest<HTMLElement>(
      '.gc-panel-area-item, .gc-panel-all-field-item',
    )!;
    act(() => chevron.click());
    expect(designer._pivotItemMenu).toMatchObject({ nonce: 1 });
    drop(element);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      16, 1,
    ]);
    const caption = document.createElement('h2');
    caption.textContent = 'PivotTable Fields';
    await act(async () => {
      element.append(caption);
    });
    expect(caption.textContent).toBe('Campi pivot');
    const destroy = vi.spyOn(panel, 'destroy');
    act(() => root.render(null));
    expect(destroy).toHaveBeenCalledOnce();
    expect(P.PivotPanel.findControl(element)).toBeUndefined();
    sheet.setActiveCell(0, 0);
    drop(element);
    expect(sheet.getActiveRowIndex()).toBe(0);
    act(() => {
      element.append(item);
      chevron.click();
    });
    expect(designer._pivotItemMenu).toMatchObject({ nonce: 1 });
    const detachedCaption = document.createElement('h2');
    detachedCaption.textContent = 'PivotTable Fields';
    await act(async () => {
      element.append(detachedCaption);
    });
    expect(detachedCaption.textContent).toBe('PivotTable Fields');
    render();
    expect(P.PivotPanel.findControl(pivotHost())).toBeTruthy();
    expect(pivotHost()).not.toBe(element);
  } finally {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  }
});
