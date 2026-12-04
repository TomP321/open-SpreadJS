# @opensheets/spread-sheets-resources-it

Italian (it-IT) localization for the OpenSheets spreadsheet core: number and
date conventions, currency and cell formats, plus Italian UI strings for
menus, filters, comments, panels, the status bar and sheet labels.

## Installation

Install the resources package and its core peer under the names used by the
application:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-resources-it package name>@npm:@opensheets/spread-sheets-resources-it@^0.1.0"
```

Import the package after the core and before creating the workbook. The
package registers Italian resources and selects the Italian calculation
language, but does not change the selected UI culture.

## Example (TypeScript)

This example uses a workbook without a DOM host. Select the UI culture
explicitly and reset the shared settings to English when finished.

```ts
import { GC } from '@opensheets/spread-sheets';
import { cultureName } from '@opensheets/spread-sheets-resources-it';

const cultures = GC.Spread.Common.CultureManager;
const languages = GC.Spread.CalcEngine.LanguagePackages;
cultures.culture(cultureName);

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 1);
  sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(sheet.getFormula(1, 0)); // SOMMA(A1;1,5)
  console.log(cultures.getCultureInfo(cultureName).NumberFormat.currencySymbol); // €
} finally {
  workbook.destroy();
  cultures.culture('en-us');
  languages.languagePackages('');
}
```

## Public exports

| Export | Purpose |
| --- | --- |
| `cultureName` | Registration key, `'it-it'`. |
| `cultureDisplayName` | Culture name, `'it-IT'`. |
| `culture` | Italian number/date conventions and predefined formats as plain data. |
| `resources` | UI text grouped by namespace, for example `contextMenu` and `filter`. |
| `registerItalian(gc)` | Register on an explicit core namespace; returns `true` on success, or `false` with a warning if no compatible manager is found. |

Treat the exported data objects as read-only; their public types are
`Record<string, unknown>`, not instances of `CultureInfo`.
Registration can be repeated: it preserves an existing Italian culture
instance and merges the resource namespaces. It can throw if a host
without the Italian culture provides no `CultureInfo` constructor.

For the active core, use `CultureManager.culture('it-it')` to select the
UI locale, `getCultureInfo('it-it')` for format information and
`getResources('it-it')` for registered strings (culture keys are
case-insensitive).

## Formula and UI language are separate

Both settings are shared by workbooks using the same core instance.
With the Italian formula language active, enter function arguments with
semicolons and decimal numbers with commas. `getFormula()` returns the
localized display text without the leading equals sign; storage,
`toJSON()` and XLSX use the invariant English representation.
Calling `languagePackages('')` restores English formula input and
display, without switching the UI culture.

The core already provides Italian culture data; this package registers
the resource table and activates Italian formulas on import. Controls
that capture captions at construction should be created after the UI
culture is selected. Changing the culture later does not rebuild existing
controls.

## Browser scripts

Load the core script first, then the resources script. Use the files from
your installed OpenSheets packages (or their npm aliases).

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

```html
<script src="@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="@opensheets/spread-sheets-resources-it/dist/<file-prefix>.sheets.resources.it.min.js"></script>
<script>GC.Spread.Common.CultureManager.culture('it-it');</script>
```

## Migration from earlier imports

The five named exports and automatic registration are unchanged. Replace
the former default import of the core with a named or namespace import.

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-resources-it';

// After
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-resources-it';
```

Licence: MIT (see `LICENSE.md`).
