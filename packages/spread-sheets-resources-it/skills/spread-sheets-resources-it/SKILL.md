---
name: spread-sheets-resources-it
description: Use when localizing the OpenSheets spreadsheet to Italian, registering culture and UI resources, entering Italian formulas, or troubleshooting the separate shared UI culture and calculation language settings.
---

# Integrate OpenSheets Italian resources

## Setup

Install the resources package together with its core peer using npm aliases:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-resources-it package name>@npm:@opensheets/spread-sheets-resources-it"
```

Import the package after the core and before creating the workbook. The
entry registers the Italian resource table on the peer and activates the
Italian calculation language when supported. It does not select the UI culture.
Use a named or namespace import for the core instead of its former default
export. Both packages and any React wrapper should resolve the same core.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For browser script tags, load the core's
`dist/<file-prefix>.sheets.all.min.js` before the resources package's
`dist/<file-prefix>.sheets.resources.it.min.js` from their respective installed
alias packages. Then select the UI culture using
`GC.Spread.Common.CultureManager.culture('it-it')` before creating controls.
Loading the browser script without the core global throws a load-order error.

## Public exports

| Export | Contract |
| --- | --- |
| `cultureName` | Lowercase registration key, `'it-it'`. |
| `cultureDisplayName` | Culture name, `'it-IT'`. |
| `culture` | Plain culture data: number/date conventions and predefined formats. |
| `resources` | Plain UI string table grouped by namespace, e.g. `contextMenu`, `filter`, `comments`. |
| `registerItalian(gc)` | Register on an explicit core namespace; returns a boolean rather than the culture object. |

Treat the two data objects (typed as `Record<string, unknown>`) as read-only.
Get the registered CultureInfo from the core rather than treating
`culture` as a live CultureInfo instance.

Explicit registration is useful after resetting the formula language or
when choosing a host explicitly. It preserves an existing Italian
CultureInfo, merges resource namespaces and selects Italian formulas.
A missing or incompatible manager produces a warning and returns false.
If the host lacks both Italian culture data and a CultureInfo constructor,
registration throws. A successful registration does not guarantee that
a foreign host supports Italian formulas.

## Select UI culture and formula language separately

Use `GC.Spread.Common.CultureManager` for the UI and formats, and
`GC.Spread.CalcEngine.LanguagePackages` for formula names and separators.

| Call | Effect |
| --- | --- |
| `CultureManager.culture('it-it')` | Select Italian UI culture; keys are case-insensitive. |
| `CultureManager.getCultureInfo('it-it')` | Read registered culture and format conventions. |
| `CultureManager.getResources('it-it')` | Read registered UI strings. |
| `languagePackages('it')` | Select Italian formula language. |
| `languagePackages('')` | Reset formula input and display to English, without changing UI culture. |

These settings are shared across workbooks using the same core instance.
Italian formula input uses semicolons between arguments and decimal commas.
`getFormula()` returns localized display text without the initial equals sign;
storage, JSON and XLSX use the invariant English representation.

## Working TypeScript example

```ts
import { GC } from '@opensheets/spread-sheets';
import { cultureName, registerItalian } from '@opensheets/spread-sheets-resources-it';

const cultures = GC.Spread.Common.CultureManager;
const languages = GC.Spread.CalcEngine.LanguagePackages;

if (!registerItalian(GC)) {
  throw new Error('Italian resources could not be registered');
}
cultures.culture(cultureName);

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 1);
  sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(sheet.getFormula(1, 0)); // SOMMA(A1;1,5)
  console.log(cultures.getCultureInfo(cultureName).NumberFormat.currencySymbol); // €

  languages.languagePackages('');
  console.log(sheet.getFormula(1, 0)); // SUM(A1,1.5)
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(cultures.culture()); // it-IT
} finally {
  workbook.destroy();
  cultures.culture('en-us');
  languages.languagePackages('');
}
```

The example uses a host-free workbook and resets the shared settings to
English at the end of an isolated run. In an app with multiple workbooks,
manage the locale centrally rather than resetting it at each teardown.

For React, import the resources and select the culture and formula language
at application startup before mounting SpreadSheets. Use its
`workbookInitialized` callback or the `useSpreadSheets` hook inside
SpreadSheetsProvider (guard against null) to enter formulas. Let the wrapper
destroy its own workbook. Changing the UI culture after mounting does not
rebuild controls that captured their captions during construction.

The following snippets assume the imports, `cultures` and `languages`
from the example.

## Failure Mode: assuming registration selects the UI culture

**Wrong:**

```ts
registerItalian(GC);
// Assuming the spreadsheet UI now uses Italian.
```

**Correct:**

```ts
if (registerItalian(GC)) {
  cultures.culture(cultureName);
}
```

Import and explicit registration activate Italian formulas, but do not
change the selected UI culture.

## Failure Mode: resetting UI culture to reset formula language

**Wrong:**

```ts
cultures.culture('en-us');
// Assuming formula input now uses English.
```

**Correct:**

```ts
cultures.culture('en-us');
languages.languagePackages('');
```

If only the formula language needs resetting, omit the culture call.

## Failure Mode: reading the registered currency from raw data

**Wrong:**

```ts
import { culture } from '@opensheets/spread-sheets-resources-it';
const currencySymbol = culture.NumberFormat.currencySymbol;
```

The exported data is not a typed CultureInfo and may not describe the
active culture. Do not cast it just to reach format properties.

**Correct:**

```ts
const currencySymbol = cultures.getCultureInfo(cultureName).NumberFormat.currencySymbol;
console.log(currencySymbol); // €
```
