---
name: spread-sheets-pdf
description: Use when integrating OpenSheets vector PDF export, installing its PDF add-in with the core peer, exporting workbook print pages, configuring PDF fonts, or troubleshooting callbacks, sheet selection and browser load order.
---

# Export OpenSheets workbooks to PDF

## Setup

Install the PDF add-in and its spreadsheet core peer under the aliases
used by the add-in:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-pdf package name>@npm:@opensheets/spread-sheets-pdf"
```

Use a namespace or named import for the core, not a default import.
Import the PDF add-in for its side effect only: it has no named or default
exports. The core already implements PDF generation and font management.
The add-in checks that the core provides a Workbook constructor; repeated
loading does not change the core or create a workbook.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the core's `dist/<file-prefix>.sheets.all.min.js` before
the add-in's `dist/<file-prefix>.sheets.pdf.min.js`, from their respective
alias packages. Without a core global the browser entry throws a load-order
error; if a namespace is supplied but has no Workbook constructor, the
add-in logs a diagnostic warning.

## Main API

Use the core workbook, worksheet and PDF namespace:

| API | Purpose |
| --- | --- |
| `workbook.savePDF(success, error, options?, sheetIndex?)` | Start asynchronous export. Success receives PDF data as an `application/pdf` Blob in hosts with Blob support; failure receives `{ errorCode, errorMessage }`. The method itself returns void. |
| `sheet.printInfo()` | Access the sheet's print settings (page size, margins, print ranges and pagination). |
| `GC.Spread.Sheets.PDF.PDFFontsManager.registerFont(name, faces)` | Register actual TrueType font data for one or more of normal, bold, italic and boldItalic. |
| `GC.Spread.Sheets.PDF.PDFFontsManager.fallbackFont(family)` | Select a fallback by registered family name; pass an empty string to clear it, or omit the argument to query the setting. |

PDF pages use the same pagination and print renderer as browser printing.
Configure the sheet's print settings before export. Omit the sheet index
to export every visible worksheet, or pass a zero-based index in the
workbook's sheet collection. An empty printable target can yield a valid
PDF with zero pages. The metadata options include title, author, subject,
keywords and creator.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pdf';

async function createPdf(): Promise<Blob> {
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    workbook.getActiveSheet().setArray(0, 0, [
      ['Item', 'Quantity'],
      ['Notebook', 3],
    ]);
    return await new Promise<Blob>((resolve, reject) => {
      workbook.savePDF(resolve, reject, { title: 'Inventory' }, 0);
    });
  } finally {
    workbook.destroy();
  }
}
```

This function does not require a DOM host. The caller awaits the Blob and
decides whether to download, display or upload it. Keep the workbook alive
until the success or error callback completes.

In React, import the add-in once at application startup. Export the live
workbook supplied by the SpreadSheets initializer or by `useSpreadSheets`
inside its provider (guard against null). Invoke export from a user action,
not during render, and do not destroy a wrapper-owned workbook. This add-in
does not export a React component.

## Font and rendering limitations

Font registration and fallback settings are shared across workbooks using
the same core module. Register actual TrueType bytes or a base64-encoded
font program before selecting that family as a fallback. Registering a
family does not change the cell's font or install the font in the browser.
Clear the fallback when it is no longer needed, taking other workbooks
into account.

Without a matching registered font or appropriate fallback, the PDF uses
built-in fonts with limited character coverage. Characters outside that
encoding may appear as question marks. Unsupported drawing operations
can be approximated and reported in the console even when export succeeds.
The add-in does not supply font files.

The following snippets assume `workbook` is an initialized live workbook
with populated cells and the core import is in scope.

## Failure Mode: awaiting the void return of savePDF

**Wrong:**

```ts
const pdf = await workbook.savePDF();
```

**Correct:**

```ts
const pdf = await new Promise<Blob>((resolve, reject) => {
  workbook.savePDF(resolve, reject);
});
```

The Blob arrives through the success callback, not the return value.
Handle callback errors (which are objects with an error code and message),
and do not tear down the workbook before the Promise settles.

## Failure Mode: using the sheet count as the last sheet index

**Wrong:**

```ts
workbook.savePDF(console.log, console.error, {}, workbook.getSheetCount());
```

**Correct:**

```ts
if (workbook.getSheetCount() > 0) {
  workbook.savePDF(console.log, console.error, {}, workbook.getSheetCount() - 1);
}
```

An index equal to the sheet count is out of range and reaches the error
callback. Use an index from zero to the sheet count minus one.

## Failure Mode: registering a font with no face data

**Wrong:**

```ts
GC.Spread.Sheets.PDF.PDFFontsManager.registerFont('Inventory Font', {});
```

**Correct:**

```ts
function configurePdfFont(normalTrueTypeBase64: string) {
  const fonts = GC.Spread.Sheets.PDF.PDFFontsManager;
  fonts.registerFont('Inventory Font', { normal: normalTrueTypeBase64 });
  fonts.fallbackFont('Inventory Font');
}
```

Supply valid TrueType data obtained by the application (not just a family
name or a URL). Missing face data and invalid font programs are rejected.
