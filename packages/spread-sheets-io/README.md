# @opensheets/spread-sheets-io

Optional file import/export plugin for OpenSheets. Loading it adds file operations
to the existing workbook; it does not create another workbook or bundle another
copy of the core. Format coverage is partial.

## Installation

Install the plugin and its peer for the reference `spread-sheets` package using npm aliases for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-io package name>@npm:@opensheets/spread-sheets-io@^0.1.0"
```

The IO package has no named or default exports. Import it for its side effects
before calling the file methods on a workbook from the same core instance.

## Example (TypeScript)

Export an example workbook to an XLSX Blob and load that file into another workbook.
A headless workbook works without a DOM host; pass a host element to the constructor
if you also need the spreadsheet UI.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';

const { Workbook, FileType } = GC.Spread.Sheets;
const source = new Workbook();
const target = new Workbook();

async function roundTrip(): Promise<void> {
  try {
    source.getActiveSheet().setValue(0, 0, 'Quarterly report');
    const blob = await new Promise<Blob>((resolve, reject) =>
      source.export(resolve, reject, { fileType: FileType.excel }),
    );
    const file = new File([blob], 'report.xlsx');
    await new Promise<void>((resolve, reject) =>
      target.import(file, () => resolve(), reject, { fileType: FileType.excel }),
    );
    console.log(target.getActiveSheet().getValue(0, 0)); // Quarterly report
  } finally {
    source.destroy();
    target.destroy();
  }
}

void roundTrip().catch(console.error);
```

## Main API

The methods and option types belong to `GC.Spread.Sheets` in the core.
All four methods return `void`; use their success/error callbacks for results.

| Method | Purpose |
| --- | --- |
| `workbook.import(file, success, error, options)` | Load XLSX (default), SSJSON or CSV using `FileType`. CSV replaces the active sheet's data; workbook formats load the model. |
| `workbook.export(success, error, options)` | Serialize the workbook (or a sheet/range for CSV) and pass a Blob to success. |
| `workbook.open(file, success, error, options)` | Load SJS, or delegate to Excel import for a file named with an .xlsx, .xltx, .xlsm or .xltm extension. |
| `workbook.save(success, error, options)` | Serialize the workbook as an SJS ZIP archive and pass a Blob to success. |

XLSX import and SJS open/save complete asynchronously. CSV and SSJSON exports can
call success before returning. Successful imports pass an empty object for XLSX
and the string `'file loaded'` for CSV/SSJSON; successful open passes an empty object.
Invalid files and unsupported options can report an object with `errorCode` and
`errorMessage` to the error callback. Do not rely on every failure being asynchronous.

### Format coverage and limits

- **XLSX:** basic cell values, formulas, styles, sheet layout and common worksheet
  features. Password-protected XLSX is supported for the implemented encryption
  variant; other variants are not guaranteed. XLSX/XLTX/XLSM/XLTM content types are
  written, but this is not support for authoring or running macros.
- **SSJSON:** uses the core's workbook serialization; `includeStyles: false` and
  `includeFormulas: false` omit the corresponding data.
- **CSV:** import reads text into the active sheet; export writes displayed text as
  UTF-8 with configurable row/column delimiters and an optional zero-based range.
  Import can select a `TextDecoder` encoding. CSV does not retain workbook features.
- **SJS:** basic ZIP/JSON open/save is implemented, but advanced options, custom
  themes and complex cross-format round trips remain partial.

Unsupported options such as `frozenColumnsAsRowHeaders`, `frozenRowsAsColumnHeaders`,
`saveR1C1Formula`, `incrementalLoad` and `convertSheetTableToDataTable` report
`NotImplemented` when enabled. Other unsupported XLSX features may produce warnings
while the file is still written or read. Validate the data and features important to
your application; full format fidelity is not guaranteed.

## Migration from earlier imports

The IO side-effect import and callback API are unchanged. If older consumer code
uses the core's former default export, switch to a named or namespace import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.io.esm.js` | ESM (side-effect import) |
| `dist/<file-prefix>.sheets.io.cjs` | CommonJS (`require('@opensheets/spread-sheets-io')`) |
| `dist/<file-prefix>.sheets.io.umd.js` | Browser script tag (AMD/CommonJS aware); load core first so global `GC` exists |
| `dist/<file-prefix>.sheets.io.d.ts` / `.d.cts` | Type declarations |

Without loading IO, the file methods are absent at runtime even though the core
types describe them. Do not import an internal installation helper.

Licence: MIT (see `LICENSE.md`). Third-party notices: `THIRD_PARTY_NOTICES.md`.
