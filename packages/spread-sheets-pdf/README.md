# @opensheets/spread-sheets-pdf

Vector PDF export add-in for OpenSheets. The spreadsheet core already contains
the PDF writer and font registry. Loading this add-in checks the shared core
host; it does not register new methods or create another workbook instance.
Repeated loading is harmless.

## Installation

Install the add-in and its peer for the reference `spread-sheets` package using npm aliases
for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-pdf package name>@npm:@opensheets/spread-sheets-pdf@^0.1.0"
```

The add-in has no named or default exports. Import it for its side effect,
then use the PDF API of the spreadsheet core.

## Example (TypeScript)

Create a workbook, populate a sheet, and export that sheet to a PDF Blob.
Wait for completion before destroying the workbook. The example does not
need a DOM host.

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

The function returns PDF data; downloading or displaying it is the
application's responsibility.

## Main API

Access these members through the core namespace, not the PDF add-in:

| API | Usage |
| --- | --- |
| `workbook.savePDF(success, error, options?, sheetIndex?)` | Export printable pages asynchronously; success receives an `application/pdf` Blob, failure receives an object with `errorCode` and `errorMessage`. |
| `sheet.printInfo()` | Configure pagination, paper size, margins and print ranges before export. |
| `GC.Spread.Sheets.PDF.PDFFontsManager.registerFont(name, faces)` | Register TrueType font data for a family with at least one of `normal`, `bold`, `italic` or `boldItalic`; invalid data is rejected. |
| `GC.Spread.Sheets.PDF.PDFFontsManager.fallbackFont(family)` | Select a registered fallback family for text whose font cannot be resolved; pass an empty string to clear the setting. |

Omit `sheetIndex` to export all visible sheets, or pass a zero-based sheet
index to select one. An invalid index is reported through the error callback.
An empty printable target can produce a valid PDF with zero pages.

The optional PDF metadata object supports `title`, `author`, `subject`,
`keywords` and `creator`. Font registration and fallback settings are shared
across workbooks using the same core instance.

## Known limitations

The export uses the spreadsheet print renderer with a PDF drawing target.
Unsupported drawing operations can be approximated and reported in the
developer console. Without an appropriate registered TrueType font or
fallback, text uses built-in PDF fonts with limited character coverage;
characters outside the supported encoding can appear as question marks.
The add-in does not supply additional fonts.

## Migration from earlier imports

The side-effect import is unchanged. Replace the former default import of
the spreadsheet core with a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pdf';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pdf';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.pdf.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.sheets.pdf.cjs` | CommonJS entry |
| `dist/<file-prefix>.sheets.pdf.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.pdf.d.ts` / `.d.cts` | Side-effect type declarations |

For browser script tags, load the OpenSheets core first:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-pdf/dist/<file-prefix>.sheets.pdf.min.js"></script>
```

Without a core global the browser entry throws a load-order error; a
supplied namespace without a workbook constructor produces a diagnostic
warning.

Licence: MIT (see `LICENSE.md`).
