# @opensheets/spread-sheets-reportsheet-addon

Optional report-sheet add-in for OpenSheets. The core already implements
report tabs, their templates, data bindings and paginated previews.
Loading this package checks the host without registering a separate
engine or changing any workbook. Repeated loading is safe.

## Installation

Install the add-in alongside its peer for the reference `spread-sheets` package using npm
aliases for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-reportsheet-addon package name>@npm:@opensheets/spread-sheets-reportsheet-addon@^0.1.0"
```

The add-in has no named or default exports. Import it for its side effect
and access the report APIs through the core.

## Example (TypeScript)

Expand an orders list from a fetched data table, paginate it two records
at a time and generate independent worksheets for the pages. This example
uses no DOM host; pass an HTML host element to the Workbook constructor
for a visible report.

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
  console.log(pages.map(page => page.getRowCount())); // [2, 1]
} finally {
  workbook.destroy();
}
```

## Main API

| API | Purpose |
| --- | --- |
| `workbook.dataManager().addTable(name, options).fetch()` | Load source records before expanding the template. |
| `workbook.addSheetTab(index, name, SheetType.reportSheet)` | Create a report tab attached to the workbook's data manager. |
| `GC.Spread.Report.ReportSheet`, `TemplateSheet` | Report preview and source template classes. |
| `report.getTemplate().setTemplateCell(row, col, settings)` | Describe a cell binding or expansion at zero-based coordinates. |
| `template.setPaginationSetting(settings)` | Configure page divisions; the example identifies the expansion cell by A1 address. |
| `report.refresh()`, `renderMode(mode)` | Regenerate the report or switch between `Design`, `Preview` and `PaginatedPreview`. |
| `report.getRange()`, `getValue(row, col)` | Inspect the rendered area and values. |
| `report.getPagesCount()`, `currentPage(index?)` | Read the number of pages and query/select a zero-based page index. |
| `report.generatePageSheets(addToSpread, nameGenerator?)` | Create static worksheets from a paginated preview; pass false to leave them outside the workbook. |

## Behaviour notes

- Fetch the source records before rendering. Change bound cells on the
  template, not the generated preview, and refresh after editing the
  template; regenerating rebuilds the displayed report.
- Set the pagination settings and switch to `PaginatedPreview` before
  generating page worksheets. In other render modes, `generatePageSheets`
  returns an empty array.
- With `generatePageSheets(false)`, the workbook sheet and tab counts
  remain unchanged and the selected preview page is restored. Use
  `true` to append generated worksheets to the parent workbook.
  Do not assume that the pre-generation sheet count excludes report tabs.

## Migration from earlier imports

The side-effect import and report API are unchanged. Replace earlier default
imports of the core with namespace or named imports:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-reportsheet-addon';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-reportsheet-addon';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.report.reportsheet.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.report.reportsheet.cjs` | CommonJS entry |
| `dist/<file-prefix>.report.reportsheet.min.js` | Browser script tag |
| `dist/<file-prefix>.report.reportsheet.d.ts` / `.d.cts` | Side-effect type declarations |

For script-tag use, load the OpenSheets core first:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-reportsheet-addon/dist/<file-prefix>.report.reportsheet.min.js"></script>
```

A missing core global causes a load-order error in the browser entry;
a supplied namespace without a Workbook constructor produces a warning.

Licence: MIT (see `LICENSE.md`).
