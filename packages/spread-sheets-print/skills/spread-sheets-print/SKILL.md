---
name: spread-sheets-print
description: Use when integrating OpenSheets browser printing, installing the print add-in with its core peer, configuring worksheet print settings, inspecting page geometry, inserting page breaks or troubleshooting print selection and workbook lifecycle.
---

# Print OpenSheets workbooks

## Setup

Install the print add-in and its spreadsheet core peer under the aliases
used by the add-in:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-print package name>@npm:@opensheets/spread-sheets-print"
```

Use a namespace or named import for the core rather than a default import.
Import the print add-in for its side effect only: it has no named or
default exports. The core already implements print settings, pagination
and rendering. The add-in verifies the Workbook constructor without
replacing any APIs; loading it repeatedly is harmless.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the core's `dist/<file-prefix>.sheets.all.min.js` before
the add-in's `dist/<file-prefix>.sheets.print.min.js`, from their respective
alias packages. Missing core globals produce a load-order error; an
incompatible host namespace produces a warning.

## Main API

All the print APIs belong to the spreadsheet core:

| API | Purpose |
| --- | --- |
| `new GC.Spread.Sheets.Print.PrintInfo()` | Create settings for paper, orientation, margins, headers/footers, zoom, fit and print area. Settings methods with no argument read a value; setters return the instance. |
| `sheet.printInfo(settings)` / `sheet.printInfo()` | Apply a copy of the settings to a sheet, or retrieve its current print settings. |
| `sheet.setRowPageBreak(row, enabled)` / `setColumnPageBreak(column, enabled)` | Insert or remove a manual break before a zero-based row or column. |
| `workbook.pageInfo(sheetIndex?)` | Inspect pagination without opening a print dialog. For a single sheet, returns an object with page rectangles; omit the index for per-sheet results. |
| `workbook.print(sheetIndex?)` | Start the browser print pipeline for one zero-based sheet index or all visible sheets if omitted. Returns void; an invalid sheet index throws synchronously. |

Margins and custom paper sizes use hundredths of an inch. The print-area
start and end cell indices are zero-based and inclusive. A setting such
as `PrintInfo.pageRange('1,3-4')` selects one-based pages of the sheet for
printing; it does not filter the rectangles returned by `pageInfo()`.

## Working TypeScript example

Inspect two pages separated by a manual row break, then remove the break.
This example works without a DOM or native printer.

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

  sheet.setRowPageBreak(2, false);
  console.log(workbook.pageInfo(0));
  // { pages: [
  //   { row: 0, column: 0, rowCount: 4, columnCount: 2 },
  // ] }
} finally {
  workbook.destroy();
}
```

Use the public `pageInfo()` entry for geometry rather than the internal
paginator helpers. The runtime also exposes `Print.WorksheetPaginator`
and `Print.WorkbookPaginator`, but those helpers are not declared in the
current public TypeScript contract.

## Browser and React lifecycle

For actual printing, use the live workbook in a browser with canvas and
native print support. The renderer paints pages into a hidden iframe
and the print dialog opens asynchronously. Call `workbook.print(0)`
from a user action, not from React render. Do not destroy the workbook
immediately after calling print.

With the OpenSheets React wrapper, import the add-in once at application
startup. Use the workbook from the SpreadSheets initializer or the
`useSpreadSheets` hook inside a `SpreadSheetsProvider`; guard against null
before invoking print. Let the wrapper manage the workbook's lifetime.
The print add-in itself has no React component or provider.

## Failure Mode: importing print classes from the add-in

**Wrong:**

```ts
import { PrintInfo } from '@opensheets/spread-sheets-print';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-print';
const settings = new GC.Spread.Sheets.Print.PrintInfo();
```

The constructor is on the core namespace, not the side-effect module.

## Failure Mode: confusing displayed row numbers with row indices

Assume the populated sheet from the example is still live, before cleanup.

**Wrong:**

```ts
sheet.setRowPageBreak(3, true); // splits before displayed row 4
```

**Correct:**

```ts
sheet.setRowPageBreak(2, true); // splits before displayed row 3
console.log(workbook.pageInfo(0));
```

Manual breaks use zero-based indices, unlike the one-based page numbers
in a print page range.

## Failure Mode: using the sheet count as a print index

Assume a live workbook hosted in the browser, with the intent to print
its last sheet rather than every visible sheet.

**Wrong:**

```ts
workbook.print(workbook.getSheetCount());
```

**Correct:**

```ts
const sheetCount = workbook.getSheetCount();
if (sheetCount > 0) {
  workbook.print(sheetCount - 1);
}
```

The count is not a valid index; valid indices run from zero to count minus
one. Do not substitute `pageInfo()` for a physical print operation or call
`print()` just to inspect geometry in a headless test.
