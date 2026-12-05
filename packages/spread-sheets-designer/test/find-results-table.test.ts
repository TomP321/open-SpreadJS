// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FindResultsSection } from '../lib/dialogs/FindDialog.tsx';
import { FindResultsTable } from '../lib/dialogs/FindResultsTable.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const rows = [
  { book: 'Book1', sheet: 'Data', cell: 'B2', value: 'North' },
  { book: 'Book1', sheet: 'Other', cell: 'A1', value: 'South' },
  { book: 'Book1', sheet: 'Data', cell: 'B2', value: 'North' },
];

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

const readRows = (table: HTMLTableElement): string[][] =>
  Array.from(table.rows, (row) =>
    Array.from(row.cells, (cell) => cell.textContent ?? ''),
  );

describe('Find/Replace result tables', () => {
  it('shows the count and ordered sheet, cell and value data only while results are visible', () => {
    act(() =>
      root.render(
        createElement(FindResultsSection, {
          data: { resultsShown: false, results: rows },
        }),
      ),
    );
    expect(host.querySelector('table')).toBeNull();

    act(() =>
      root.render(
        createElement(FindResultsSection, {
          data: {
            resultsShown: true,
            results: rows,
            resultsLabel: '3 cell(s) found',
          },
        }),
      ),
    );
    expect(host.textContent).toContain('3 cell(s) found');
    const table = host.querySelector<HTMLTableElement>(
      'table[aria-label="Search results"]',
    )!;
    expect(table).not.toBeNull();
    expect(table.tHead).toBeNull();
    expect(readRows(table)).toEqual(
      rows.map(({ sheet, cell, value }) => [sheet, cell, value]),
    );
    expect(host.querySelector('button, input, a, [tabindex="0"]')).toBeNull();

    act(() =>
      root.render(
        createElement(FindResultsSection, {
          data: {
            resultsShown: true,
            results: [],
            resultsLabel: '0 cell(s) found',
          },
        }),
      ),
    );
    expect(host.textContent?.trim()).toBe('0 cell(s) found');
  });

  it('preserves the book column for the generic result-list template', () => {
    act(() =>
      root.render(
        createElement(FindResultsTable, {
          rows,
          includeBook: true,
          className: 'gc-find-results-list',
        }),
      ),
    );
    const table = host.querySelector('table')!;
    expect(table).not.toBeNull();
    expect(table.tHead).toBeNull();
    expect(readRows(table)).toEqual(
      rows.map(({ book, sheet, cell, value }) => [book, sheet, cell, value]),
    );
  });
});
