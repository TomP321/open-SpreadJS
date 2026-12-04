# @opensheets/spread-sheets-slicers

Optional OpenSheets add-in for worksheet slicers: interactive table and pivot
field filters, plus timelines for pivot date fields. The spreadsheet core
already implements these objects and their data models. This package checks
the host without activating a separate engine or changing workbook state.
Loading it repeatedly is safe.

## Installation

Install the add-in and its peer for the reference `spread-sheets` package using npm aliases
for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-slicers package name>@npm:@opensheets/spread-sheets-slicers@^0.1.0"
```

The add-in has no named or default exports. Import it for its side effect;
use the slicer APIs from the core.

## Example (TypeScript)

Create a table slicer bound to the Region column of an existing table.
Rename its caption, apply a filter using the table's shared slicer data,
then clear the filter and remove the slicer. The model works without a
DOM host; supply an HTML host to the Workbook constructor for interactive
slicer controls.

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
  console.log(sheet.getRowVisible(2)); // false (West)
  data.doUnfilter('Region');
  sheet.slicers.remove('Regions');
} finally {
  workbook.destroy();
}
```

## Main API

| API | Purpose |
| --- | --- |
| `sheet.slicers.add(name, targetName, itemName, style?, type?)` | Bind a new slicer to an existing table column or pivot field on the sheet. The default type is `GC.Spread.Sheets.Slicers.SlicerType.table`. |
| `SlicerType.pivotTable`, `SlicerType.pivotTimeline` | Select pivot field items or a date timeline; supply the pivot table name as the target. |
| `slicer.captionName(value?)`, `width(value?)`, `height(value?)` | Read or set the caption and pixel dimensions. |
| `sheet.slicers.get(name)`, `all(targetName?, itemName?)` | Look up a slicer (undefined if absent) or list slicers by source and field. |
| `sheet.slicers.remove(name)`, `clear()` | Remove a named slicer or empty the collection. |
| `table.getSlicerData()` | Access the shared filtering model for that table. |
| `data.getExclusiveData(columnName)` | Read distinct column values; use their zero-based indexes for selection, not worksheet row indexes. |
| `data.doFilter(columnName, conditional)`, `doUnfilter(columnName)` | Apply or clear a column filter on the table. |

Create the source table or pivot table before adding its slicer; an unknown
target name throws an error. Slicers of the same table share filter data.
A timeline needs a pivot date field, not a regular worksheet table.

## Migration from earlier imports

The side-effect import and slicer APIs are unchanged. Replace the former
core default import with a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-slicers';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-slicers';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.slicers.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.sheets.slicers.cjs` | CommonJS entry |
| `dist/<file-prefix>.sheets.slicers.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.slicers.d.ts` / `.d.cts` | Side-effect type declarations |

For script-tag use, load the OpenSheets core first:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-slicers/dist/<file-prefix>.sheets.slicers.min.js"></script>
```

The browser entry throws if the core global is absent. A supplied namespace
without a Workbook constructor produces a warning.

Licence: MIT (see `LICENSE.md`).
