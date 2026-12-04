---
name: spread-sheets-languagepackages
description: Use when integrating the OpenSheets formula language add-in, selecting Italian function names and separators, reading localized formulas, or troubleshooting shared calculation language state and unsupported languages.
---

# Integrate OpenSheets calculation languages

## Setup

Install the add-in and its core peer together using npm aliases:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-languagepackages package name>@npm:@opensheets/spread-sheets-languagepackages"
```

Import the add-in for its side effect. It has no named or default exports.
It checks for the peer's Workbook constructor; the formula language registry
and built-in Italian data already live in the core. Loading the add-in
does not activate a language or supply additional language data.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

Use a namespace or named import for the core instead of its former default
export. For browser script tags, load the core's
`dist/<file-prefix>.sheets.all.min.js` before the add-in's
`dist/<file-prefix>.calcengine.languagepackages.min.js` from their respective
alias packages. Without the core global, the add-in throws a load-order
error; a namespace missing its Workbook constructor produces a warning.

## Main API

Use `GC.Spread.CalcEngine.LanguagePackages.languagePackages` from the core.

| Call | Effect |
| --- | --- |
| `languagePackages()` | Read the active package name, or `undefined` for default English formulas. |
| `languagePackages('it')` | Select Italian and return `'it'`. |
| `languagePackages('')` | Clear the selection and return to English formulas. |
| `languagePackages('de')` | Return `undefined` for an unregistered name, leaving the current selection unchanged. |

The selection is shared by all workbooks using the same core instance;
it is not a sheet or workbook option. Select the language before reading
or writing localized formula text. In Italian, use localized function
names, semicolons between arguments and decimal commas in numbers.
`getFormula` returns formula text without the leading equals sign in the
active language; changing language changes the display, not the numeric
result of an already stored formula.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-languagepackages';

const languages = GC.Spread.CalcEngine.LanguagePackages;
const previousLanguage = languages.languagePackages();
const workbook = new GC.Spread.Sheets.Workbook();

try {
  languages.languagePackages('it');
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 1);
  sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
  console.log(sheet.getValue(1, 0)); // 2.5
  console.log(sheet.getFormula(1, 0)); // SOMMA(A1;1,5)

  languages.languagePackages('');
  console.log(sheet.getFormula(1, 0)); // SUM(A1,1.5)
  console.log(sheet.getValue(1, 0)); // 2.5
} finally {
  workbook.destroy();
  languages.languagePackages(previousLanguage ?? '');
}
```

This host-free example restores the shared language when finished.
For a visible workbook, attach it to a sized DOM host and destroy it
at teardown instead.

In React, import the add-in once at application startup. Set the formula
language at the application level, before setting localized formulas on
the workbook from the SpreadSheets initializer or from `useSpreadSheets`
inside its provider (guard against null). Do not select or reset the
language in each sheet's render or teardown, as other workbooks would
be affected. Let the wrapper manage destruction of its own workbook.

## Failure Mode: assuming import selects Italian

**Wrong:**

```ts
import '@opensheets/spread-sheets-languagepackages';
// No formula language is selected by this import.
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-languagepackages';
GC.Spread.CalcEngine.LanguagePackages.languagePackages('it');
```

The following snippets assume the `languages` and `sheet` from the
TypeScript example while Italian is active.

## Failure Mode: mixing decimal and argument separators

**Wrong:**

```ts
sheet.setFormula(1, 0, '=SOMMA(A1,1.5)');
```

This uses English separators with an Italian function name.

**Correct:**

```ts
sheet.setFormula(1, 0, '=SOMMA(A1;1,5)');
console.log(sheet.getValue(1, 0)); // 2.5
```

## Failure Mode: treating the return value as the installed language list

**Wrong:**

```ts
const installedLanguages = languages.languagePackages();
```

The query returns only the currently selected name, not a list. An
unsupported name cannot be used to switch back to English either.

**Correct:**

```ts
const activeLanguage = languages.languagePackages();
if (activeLanguage === 'it') {
  languages.languagePackages('');
}
console.log(languages.languagePackages()); // undefined
```

Use the empty string to reset to English; selecting an unknown name
leaves the existing selection unchanged.

## Known limitations

Italian is the built-in localized formula package in this version.
Importing the add-in does not install German, French, Spanish or other
language data. Formula language selection is separate from localizing
the rest of the user interface; use the appropriate UI resource package
if UI translations are needed.
