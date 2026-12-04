# @opensheets/spread-sheets-io

Optional IO plugin for OpenSheets, with the reference component’s public import/export API (19.2.5).
The implementation is partial; see the M7a section in [STATUS.md](../../docs/STATUS.md).

Use the same package names in application code through npm aliases:

Replace each placeholder key with the package name your app already imports (same suffix). Code examples use OpenSheets names; when using aliases, keep the original import names.

```json
{
  "dependencies": {
    "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0",
    "<existing spread-sheets-io package name>": "npm:@opensheets/spread-sheets-io@^0.1.0"
  }
}
```

```js
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';

const spread = new GC.Spread.Sheets.Workbook(document.getElementById('spread'));
spread.import(file, () => {}, console.error, {
  fileType: GC.Spread.Sheets.FileType.excel,
});
spread.export(blob => { /* download or upload the Blob */ }, console.error, {
  fileType: GC.Spread.Sheets.FileType.excel,
});
```

The plugin installs methods on the existing Workbook constructor. It includes ESM,
CommonJS, and a browser wrapper at `dist/gc.spread.sheets.io.umd.js` that uses global
`GC`. Load the core first when using script tags. Core-only workbooks omit the IO
methods.

XLSX, CSV, and SSJSON have bounded import/export coverage. SJS open/save, encrypted
XLSX, macro-enabled export, advanced header/frozen conversions, and several other
options remain unsupported. Unsupported operations report `NotImplemented`; the
package does not provide full behavioral or visual compatibility yet. The XLSX
implementation is independent and uses MIT-licensed `fflate` for ZIP compression.

## Package layout

| Path | Format |
| --- | --- |
| `dist/gc.spread.sheets.io.esm.js` | ESM (side-effect import; patches the core `Workbook.prototype`) |
| `dist/gc.spread.sheets.io.cjs` | CommonJS (`require('@opensheets/spread-sheets-io')`) |
| `dist/gc.spread.sheets.io.umd.js` | browser script tag; uses the global `GC` (AMD/CommonJS aware) |
| `dist/gc.spread.sheets.io.d.ts` / `.d.cts` | type declarations |

The plugin resolves the core through the reference core package name, which the drop-in
alias above provides (peer dependency).

Licence: MIT (see `LICENSE.md`). Third-party notices: `THIRD_PARTY_NOTICES.md`.
