---
name: spread-sheets-io
description: Use when adding XLSX, SSJSON, CSV or SJS file import and export to an OpenSheets workbook, choosing format options, or handling file I/O callbacks and format limitations.
---

# Integrate OpenSheets file I/O

## Setup

Install the plugin and its core peer under the alias used by the plugin:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-io package name>@npm:@opensheets/spread-sheets-io"
```

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

Use the same core instance throughout the application. The IO package has no
exports of its own: import it for its side effects before using file methods.
It registers the methods on the peer's Workbook prototype. Do not import an
internal installer or use a second copy of the core. For a browser script-tag
consumer, load the core first, then `<file-prefix>.sheets.io.umd.js`.

## API and format selection

All four methods belong to the Workbook in `GC.Spread.Sheets` and return
void, not a file or a Promise.

| Method | Use |
| --- | --- |
| `import(file, success, error, options)` | Load XLSX (default), SSJSON or CSV; pass the corresponding `FileType`. CSV replaces the active sheet's data. |
| `export(success, error, options)` | Produce a Blob for XLSX, SSJSON or CSV. |
| `open(file, success, error, options)` | Load SJS, or dispatch to Excel import based on an .xlsx/.xltx/.xlsm/.xltm filename. |
| `save(success, error, options)` | Produce an SJS archive Blob. |

Use `FileType.excel`, `FileType.ssjson` or `FileType.csv` for import/export.
The success callback for import receives an empty object for XLSX and the
string 'file loaded' for CSV and SSJSON. Successful open receives an empty
object. Export/save receive the generated Blob. An error callback can receive
an object with errorCode and errorMessage; it need not be an Error instance.
CSV and SSJSON exports can complete synchronously. Wait for the callback,
even if you do not need its result; keep the workbook alive until completion.

## Working TypeScript example: XLSX round trip

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';

const { Workbook, FileType } = GC.Spread.Sheets;

export async function roundTrip(): Promise<unknown> {
  const source = new Workbook();
  const target = new Workbook();
  try {
    source.getActiveSheet().setValue(0, 0, 'Quarterly report');
    const blob = await new Promise<Blob>((resolve, reject) =>
      source.export(resolve, reject, { fileType: FileType.excel }),
    );
    const file = new File([blob], 'report.xlsx');
    await new Promise<void>((resolve, reject) =>
      target.import(file, () => resolve(), reject, { fileType: FileType.excel }),
    );
    return target.getActiveSheet().getValue(0, 0); // Quarterly report
  } finally {
    source.destroy();
    target.destroy();
  }
}
```

The example uses headless workbooks. In React, import IO once at application
startup and invoke it on the live workbook from the wrapper initializer or
useSpreadSheets inside its provider (guard against null). Do not destroy a
workbook owned by the wrapper. Loading a workbook file replaces model data;
if the current data must be preserved, import into a separate workbook.

## Failure Mode: treating export as an async return value

**Wrong:**

```ts
// The result is void, even with await.
const blob = await workbook.export();
```

**Correct:**

```ts
function exportExcel(workbook: GC.Spread.Sheets.Workbook): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) =>
    workbook.export(resolve, reject, { fileType: FileType.excel }),
  );
}
```

Wait for this Promise before consuming the Blob. For a live UI, handle rejection
and only update the UI for a workbook that is still mounted.

## Failure Mode: passing CSV to the default XLSX importer

**Wrong:**

```ts
workbook.import(csvFile, onSuccess, onError);
```

**Correct:**

```ts
function importCsv(workbook: GC.Spread.Sheets.Workbook, csvFile: File): Promise<void> {
  return new Promise<void>((resolve, reject) =>
    workbook.import(csvFile, () => resolve(), reject, { fileType: FileType.csv }),
  );
}
```

CSV imports use the active sheet. Select that sheet before importing; specify
delimiters or encoding when needed. CSV stores displayed text on export,
not workbook styles, formulas or multiple sheets.

## Failure Mode: using export/import for SJS

**Wrong:**

```ts
// A filename ending in .sjs does not change export's default XLSX format.
workbook.export(blob => download(blob, 'report.sjs'), onError);
```

**Correct:**

```ts
async function copySjs(
  source: GC.Spread.Sheets.Workbook,
  target: GC.Spread.Sheets.Workbook,
): Promise<void> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    source.save(resolve, reject),
  );
  await new Promise<void>((resolve, reject) =>
    target.open(new File([blob], 'report.sjs'), () => resolve(), reject),
  );
}
```

For SJS use save/open. For Excel use import/export with FileType.excel, or
open with an Excel filename.

## Known limitations

- XLSX supports common values, formulas, styles and sheet features, with
  partial coverage for advanced features and password-protected variants.
  Macro-enabled/template content types do not imply macro execution support.
- SSJSON is core workbook serialization; use includeStyles/includeFormulas
  intentionally. SJS has basic archive support, not full round-trip fidelity.
- Frozen header conversion on import, saveR1C1Formula, incrementalLoad and
  convertSheetTableToDataTable are not implemented when enabled. Other
  unsupported XLSX features may warn without aborting the operation.
- Validate important data and layout after import/export; a success callback
  alone is not a guarantee of complete format fidelity.

See the package README for format details and core default-to-namespace
import migration.
