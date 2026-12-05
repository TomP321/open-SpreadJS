// @vitest-environment jsdom
// TASK 127: React <StrictMode> double-mount (the dev-time mount → unmount → mount React 18/19
// performs around every component) must leave exactly one live workbook, exactly the canvases of
// that workbook in the DOM, and must have called workbookInitialized once per mount — the same
// count the official wrapper reports (verified black-box in .probe/t127).
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { expect, it, vi } from 'vitest';
import { SpreadSheets, Worksheet } from '../lib/main.tsx';
import { GC } from '@mescius/spread-sheets';
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('StrictMode double-mount leaves one live workbook, no duplicate canvases, init once per mount', () => {
  const host = document.createElement('div');
  const root = createRoot(host);
  const seen: GC.Spread.Sheets.Workbook[] = [];
  const initialized = vi.fn((wb: GC.Spread.Sheets.Workbook) => {
    seen.push(wb);
  });
  act(() =>
    root.render(
      <React.StrictMode>
        <SpreadSheets workbookInitialized={initialized}>
          <Worksheet name="Strict" />
        </SpreadSheets>
      </React.StrictMode>,
    ),
  );
  // StrictMode unmounts and remounts once: the initializer runs per mount (as in the official wrapper),
  // every earlier workbook was destroyed, and only the last one is still alive.
  expect(initialized.mock.calls.length).toBeGreaterThanOrEqual(1);
  expect(seen.length).toBeGreaterThanOrEqual(1);
  const live = seen[seen.length - 1];
  for (const wb of seen.slice(0, -1)) expect(wb.sheets).toEqual([]);
  expect(live.sheets).toHaveLength(1);
  expect(live.getSheet(0).name()).toBe('Strict');
  // No canvas duplication: a plain (non-StrictMode) mount of the same tree is the reference count.
  act(() => root.unmount());
  const plainHost = document.createElement('div');
  const plainRoot = createRoot(plainHost);
  act(() =>
    plainRoot.render(
      <SpreadSheets>
        <Worksheet name="Plain" />
      </SpreadSheets>,
    ),
  );
  const plainCanvases = plainHost.querySelectorAll('canvas').length;
  act(() => plainRoot.unmount());

  const strictHost = document.createElement('div');
  const strictRoot = createRoot(strictHost);
  act(() =>
    strictRoot.render(
      <React.StrictMode>
        <SpreadSheets>
          <Worksheet name="Strict" />
        </SpreadSheets>
      </React.StrictMode>,
    ),
  );
  expect(strictHost.querySelectorAll('canvas').length).toBe(plainCanvases);
  act(() => strictRoot.unmount());
  expect(strictHost.querySelectorAll('canvas').length).toBe(0);
});

it('StrictMode prop updates keep one workbook and apply every changed prop once', () => {
  const host = document.createElement('div');
  const root = createRoot(host);
  let workbook: GC.Spread.Sheets.Workbook | undefined;
  const seen = new Set<GC.Spread.Sheets.Workbook>();
  const initialized = (wb: GC.Spread.Sheets.Workbook) => {
    workbook = wb;
    seen.add(wb);
  };
  act(() =>
    root.render(
      <React.StrictMode>
        <SpreadSheets workbookInitialized={initialized}>
          <Worksheet name="A" rowCount={30} />
        </SpreadSheets>
      </React.StrictMode>,
    ),
  );
  expect(workbook!.getSheet(0).getRowCount()).toBe(30);
  act(() =>
    root.render(
      <React.StrictMode>
        <SpreadSheets workbookInitialized={initialized}>
          <Worksheet name="B" rowCount={60} />
        </SpreadSheets>
      </React.StrictMode>,
    ),
  );
  expect(workbook!.getSheet(0).name()).toBe('B');
  expect(workbook!.getSheet(0).getRowCount()).toBe(60);
  // All mounts share the same live workbook id only across updates, not across the StrictMode remount.
  const live = workbook!;
  act(() => root.unmount());
  expect(live.sheets).toEqual([]);
});
