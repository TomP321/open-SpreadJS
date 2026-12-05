// @vitest-environment jsdom
import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import type { GC } from '@mescius/spread-sheets';
import {
  SpreadSheets,
  SpreadSheetsProvider,
  useSpreadSheets,
} from '../lib/main.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('exposes the current workbook through the provider without subscribing to cell edits', () => {
  const root = createRoot(document.createElement('div'));
  const initialized = vi.fn();
  const observed = vi.fn();
  function Consumer() {
    observed(useSpreadSheets());
    return null;
  }
  function render(show: boolean) {
    root.render(
      <StrictMode>
        <SpreadSheetsProvider>
          {show && <SpreadSheets workbookInitialized={initialized} />}
          <Consumer />
        </SpreadSheetsProvider>
      </StrictMode>,
    );
  }
  try {
    act(() => render(true));
    const workbook: GC.Spread.Sheets.Workbook = initialized.mock.lastCall![0];
    expect(observed.mock.lastCall).toEqual([workbook]);
    const renderCount = observed.mock.calls.length;
    act(() => workbook.getSheet(0).setValue(0, 0, 'edited'));
    expect(observed).toHaveBeenCalledTimes(renderCount);
    act(() => render(false));
    expect(observed.mock.lastCall).toEqual([null]);
    expect(workbook.sheets).toEqual([]);
  } finally {
    act(() => root.unmount());
  }
});

it('throws if useSpreadSheets is used outside its provider', () => {
  const root = createRoot(document.createElement('div'));
  function Consumer() {
    useSpreadSheets();
    return null;
  }
  try {
    expect(() => act(() => root.render(<Consumer />))).toThrow(
      'useSpreadSheets must be used within a SpreadSheetsProvider',
    );
  } finally {
    act(() => root.unmount());
  }
});
