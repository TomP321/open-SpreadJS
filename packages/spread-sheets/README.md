# @opensheets/spread-sheets

A canvas-rendered JavaScript spreadsheet for web applications that follows the public API
shape of reference version 19 (`GC.Spread.Sheets.*`). Written in TypeScript from public type
declarations and public documentation.

## Install

```sh
npm install @opensheets/spread-sheets
```

The core has no React, Ant Design or other peer dependencies. For a hosted grid, include
one of the supplied CSS themes and give its DOM container a nonzero width and height.

Drop-in for an application written against the official package (npm alias; migrate default imports to named imports):

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```json
{ "dependencies": { "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0" } }
```

## Use

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';

const host = document.getElementById('sheet');
if (!host) throw new Error('Missing sheet host');

const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 3);
sheet.setFormula(0, 1, '=A1+2');
console.log(sheet.getValue(0, 1)); // 5

// When removing the spreadsheet from the page:
// workbook.destroy();
```

Create `<div id="sheet" style="width: 100%; height: 400px"></div>` before running
the example. For calculations without rendering, use `new GC.Spread.Sheets.Workbook()`.

## Main APIs

- `GC.Spread.Sheets.Workbook`: sheet collection, command/undo managers, event binding
  and JSON save/restore. Call `destroy()` on teardown.
- `GC.Spread.Sheets.Worksheet`: zero-based cell coordinates (viewport by default),
  values, formulas, data binding, dimensions and selections. Use `setFormula` for a
  formula, not `setValue`.
- `sheet.getCell(row, col)` / `sheet.getRange(row, col, rows, cols)`: live
  `CellRange` accessors; use `value()` to read the first cell and `value(v)` to
  write the range. `Range` itself is only a coordinate rectangle.
- `Style` and `LineBorder`: set explicit formatting with style instances;
  `getActualStyle` reads resolved formatting including inherited styles.
- `GC.Data` and `GC.Spread.Pivot`: data tables/views and pivot functionality.

Use paired `suspendPaint()` / `resumePaint()` and, where appropriate,
`suspendCalcService()` / `resumeCalcService()` around batches (release them in
`finally`). Workbook JSON serialization is available in the core; the workbook's
file import/export/open/save methods require the separate
`@opensheets/spread-sheets-io` package. Not every file format or advanced API
option is implemented.

## Named import migration

Before (no longer supported):

```ts
import GC from '@opensheets/spread-sheets';
```

After:

```ts
import { GC } from '@opensheets/spread-sheets';
```

The namespace import `import * as GC from '@opensheets/spread-sheets'` still works,
as do the named imports `Spread`, `Data` and `Pivot`. When using the npm alias,
make the same import change with your aliased package name.

## Package layout

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.esm.js` | ESM (named `GC`, `Spread`, `Data`, `Pivot` exports) |
| `dist/<file-prefix>.sheets.cjs` | CommonJS (object of named exports) |
| `dist/<file-prefix>.sheets.all.min.js` | browser IIFE, sets `window.GC` (script tag) |
| `dist/<file-prefix>.sheets.d.ts` / `.d.cts` | type declarations (named exports in both formats) |
| `dist/gc.spread.sheets.internals.*` | internal helpers for the OpenSheets designer (not part of the public API) |
| `styles/<file-prefix>.sheets.css` and the `excel2013*`/`excel2016*` theme files | sheet themes |

Licence: MIT (see `LICENSE.md`). Third-party notices: `THIRD_PARTY_NOTICES.md`.
