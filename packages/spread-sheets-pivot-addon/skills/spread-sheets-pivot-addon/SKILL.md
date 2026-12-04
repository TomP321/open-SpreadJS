---
name: spread-sheets-pivot-addon
description: Use when integrating OpenSheets pivot tables, installing the pivot add-in with its core peer, summarizing data by source fields, reading pivot output ranges, refreshing source data or troubleshooting pivot layout and browser load order.
---

# Summarize data with OpenSheets pivot tables

## Setup

Install the pivot add-in and its spreadsheet core peer under the aliases
used by the add-in:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-pivot-addon package name>@npm:@opensheets/spread-sheets-pivot-addon"
```

Use a namespace or named import for the core, not a default import.
Import the pivot add-in for its side effect only: it has no named or
default exports. The pivot engine already lives in the core. The add-in
checks for the Workbook constructor; repeated loading does not change
the core or its pivots.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the core's `dist/<file-prefix>.sheets.all.min.js` before
the add-in's `dist/<file-prefix>.pivot.pivottables.min.js`, from their respective
alias packages. Without the core global the add-in throws a load-order
error. A namespace without a Workbook constructor produces a warning.

## Main API

Use the worksheet collection and the pivot types exposed by the core:

| API | Purpose |
| --- | --- |
| `sheet.pivotTables.add(name, source, row, col, layout, style)` | Create a pivot with a distinct worksheet name, a source table or range, a zero-based output anchor, layout and style. |
| `pivot.add(sourceField, caption, fieldType, subtotalType?)` | Add a field from the source headers with a display caption and role; choose an aggregation for a value field. |
| `GC.Spread.Pivot.PivotTableLayoutType` / `PivotTableFieldType` | Select the layout and field role, such as compact, rowField or valueField. |
| `GC.Pivot.SubtotalType.sum` | Sum the values within each group. |
| `pivot.getRange()` | Obtain the page and content ranges; check for null before reading cells. |
| `pivot.refresh()` | Rebuild the cache and summary from the source. |
| `sheet.pivotTables.get(name)`, `all()`, `remove(name)` | Retrieve, list or remove existing pivots. |

Use source headers as field identifiers, not their column numbers or
the new display captions. Keep the source and summary in separate areas
so the pivot can write its output without overwriting the input.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pivot-addon';

const { Pivot } = GC.Spread;
const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [
    ['Region', 'Amount'], ['East', 10], ['West', 20], ['East', 5],
  ]);
  sheet.tables.add('Sales', 0, 0, 4, 2);
  const pivot = sheet.pivotTables.add(
    'RegionalTotals', 'Sales', 0, 4, Pivot.PivotTableLayoutType.compact, 'Medium2',
  );
  pivot.add('Region', 'Region', Pivot.PivotTableFieldType.rowField);
  pivot.add('Amount', 'Sum of Amount', Pivot.PivotTableFieldType.valueField, GC.Pivot.SubtotalType.sum);

  const content = pivot.getRange().content;
  if (!content) throw new Error('Pivot content is unavailable');
  console.log(sheet.getValue(content.row + 1, content.col + 1)); // 15 (East)
  sheet.setValue(1, 1, 40);
  pivot.refresh();
  const refreshed = pivot.getRange().content;
  if (!refreshed) throw new Error('Pivot content is unavailable');
  console.log(sheet.getValue(refreshed.row + 1, refreshed.col + 1)); // 45 (East)
  sheet.pivotTables.remove('RegionalTotals');
} finally {
  workbook.destroy();
}
```

This example needs no DOM host. For React, import the add-in once at
application startup. Use the live workbook received by the SpreadSheets
initializer or by `useSpreadSheets` inside its provider (guard against
null). Create the pivot once the source is populated, and perform updates
or refreshes from a user action rather than during React render.
Do not destroy a workbook owned by the React wrapper. This add-in has
no React component or provider of its own.

## Behaviour notes

The anchor is not necessarily the top-left cell of the summary.
In the current OpenSheets implementation, with anchor E1 (row index 0,
column index 4) and no page fields, a row is reserved above the content.
The example writes headers at E2:F2, content at E2:F5, and
`pivot.getRange().page` is null. Read the actual content range instead of
hard-coding a row offset from the anchor. Query it again after operations
that may alter the output shape.

## Failure Mode: importing pivot classes from the add-in

**Wrong:**

```ts
import { Pivot } from '@opensheets/spread-sheets-pivot-addon';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pivot-addon';
const { Pivot } = GC.Spread;
```

The field/layout API belongs to the core namespace; the side-effect
module does not export it.

The remaining snippets assume the populated sheet and pivot from the
example are still live, before removal and workbook cleanup.

## Failure Mode: assuming content starts at the anchor

**Wrong:**

```ts
const header = sheet.getValue(0, 4); // not the header at E2
```

**Correct:**

```ts
const content = pivot.getRange().content;
if (content) {
  const header = sheet.getValue(content.row, content.col);
  console.log(header);
}
```

Use the actual content coordinates to read the header or summary. Do
not confuse the anchor with the start of the generated grid.

## Failure Mode: reading cached totals after editing the source

**Wrong:**

```ts
sheet.setValue(1, 1, 40);
// Assume the previously computed totals already reflect the edit.
```

**Correct:**

```ts
sheet.setValue(1, 1, 40);
pivot.refresh();
const content = pivot.getRange().content;
if (content) {
  console.log(sheet.getValue(content.row + 1, content.col + 1)); // 45 (East)
}
```

Refresh explicitly before reading the updated summary, and use the
current range to locate its cells.
