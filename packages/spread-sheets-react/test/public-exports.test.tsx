// @vitest-environment jsdom
import { act, useContext, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  Column,
  SpreadSheets,
  Worksheet,
  SpreadSheetsContext,
  SpreadSheetsProvider,
  useSpreadSheets,
  type ColumnProp,
  type IEventTypeObj,
  type SpreadSheetsProp,
  type WorksheetProp,
  type SpreadSheetsProviderProps,
} from '../lib/main.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('accepts exported prop types and delivers the model event through the typed callback', () => {
  const root = createRoot(document.createElement('div'));
  const initialized = vi.fn<(workbook: GC.Spread.Sheets.Workbook) => void>();
  const event = vi.fn();
  const workbookProps: SpreadSheetsProp = {
    hostStyle: { height: 300 },
    workbookInitialized: initialized,
    valueChanged: (description: IEventTypeObj, args) =>
      event(description.type, args.newValue),
  };
  const sheetProps: WorksheetProp = { name: 'Data', rowCount: 50 };
  const columnProps: ColumnProp = { width: 120, headerText: 'Amount' };
  try {
    act(() =>
      root.render(
        <SpreadSheets {...workbookProps}>
          <Worksheet {...sheetProps}>
            <Column {...columnProps} />
          </Worksheet>
        </SpreadSheets>,
      ),
    );
    expect(initialized).toHaveBeenCalledTimes(1);
    const workbook = initialized.mock.calls[0][0];
    const sheet = workbook.getSheet(0);
    expect(sheet.name()).toBe('Data');
    expect(sheet.getRowCount()).toBe(50);
    expect(sheet.getColumnWidth(0)).toBe(120);
    expect(sheet.getValue(0, 0, GC.Spread.Sheets.SheetArea.colHeader)).toBe(
      'Amount',
    );
    workbook
      .commandManager()
      .execute({ cmd: 'editCell', row: 0, col: 0, newValue: 5 });
    expect(event).toHaveBeenCalledExactlyOnceWith(
      GC.Spread.Sheets.Events.ValueChanged,
      5,
    );
  } finally {
    act(() => root.unmount());
  }
});

it('distinguishes an absent provider, an empty provider and a live host in the exported context', () => {
  const root = createRoot(document.createElement('div'));
  const observed = vi.fn();
  const initialized = vi.fn<(workbook: GC.Spread.Sheets.Workbook) => void>();
  const ContextConsumer: FC = () => {
    observed(useContext(SpreadSheetsContext));
    return null;
  };
  const HookConsumer: FC = () => {
    observed(useSpreadSheets());
    return null;
  };
  function renderProvider(showHost: boolean) {
    const providerProps: SpreadSheetsProviderProps = {
      children: (
        <>
          {showHost && <SpreadSheets workbookInitialized={initialized} />}
          <ContextConsumer />
          <HookConsumer />
        </>
      ),
    };
    root.render(<SpreadSheetsProvider {...providerProps} />);
  }
  try {
    act(() => root.render(<ContextConsumer />));
    expect(observed.mock.lastCall).toEqual([undefined]);
    act(() => renderProvider(false));
    expect(observed.mock.calls.slice(-2)).toEqual([[null], [null]]);
    act(() => renderProvider(true));
    expect(initialized).toHaveBeenCalledTimes(1);
    const workbook = initialized.mock.calls[0][0];
    expect(observed.mock.calls.slice(-2)).toEqual([[workbook], [workbook]]);
    act(() => renderProvider(false));
    expect(observed.mock.calls.slice(-2)).toEqual([[null], [null]]);
    expect(workbook.sheets).toEqual([]);
  } finally {
    act(() => root.unmount());
  }
});
