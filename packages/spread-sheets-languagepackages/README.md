# @opensheets/spread-sheets-languagepackages

Calculation language add-in for OpenSheets. The core contains the formula
language registry and the built-in Italian package; importing this add-in
only verifies the workbook host. Loading it more than once is harmless.
It does not select a formula language or install additional language data.

## Installation

Install the add-in and its peer for the reference `spread-sheets` package using npm aliases
for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-languagepackages package name>@npm:@opensheets/spread-sheets-languagepackages@^0.1.0"
```

There are no named or default exports from the add-in. Import it for its
side effect; access the language API through the core.

## Example (TypeScript)

Select Italian before entering localized formulas. The example uses a
workbook without a DOM host, and resets the shared formula language when
finished.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-languagepackages';

const languages = GC.Spread.CalcEngine.LanguagePackages;
const workbook = new GC.Spread.Sheets.Workbook();
try {
  languages.languagePackages('it');

  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 1);
  sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(sheet.getFormula(1, 0)); // SOMMA(A1;1,5)
} finally {
  workbook.destroy();
  languages.languagePackages('');
}
```

## Main API

Use `GC.Spread.CalcEngine.LanguagePackages.languagePackages` on the core
namespace:

| Call | Effect |
| --- | --- |
| `languagePackages()` | Return the active language name, or `undefined` when no package is selected. This is not a list of installed packages. |
| `languagePackages('it')` | Select Italian function names and separators; return `'it'`. |
| `languagePackages('')` | Clear the active language and return to English formulas. |
| `languagePackages('de')` | An unregistered name returns `undefined` without changing the active language. |

The active formula language is shared by workbooks using the same core
instance, not a per-workbook setting. In Italian, use semicolons between
function arguments and decimal commas in numbers. Formula display omits
the leading equals sign, while calculation uses the language-independent
formula representation. Selecting a formula language is separate from
localizing the rest of the user interface.

## Known limitations

Italian is the built-in localized formula package in this version.
Additional language data (such as German, French and Spanish) is not
provided by importing this add-in. Loading the add-in alone does not
activate localized formulas.

## Migration from earlier imports

The side-effect import is unchanged. Replace the former default import of
the spreadsheet core with a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-languagepackages';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-languagepackages';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.calcengine.languagepackages.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.calcengine.languagepackages.cjs` | CommonJS entry |
| `dist/<file-prefix>.calcengine.languagepackages.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.calcengine.languagepackages.d.ts` / `.d.cts` | Side-effect type declarations |

For browser script tags, load the OpenSheets core first:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-languagepackages/dist/<file-prefix>.calcengine.languagepackages.min.js"></script>
```

Without a core global the browser entry throws a load-order error; a
supplied namespace without a workbook constructor produces a diagnostic
warning.

Licence: MIT (see `LICENSE.md`).
