# @opensheets/spread-sheets-print

Browser printing add-in for OpenSheets. The spreadsheet core already provides
print settings, page splitting and the browser print renderer. Loading this
package checks the shared workbook host; it adds no methods and repeated
loading is harmless.

## Installation

Install the add-in and its peer for the reference `spread-sheets` package with npm aliases:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-print package name>@npm:@opensheets/spread-sheets-print@^0.1.0"
```

The add-in has no named or default exports. Import it for its side effect;
all print APIs belong to the spreadsheet core.

## Example (TypeScript)

Populate a sheet, enable grid lines and insert a page break before the third
row. Inspect the page rectangles without opening a browser print dialog.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-print';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Item', 'Qty'],
    ['Pen', 3],
    ['Pad', 2],
    ['Ruler', 1],
  ]);
  const settings = new GC.Spread.Sheets.Print.PrintInfo();
  settings.showGridLine(true);
  sheet.printInfo(settings);
  sheet.setRowPageBreak(2, true);

  console.log(workbook.pageInfo(0));
  // { pages: [
  //   { row: 0, column: 0, rowCount: 2, columnCount: 2 },
  //   { row: 2, column: 0, rowCount: 2, columnCount: 2 },
  // ] }
} finally {
  workbook.destroy();
}
```

In a browser application, call `workbook.print(0)` on the live workbook
(for example from a print button). Printing starts asynchronously and opens
the native print dialog; keep the workbook alive while printing.

## Main API

| API (on the core) | Usage |
| --- | --- |
| `sheet.printInfo()` / `sheet.printInfo(settings)` | Retrieve the current settings or copy an existing `GC.Spread.Sheets.Print.PrintInfo` into the sheet. |
| `PrintInfo` | Set paper size, orientation, margins, grid lines, header/footer, zoom, fit-to-page settings and print ranges. Setters return the settings instance. |
| `sheet.setRowPageBreak(row, enabled)` / `setColumnPageBreak(column, enabled)` | Add or remove a manual break before a zero-based row or column. |
| `workbook.pageInfo(sheetIndex?)` | Return page rectangles with zero-based cell coordinates; omit the index for an array of per-sheet results. This describes pagination, not the filtered print run. |
| `workbook.print(sheetIndex?)` | Print the zero-based sheet index or, without an index, all visible sheets. Invalid indices throw synchronously. |

Print margins and custom paper dimensions use hundredths of an inch.
Print-area start/end indices are zero-based and inclusive. The print
renderer applies `PrintInfo.pageRange()` as a selection of one-based page
numbers (for example, `'1,3-4'`); it does not change the full geometry returned
by `pageInfo()`.

The browser renderer paints pages on canvases in a hidden iframe. Actual
printing requires a browser with canvas and native print support; for
headless inspection use `pageInfo()` instead. The core also exposes
`Print.WorksheetPaginator` and `Print.WorkbookPaginator` at runtime, but these
helpers are not declared in the current public TypeScript contract.

## Migration from earlier imports

The side-effect import is unchanged. Replace the former default import of
the core with a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-print';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-print';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.print.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.sheets.print.cjs` | CommonJS entry |
| `dist/<file-prefix>.sheets.print.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.print.d.ts` / `.d.cts` | Side-effect type declarations |

For browser script tags, load the OpenSheets core before the add-in:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-print/dist/<file-prefix>.sheets.print.min.js"></script>
```

Without a core global, the browser entry throws a load-order error; a
namespace lacking a workbook constructor produces a diagnostic warning.

Licence: MIT (see `LICENSE.md`).
