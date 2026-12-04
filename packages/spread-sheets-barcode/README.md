# @opensheets/spread-sheets-barcode

Barcode formula add-in for OpenSheets. It enables the `BC_*` calculations
that store barcode records in spreadsheet cells. The encoders and canvas
rendering live in the spreadsheet core; without this add-in, the core's
formula engine returns `#NAME?` for these functions. Loading the add-in
more than once does not register duplicate functions.

## Installation

Install the add-in with its peer for the reference `spread-sheets` package using npm aliases
for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-barcode package name>@npm:@opensheets/spread-sheets-barcode@^0.1.0"
```

Import the add-in for registration only. It has no named or default exports;
use the workbook and worksheet APIs from the same core peer.

## Example (TypeScript)

Set formulas using literal strings as payloads. The following example
evaluates two barcode cells without a DOM host. To display them, supply a
host element when constructing the workbook and keep the workbook alive
until the view is no longer needed.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
  sheet.setFormula(0, 1, '=BC_CODE128("Abc-123")');
  console.log(sheet.getValue(0, 0));
  // Barcode record with name BC_QRCODE and payload Inventory-42
} finally {
  workbook.destroy();
}
```

## Main API

Use `worksheet.setFormula(row, column, formula)` (zero-based coordinates).
The supported formula names are:

| Encoding | Formula |
| --- | --- |
| QR Code | `BC_QRCODE` |
| EAN-13 / EAN-8 | `BC_EAN13`, `BC_EAN8` |
| Codabar | `BC_CODABAR` |
| Code 39 / 93 / 128 | `BC_CODE39`, `BC_CODE93`, `BC_CODE128` |
| GS1-128 | `BC_GS1_128` |
| Code 49 | `BC_CODE49` (rendering placeholder; see below) |
| PDF417 / Data Matrix | `BC_PDF417`, `BC_DATAMATRIX` |

A successful formula stores a record with the formula name, typeName
`SparklineExValue` and a nested value containing the payload (`text`),
encoding type and `isBarcode: true`. Use `worksheet.getValue(row, column)`
to inspect it. The displayed cell text is empty because the cell draws the
barcode rather than showing the record as text. Invalid payloads can return
`#VALUE!`; for example, `=BC_CODABAR("HELLO")` is rejected.

The registration handshake is internal to the packages and is not a
consumer-callable API.

## Known limitations

- **Single-cell reference payloads:** a barcode formula may ignore the
  referenced cell's value or return `#VALUE!`. For example, with
  `Inventory-42` in A1, `=BC_QRCODE(A1)` stores an empty payload instead
  of that string. With `4006381333931` in A2, `=BC_EAN13(A2)` returns
  `#VALUE!` instead of encoding the value. Use verified literal arguments
  as in the example above rather than relying on reference-based updates.
- **Code 49:** the formula stores a barcode record, but rendering uses a
  placeholder matrix instead of a standards-compliant Code 49 encoder.

## Migration from earlier imports

The side-effect import and workbook API are unchanged. Replace the earlier
default import of the core with a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.barcode.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.sheets.barcode.cjs` | CommonJS entry |
| `dist/<file-prefix>.sheets.barcode.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.barcode.d.ts` / `.d.cts` | Side-effect type declarations |

For script tags, load the core before the add-in:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-barcode/dist/<file-prefix>.sheets.barcode.min.js"></script>
```

Without a core global the browser entry throws a load-order error; a host
without the internal barcode registration hook emits a warning.

Licence: MIT (see `LICENSE.md`).
