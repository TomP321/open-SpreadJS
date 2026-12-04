# @opensheets/spread-sheets

A canvas-rendered JavaScript spreadsheet for web applications that follows the public API
shape of reference version 19 (`GC.Spread.Sheets.*`). Written in TypeScript from public type
declarations and public documentation.

## Install

```sh
npm install @opensheets/spread-sheets
```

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

const workbook = new GC.Spread.Sheets.Workbook(document.getElementById('sheet')!);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 'Total');
sheet.setValue(0, 1, '=1+2');
```

Existing code using `import GC from ...` must switch to `import { GC } from ...`.
The namespace import `import * as GC from ...` still works.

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
