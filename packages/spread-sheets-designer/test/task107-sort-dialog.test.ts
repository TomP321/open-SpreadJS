/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 107 item 2 (probe G, `.probe/t107/sort5.js` + the fresh-page dialog dump on the trial):
 * the custom Sort dialog of the trial opens with "My data has headers" UNchecked for a single
 * active cell inside a text-headed block — the level then names the column "Column C" (a space
 * between the word and the letter) — and CHECKED when the block itself (several rows) is
 * selected, where the column is named by its header text. The toolbar's two reorder buttons are
 * icon-only but carry the accessible names "Move Up"/"Move Down".
 */
import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GC } from '@mescius/spread-sheets';
import { columnLabels } from '../lib/data-engine.ts';
import type { SortLevel } from '../lib/data-engine.ts';
import {
  SortDialogBody,
  sortDataFromSelection,
} from '../lib/dialogs/DataDialogs.tsx';

const DATA = [
  ['Region', 'Q1', 'Total'],
  ['North', 10, 100],
  ['South', 20, 100],
  ['East', 30, 100],
  ['West', 5, 100],
];

function makeDesigner(selection: [number, number, number, number]): {
  d: any;
  sheet: any;
} {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  DATA.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  sheet.setSelection(...selection);
  return {
    d: {
      gc: GC,
      spreadsheet: workbook,
      getWorkbook: () => workbook,
      invalidate: () => undefined,
    },
    sheet,
  };
}

describe('custom Sort dialog defaults (trial probe G)', () => {
  it('a single active cell keeps the headers box off and names the column "Column C"', () => {
    const { d } = makeDesigner([0, 2, 1, 1]);
    const data = sortDataFromSelection(d as never) as any;
    expect(data.hasHeaders).toBe(false);
    expect(data.region).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
    // TASK 146 battery (sort-filter/customSortEditing + customSortData, official struct dumps
    // `.probe/t146/struct-sort-filter-official.json` "Sort by" combo empty; behavior pair
    // `beh-customSortData-ok`: OK with no column picked is refused and the dialog stays open):
    // the trial opens the FIRST level with NO column preselected (TASK 107 probe G predated this).
    expect(data.levels[0].column).toBe(-1);
    /* TASK 107: the trial's Sort dialog spells the column "Column C" (with a space) when the
     * headers box is off, while its Remove Duplicates dialog spells the same column "ColumnC". */
    expect(
      columnLabels(d.getWorkbook().getActiveSheet(), data.region, false, true),
    ).toEqual(['Column A', 'Column B', 'Column C']);
    expect(
      columnLabels(d.getWorkbook().getActiveSheet(), data.region, false),
    ).toEqual(['ColumnA', 'ColumnB', 'ColumnC']);
  });

  it('selecting the block turns the headers box on and names the columns by their headers', () => {
    const { d } = makeDesigner([0, 0, 5, 3]);
    const data = sortDataFromSelection(d as never) as any;
    expect(data.hasHeaders).toBe(true);
    expect(
      columnLabels(d.getWorkbook().getActiveSheet(), data.region, true),
    ).toEqual(['Region', 'Q1', 'Total']);
  });

  it('TASK 112: a single cell BELOW a header-like row opens checked and names the column "Q1"', () => {
    // Measured on the trial (`.probe/t112`, the task64 sort flow after the selection collapsed to
    // one cell): B2 active, header row above -> "My data has headers" checked, "Sort by Q1".
    const { d } = makeDesigner([1, 1, 1, 1]);
    const data = sortDataFromSelection(d as never) as any;
    expect(
      data.hasHeaders,
      'the line above the lone cell is the header candidate',
    ).toBe(true);
    expect(
      data.levels[0].column,
      'the trial opens the level with an empty "Sort by" (TASK 146 struct dump)',
    ).toBe(-1);
    expect(
      columnLabels(
        d.getWorkbook().getActiveSheet(),
        data.region,
        data.hasHeaders,
        true,
      )[1],
    ).toBe('Q1');
  });

  it('a selection that starts below the header row still expands to the current region (headers on)', () => {
    // TASK 146 battery (sort-filter/customSortEditing.checked, official struct dump: selection
    // B2:C5 in the A1:C5 block opens "My data has headers" CHECKED; behavior pairs agree).
    const { d } = makeDesigner([1, 0, 4, 3]);
    const data = sortDataFromSelection(d as never) as any;
    expect(data.region).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
    expect(data.hasHeaders).toBe(true);
    expect(
      columnLabels(d.getWorkbook().getActiveSheet(), data.region, true),
    ).toEqual(['Region', 'Q1', 'Total']);
  });

  it("TASK 113 (re-probed): a single cell BELOW the block's first row keeps the headers box on", () => {
    // Trial measurement (.probe/t113/sort-rule-probe.mjs): B2 selected alone → "Sort by Q1",
    // checked; the same trial state produced from an F2:F5 selection + setActiveCell(1,1)
    // (the task64-dialogs flow) behaves identically because setActiveCell collapses the
    // selection to the cell on both sides. TASK 107's C1 case (the cell IS the first row)
    // stays unchecked — the header line must be above the selection.
    const { d } = makeDesigner([1, 1, 1, 1]);
    d.getWorkbook().getActiveSheet().setActiveCell(1, 1);
    const data = sortDataFromSelection(d as never) as any;
    expect(data.hasHeaders).toBe(true);
    expect(data.levels[0].column).toBe(-1); // TASK 146 struct dump: the "Sort by" combo opens empty
    expect(
      columnLabels(d.getWorkbook().getActiveSheet(), data.region, true),
    ).toEqual(['Region', 'Q1', 'Total']);
  });

  it('the trial keeps the level list between dialog openings', () => {
    const { d } = makeDesigner([0, 0, 5, 3]);
    const previous: {
      levels: SortLevel[];
      hasHeaders: boolean;
      byRows: boolean;
    } = {
      levels: [
        { column: 1, sortOn: 'Values', order: 'Z to A', color: '' },
        { column: -1, sortOn: 'Values', order: 'A to Z', color: '' },
      ],
      hasHeaders: true,
      byRows: true,
    };
    const data = sortDataFromSelection(d as never, previous) as any;
    expect(
      data.levels.map((level: any) => [level.column, level.order]),
    ).toEqual([
      [1, 'Z to A'],
      [-1, 'A to Z'],
    ]);
  });

  it('the toolbar reorder buttons carry the trial names "Move Up" and "Move Down"', () => {
    const { d } = makeDesigner([0, 0, 5, 3]);
    const data = sortDataFromSelection(d as never) as any;
    data.levels = [
      { column: 0, sortOn: 'Values', order: 'A to Z', color: '' },
      { column: 1, sortOn: 'Values', order: 'A to Z', color: '' },
    ];
    data.selected = 1;
    const html = renderToStaticMarkup(
      React.createElement(SortDialogBody, {
        designer: d as never,
        data,
        update: () => undefined,
      }),
    );
    expect(html).toContain('aria-label="Move Up"');
    expect(html).toContain('aria-label="Move Down"');
    expect(html).toContain('Add Level');
    expect(html).toContain('Delete Level');
    expect(html).toContain('Copy Level');
    expect(html).toContain('My data has headers');
  });
});
