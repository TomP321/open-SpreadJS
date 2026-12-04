---
name: spread-sheets-slicers
description: Use when integrating OpenSheets table slicers, pivot item slicers or date timelines, installing the slicers add-in with its core peer, filtering table rows by distinct values, or troubleshooting missing sources and browser load order.
---

# Integrate OpenSheets slicers

## Setup

Install the add-in and its workbook peer under the names expected by the
consumer imports:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-slicers package name>@npm:@opensheets/spread-sheets-slicers"
```

The add-in has no named or default exports. Import it for its side effect:
it checks the core's Workbook constructor. Slicer models, collections and
filtering already live in the core; the import alone neither creates slicers
nor changes a workbook. Repeated loading is safe.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the OpenSheets core's
`dist/<file-prefix>.sheets.all.min.js` before the slicers add-in's
`dist/<file-prefix>.sheets.slicers.min.js`, from their respective alias packages.
Without the core global the browser entry throws; an incompatible namespace
without the Workbook constructor triggers a diagnostic warning.

## Main API

Use the worksheet's slicer collection and type selectors from
`GC.Spread.Sheets.Slicers`.

| API | Purpose |
| --- | --- |
| `sheet.slicers.add(name, targetName, itemName, style?, type?)` | Create a slicer bound to a named source and field on the sheet. The default type is `Slicers.SlicerType.table`. |
| `Slicers.SlicerType.pivotTable` | Bind a slicer to a field of a pivot table. |
| `Slicers.SlicerType.pivotTimeline` | Bind a timeline to a date field of a pivot table. |
| `slicer.sourceName()`, `captionName(value?)` | Read the bound field name or read/update the caption. |
| `slicer.width(value?)`, `height(value?)` | Read or update dimensions in pixels. |
| `sheet.slicers.get(name)`, `all(targetName?, itemName?)` | Find a named slicer (undefined if absent), or list slicers with optional source and field selectors. |
| `sheet.slicers.remove(name)`, `clear()` | Remove a named slicer or empty the collection. |
| `table.getSlicerData()` | Access the table's shared slicer filtering model. |
| `data.getExclusiveData(columnName)` | Get the distinct values for a column. |
| `data.doFilter(columnName, condition)`, `doUnfilter(columnName)` | Select values or clear the column filter. |

Create the table or pivot table before binding its slicer. The target name
must be the table/pivot name, not the worksheet name. Table slicers sharing
a source table use the same filtering model.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-slicers';

const workbook = new GC.Spread.Sheets.Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [['Region', 'Amount'], ['East', 10], ['West', 20], ['East', 30]]);
  const table = sheet.tables.add('Sales', 0, 0, 4, 2);
  const slicer = sheet.slicers.add('Regions', 'Sales', 'Region');
  slicer.captionName('Sales regions');
  slicer.width(220);

  const data = table.getSlicerData();
  const eastIndex = data.getExclusiveData('Region').indexOf('East');
  data.doFilter('Region', { exclusiveRowIndexes: [eastIndex] });
  console.log(sheet.getRowVisible(2)); // false: West
  data.doUnfilter('Region');
  console.log(sheet.getRowVisible(2)); // true
  sheet.slicers.remove('Regions');
} finally {
  workbook.destroy();
}
```

The table's first row holds the headers. The filter keeps the selected
distinct values visible, including all matching data rows. Clear the
filter explicitly when finished. This example uses the model without a
DOM host. For interactive controls, construct the workbook with a mounted,
sized HTML element and destroy it on teardown.

In React, load the add-in at application startup. Use the live workbook
from the SpreadSheets initializer or call `useSpreadSheets` inside
its provider (check for null). Initialize source tables and slicers on that
workbook in initialization or event handlers, not on every render. The
wrapper owns the workbook lifecycle; the slicers add-in does not provide
a React component or its own provider.

## Failure Mode: importing slicer symbols from the add-in

**Wrong:**

```ts
import { Slicers } from '@opensheets/spread-sheets-slicers';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-slicers';
const { Slicers } = GC.Spread.Sheets;
```

Use the namespace or named core import instead of the former core default
import. The add-in is side-effect-only.

## Failure Mode: passing worksheet row indexes to the filter

Assume `table` is the Sales table from the example. East occurs in
worksheet rows 1 and 3, but its distinct-value index is 0.

**Wrong:**

```ts
const data = table.getSlicerData();
data.doFilter('Region', { exclusiveRowIndexes: [1, 3] });
```

**Correct:**

```ts
const data = table.getSlicerData();
const eastIndex = data.getExclusiveData('Region').indexOf('East');
if (eastIndex !== -1) {
  data.doFilter('Region', { exclusiveRowIndexes: [eastIndex] });
}
data.doUnfilter('Region');
```

Resolve the zero-based index from the current list of distinct values
rather than using worksheet coordinates or hardcoding an index.

## Failure Mode: binding a timeline to an ordinary table

On a fresh worksheet, prepare data with a date field:

```ts
sheet.setArray(0, 0, [
  ['Region', 'Date', 'Amount'],
  ['East', new Date(2025, 0, 1), 10],
  ['West', new Date(2025, 1, 1), 20],
]);
sheet.tables.add('Sales', 0, 0, 3, 3);
```

**Wrong:**

```ts
sheet.slicers.add('Dates', 'Sales', 'Date', undefined, Slicers.SlicerType.pivotTimeline);
```

**Correct:**

```ts
sheet.pivotTables.add('Summary', 'Sales', 5, 5, GC.Spread.Pivot.PivotTableLayoutType.compact, 'Medium2');
const region = sheet.slicers.add('Regions', 'Summary', 'Region', undefined, Slicers.SlicerType.pivotTable);
const timeline = sheet.slicers.add('Dates', 'Summary', 'Date', undefined, Slicers.SlicerType.pivotTimeline);
console.log(sheet.slicers.all('Summary').length); // 2
```

The timeline expects a pivot source with a date field; the ordinary Sales
table is only the input data for that pivot. An unknown pivot target
throws. The Regions slicer and Dates timeline are distinct entries in
the same collection.
