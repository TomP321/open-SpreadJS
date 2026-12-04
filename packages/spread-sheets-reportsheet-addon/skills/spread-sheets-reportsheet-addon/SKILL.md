---
name: spread-sheets-reportsheet-addon
description: Use when integrating OpenSheets report sheets, installing the report add-in with its core peer, binding template cells to fetched records, configuring paginated previews or generating static page worksheets without inserting them into the workbook.
---

# Build OpenSheets report sheets

## Setup

Install the add-in and its spreadsheet core peer under the aliases used by
the add-in:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-reportsheet-addon package name>@npm:@opensheets/spread-sheets-reportsheet-addon"
```

Use a namespace or named import for the core, not a default import.
The report add-in has no named or default exports; import it for its
side effect. The core already implements ReportSheet, TemplateSheet,
data binding and rendering. The add-in checks the Workbook constructor
without registering another engine or modifying a workbook. Loading it
repeatedly is harmless.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the core's `dist/<file-prefix>.sheets.all.min.js` before
the add-in's `dist/<file-prefix>.report.reportsheet.min.js`, from their respective
alias packages. Missing core globals produce a load-order error; an
incompatible host namespace produces a warning.

## Main API

Use the core namespace rather than importing report classes from the add-in.

| API | Purpose |
| --- | --- |
| `workbook.dataManager().addTable(name, options).fetch()` | Load records before expanding a bound template. |
| `workbook.addSheetTab(index, name, SheetType.reportSheet)` | Create a report tab in the workbook, using its data manager. |
| `GC.Spread.Report.ReportSheet`, `TemplateSheet` | Report preview and source template classes. |
| `report.getTemplate()` | Access the editable report template. |
| `template.setTemplateCell(row, col, settings)` | Set the binding and expansion of a template cell. |
| `report.refresh()` | Regenerate the preview from the template and source data. |
| `report.renderMode(mode)` | Switch between `Design`, `Preview` and `PaginatedPreview`. |
| `report.getRange()`, `report.getValue(row, col)` | Read the currently rendered area and values. |
| `template.setPaginationSetting(settings)` | Set page divisions, identifying the expansion cell by A1 address. |
| `report.getPagesCount()`, `report.currentPage(index?)` | Read page count and query/select the zero-based current page. |
| `report.generatePageSheets(addToSpread, nameGenerator?)` | Generate static worksheets from a paginated preview. False returns independent worksheets; true appends them to the parent workbook. |

Tab, cell and page indices are zero-based. An A1 address in
`paginationDataCell` instead uses spreadsheet notation.

## Working TypeScript example

Fetch three records, expand a list in column A, select the second page
and generate static page worksheets. No DOM host is needed for this example.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-reportsheet-addon';

const workbook = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });
try {
  await workbook.dataManager().addTable('Orders', {
    data: [{ item: 'Pen' }, { item: 'Pen' }, { item: 'Pad' }],
  }).fetch();
  const report = workbook.addSheetTab(0, 'Orders', GC.Spread.Sheets.SheetType.reportSheet);
  if (!(report instanceof GC.Spread.Report.ReportSheet)) {
    throw new Error('Report tab was not created');
  }

  const template = report.getTemplate();
  template.setTemplateCell(0, 0, { type: 'List', binding: 'Orders[item]' });
  report.refresh();
  console.log(report.getValue(2, 0)); // Pad

  template.setPaginationSetting({
    rowPagination: { paginationDataCell: 'A1', rowCountPerPage: 2 },
  });
  report.renderMode('PaginatedPreview');
  console.log(report.getPagesCount()); // 2
  report.currentPage(1);
  console.log(report.getValue(0, 0)); // Pad

  const pages = report.generatePageSheets(false);
  console.log(pages.map(page => page.name())); // ['Orders-1', 'Orders-2']
  console.log(pages.map(page => page.getArray(0, 0, page.getRowCount(), 1)));
  // [[['Pen'], ['Pen']], [['Pad']]]
} finally {
  workbook.destroy();
}
```

The template is the source of the report; edit bound cells there and
refresh rather than relying on edits to the generated preview.
In paginated preview, read values relative to the selected page.
With false, static page generation leaves both workbook sheet and tab
counts unchanged and restores the selected preview page.

## Browser and React lifecycle

For a visible report, create the workbook with a sized HTML host.
With the OpenSheets React wrapper, import the add-in once at application
startup, then use the live workbook from the SpreadSheets initializer
or the `useSpreadSheets` hook within a `SpreadSheetsProvider`. Guard
against null, and perform asynchronous data loading and report creation
outside React render. Use the wrapper's workbook rather than creating
a second one or destroying the wrapper-owned instance. The add-in
provides no React component, context or provider of its own.

## Failure Mode: importing report classes from the add-in

**Wrong:**

```ts
import { ReportSheet } from '@opensheets/spread-sheets-reportsheet-addon';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-reportsheet-addon';
const ReportSheet = GC.Spread.Report.ReportSheet;
```

The class belongs to the core namespace.

## Failure Mode: generating pages in normal preview

Assume the bound report and configured pagination from the example are live.

**Wrong:**

```ts
report.renderMode('Preview');
const staticPages = report.generatePageSheets(false); // []
```

**Correct:**

```ts
report.renderMode('PaginatedPreview');
const staticPages = report.generatePageSheets(false);
```

Setting pagination alone does not switch the render mode.
Page generation returns an empty array outside paginated preview.

## Failure Mode: assuming a report tab is excluded from sheet counts

Assume the workbook contains only the report from the example.

**Wrong:**

```ts
report.generatePageSheets(false);
console.log(workbook.getSheetCount() === 0);
```

**Correct:**

```ts
const sheetCount = workbook.getSheetCount();
const tabCount = workbook.getSheetTabCount();
report.generatePageSheets(false);
console.log(workbook.getSheetCount() === sheetCount); // true
console.log(workbook.getSheetTabCount() === tabCount); // true
```

The report tab itself participates in the sheet count in OpenSheets.
Check the counts relative to their pre-generation values rather than
assuming zero sheets. Use false when the returned pages should stay
outside the workbook.
