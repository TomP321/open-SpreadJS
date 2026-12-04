---
name: spread-sheets-barcode
description: Use when integrating barcode formulas (BC_*) into an OpenSheets workbook, registering the barcode add-in, selecting an encoding, inspecting barcode cell values or troubleshooting formula errors.
---

# Integrate OpenSheets barcode formulas

## Setup

Install the plugin and its core peer under the aliases used by the plugin:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-barcode package name>@npm:@opensheets/spread-sheets-barcode"
```

Import the barcode package for its side effect before evaluating BC_* formulas.
It has no named or default exports. It registers the formula layer on the
same core instance that the application imports; encoding and canvas drawing
are implemented in the core. Repeated registration is idempotent. Do not call
the internal registration hook or rely on a separate copy of the core.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the core before `<file-prefix>.sheets.barcode.min.js`,
from the corresponding packages' dist directories. Loading the add-in
without a core global throws; a host missing the registration hook emits
a warning.

## API and encoding selection

Use `worksheet.setFormula(row, column, formula)` with zero-based cell
coordinates and a valid literal string argument. These are the available
formula names with payload examples covered by tests:

| Encoding | Formula |
| --- | --- |
| QR Code | `=BC_QRCODE("Inventory-42")` |
| EAN-13 | `=BC_EAN13("4006381333931")` |
| EAN-8 | `=BC_EAN8("96385074")` |
| Codabar | `=BC_CODABAR("12345678")` |
| Code 39 | `=BC_CODE39("ABC123")` |
| Code 93 | `=BC_CODE93("ABC123")` |
| Code 128 | `=BC_CODE128("Abc-123")` |
| GS1-128 | `=BC_GS1_128("00310279198643")` |
| Code 49 | `=BC_CODE49("1234")` (record only; rendering limitation below) |
| PDF417 | `=BC_PDF417("PDF417 test 12345")` |
| Data Matrix | `=BC_DATAMATRIX("hello")` |

A successful formula yields a record with its formula name, typeName
`SparklineExValue`, and a nested value containing `text` (payload),
`type` (encoding), and `isBarcode: true`. Read the record with
`worksheet.getValue(row, column)`. The displayed cell text is empty;
the canvas draws the barcode instead. Invalid payloads can yield
`#VALUE!`. Without registration these formula names yield `#NAME?`.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
  sheet.setFormula(0, 1, '=BC_CODE128("Abc-123")');
  console.log(sheet.getValue(0, 0));
  // { name: 'BC_QRCODE', typeName: 'SparklineExValue',
  //   value: { text: 'Inventory-42', type: 'QRCode', isBarcode: true }, ... }
} finally {
  workbook.destroy();
}
```

This example evaluates formulas without a DOM host. To display barcodes, use
a workbook mounted on a host. In React, import the add-in at application
startup, then use the live workbook from the SpreadSheets initializer or
`useSpreadSheets` inside its provider (guard against null). Keep that workbook
alive while displayed; do not destroy a wrapper-owned workbook yourself.
No React component is exported by the barcode package.

## Failure Mode: loading only the core

**Wrong:**

```ts
import * as GC from '@opensheets/spread-sheets';
// BC_* formulas return #NAME? if the plugin has not been loaded.
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';
```

Use namespace or named imports for the core, not its former default import.
The barcode add-in remains a side-effect-only import.

The following snippets assume an initialized worksheet named `sheet`
and the imports above.

## Failure Mode: reading displayed text as the encoded payload

**Wrong:**

```ts
sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
console.log(sheet.getText(0, 0)); // Empty string, not the payload
```

**Correct:**

```ts
sheet.setFormula(0, 0, '=BC_QRCODE("Inventory-42")');
console.log(sheet.getValue(0, 0)); // Barcode record, inspect value.text
```

Check for a formula error before interpreting a value as a barcode record.

## Failure Mode: supplying a payload unsupported by the chosen encoding

**Wrong:**

```ts
sheet.setFormula(0, 0, '=BC_CODABAR("HELLO")'); // #VALUE!
```

**Correct:**

```ts
sheet.setFormula(0, 0, '=BC_CODABAR("12345678")');
```

Choose an encoding that supports the data; do not assume that a payload
accepted by QR Code will also work for a numeric barcode.

## Known limitations

- **Single-cell references:** the current implementation can ignore the
  referenced value or return `#VALUE!`. With Inventory-42 in A1,
  `=BC_QRCODE(A1)` stores an empty payload; with 4006381333931 in A2,
  `=BC_EAN13(A2)` returns `#VALUE!`. Use the verified literal arguments
  above rather than relying on reference-based updates.
- **Code 49:** a formula can produce a barcode record, but the renderer uses
  a placeholder matrix, not a standards-compliant Code 49 encoder. A
  successful record alone is not proof of barcode scanning fidelity.

See the package README for the published entry points and core import
migration.
