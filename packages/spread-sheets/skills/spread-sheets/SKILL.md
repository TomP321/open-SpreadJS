---
name: spread-sheets
description: Integrate the OpenSheets spreadsheet core in a browser app or headless calculation workflow, manage workbook lifecycle, edit cells and formulas, batch changes, persist JSON and load optional packages.
---

# OpenSheets spreadsheet core

## Setup and lifecycle

`npm install @opensheets/spread-sheets`. No React, Ant Design or other peers are
required for the core. Use named imports: `import { GC } from '@opensheets/spread-sheets'`
or a namespace import. There is no default export. For ESM/CJS use the package
entry point, not internal modules. A script-tag build exposes `window.GC`.

For a rendered workbook, import a supplied CSS theme (with a bundler that supports
CSS imports, e.g. Vite with `vite/client` types) and give the host a nonzero
width and height (for example, 100% width and 400px height). Create one workbook
per host after the DOM exists; destroy it when the host is removed.

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

export function mountSheet(host: HTMLElement) {
  const workbook = new GC.Spread.Sheets.Workbook(host);
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 3);
  sheet.setFormula(0, 1, '=A1+2'); // B1 evaluates to 5
  return () => workbook.destroy();
}
```

For headless calculations use `new GC.Spread.Sheets.Workbook()` with no host.
No DOM painting is needed in that case.

## Main APIs

- `Workbook`: sheet collection, events, command and undo managers, JSON persistence.
- `Worksheet`: use `getSheet(index)` on the workbook or `getActiveSheet()`, then
  read/write cells, formulas, layout, selection and data binding.
- `getCell(row, col)` / `getRange(row, col, rowCount, colCount)`: live
  `CellRange` accessors. `Range` is only a coordinate rectangle.
- `Style` and `LineBorder`: use `sheet.setStyle` to apply explicit formatting;
  use `getActualStyle` for resolved formatting rather than assuming `getStyle`
  returns a non-null, fully resolved style.
- `GC.Data` manages tables/views; `GC.Pivot` (also `GC.Spread.Pivot`) contains
  pivot APIs. Prefer named enums over magic numbers.
- Use workbook/sheet `bind` and `unbind` with the same handler reference. Use
  `workbook.commandManager().execute` for supported undoable commands; direct
  model setters are not a substitute for command history.

## Failure Mode: treating formula text as a value

**Wrong:** `sheet.setValue(0, 1, '=A1+2')` stores text rather than a formula.
Using `(1, 1)` for A1 also writes to the wrong cell: indices are zero-based
and refer to the viewport unless a different sheet area is specified.

**Correct:**

```ts
import { GC } from '@opensheets/spread-sheets';

export function updateTotal(sheet: GC.Spread.Sheets.Worksheet) {
  sheet.setValue(0, 0, 3);
  sheet.setFormula(0, 1, '=A1+2');
  return sheet.getValue(0, 1); // 5, not the formula string
}
```

## Failure Mode: suspending paint without guaranteed resumption

**Wrong:** call `suspendPaint()`, update cells, then resume only on success.
An exception can leave painting suspended; suspending paint alone does not batch
formula recalculation.

**Correct:** pair every suspension with its matching resumption, even on failure.
Read calculated results after resuming calculation. Batch only the cells needed;
do not materialize the whole virtual sheet.

```ts
import { GC } from '@opensheets/spread-sheets';

export function writeRows(workbook: GC.Spread.Sheets.Workbook) {
  const sheet = workbook.getActiveSheet();
  workbook.suspendPaint();
  try {
    workbook.suspendCalcService();
    try {
      sheet.setArray(0, 0, [[10], [20], [30]]);
      sheet.setFormula(0, 1, '=SUM(A1:A3)');
    } finally {
      workbook.resumeCalcService();
    }
  } finally {
    workbook.resumePaint();
  }
  return sheet.getValue(0, 1); // 60
}
```

## Persistence and optional packages

Core JSON is workbook state, not an XLSX file. Await restoration before reading
restored sheets; obtain sheet references again after restoring.

```ts
import { GC } from '@opensheets/spread-sheets';

export async function restoreCopy(source: GC.Spread.Sheets.Workbook) {
  const target = new GC.Spread.Sheets.Workbook();
  try {
    await target.fromJSON(source.toJSON());
    return target.getActiveSheet().getValue(0, 0);
  } finally {
    target.destroy();
  }
}
```

## Failure Mode: loading a different core instance or omitting an add-on

**Wrong:** call workbook file import/export on a core-only installation, or
expect a barcode formula to be registered just because its cell type exists.

**Correct:** install and side-effect import the corresponding
`@opensheets/spread-sheets-io` or `@opensheets/spread-sheets-barcode` package.
These optional packages resolve the core via their declared peer name.
If that name differs from your core import, satisfy it with an npm alias in
`dependencies` (e.g. `"<core peer name>": "npm:@opensheets/spread-sheets@^<version>"`).
Ensure the bundler resolves both names to the same installed core entry (not two
separate instances). Packages correspond by suffix, e.g. the reference I/O
package ending in `/spread-sheets-io` maps to `@opensheets/spread-sheets-io`. The same
rule applies to other add-ons and the React wrapper. For script tags load the
core first.

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';

export function importExcel(workbook: GC.Spread.Sheets.Workbook, file: File) {
  workbook.import(file, () => workbook.refresh(), console.error, {
    fileType: GC.Spread.Sheets.FileType.excel,
  });
}
```

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';

export function writeBarcode(sheet: GC.Spread.Sheets.Worksheet) {
  sheet.setFormula(0, 0, '=BC_CODE39("ABC123")');
}
```

XLSX, CSV and SSJSON I/O have bounded coverage; handle error callbacks and
do not assume all file formats/options or advanced APIs are implemented.

## React consumer

The core is framework-independent. With React, use the separate
`@opensheets/spread-sheets-react` package (peers: React/React DOM >=18.3.1,
Ant Design ^6.7.2, dayjs ^1.11.23 and the shared core). Do not construct the
wrapper with `new SpreadSheets(props)` or render a second workbook in its host.
Use its initialization callback, or a `SpreadSheetsProvider` with exactly one
`SpreadSheets` and call `useSpreadSheets()` in descendants. The hook throws
outside the provider and returns null before initialization/after unmount.
Cell changes belong to the workbook, not React state.

```tsx
import { SpreadSheets, SpreadSheetsProvider, Worksheet, useSpreadSheets } from '@opensheets/spread-sheets-react';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

function RefreshButton() {
  const workbook = useSpreadSheets();
  return <button disabled={!workbook} onClick={() => workbook?.refresh()}>Refresh</button>;
}

export function Spreadsheet() {
  return (
    <SpreadSheetsProvider>
      <SpreadSheets hostStyle={{ width: '100%', height: 400 }}>
        <Worksheet name="Data" />
      </SpreadSheets>
      <RefreshButton />
    </SpreadSheetsProvider>
  );
}
```
