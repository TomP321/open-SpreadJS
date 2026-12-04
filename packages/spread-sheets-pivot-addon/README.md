# @opensheets/spread-sheets-pivot-addon

Optional pivot-table add-in for OpenSheets. The spreadsheet core already
implements worksheet pivot tables, their fields, filters and aggregation.
Loading this package checks the host but does not install a separate engine
or change any workbook. Repeated loading is safe.

## Installation

Install the add-in alongside its peer for the reference `spread-sheets` package using npm
aliases for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-pivot-addon package name>@npm:@opensheets/spread-sheets-pivot-addon@^0.1.0"
```

The add-in has no named or default exports. Import it for its side effect,
then use the pivot APIs from the core.

## Example (TypeScript)

Summarize sales by region, change a source value and refresh the summary.
This example runs without a DOM host; for a visible worksheet, construct
the workbook with an HTML host element.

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
  console.log(sheet.getValue(content.row + 1, content.col + 1)); // 45 (East)
  sheet.pivotTables.remove('RegionalTotals');
} finally {
  workbook.destroy();
}
```

## Main API

| API | Purpose |
| --- | --- |
| `sheet.pivotTables.add(name, source, row, col, layout, style)` | Create a pivot from a named table or data range at a zero-based worksheet anchor. |
| `pivot.add(sourceField, caption, fieldType, subtotalType?)` | Place a source field in a pivot area; select an aggregation for a value field. |
| `GC.Spread.Pivot.PivotTableLayoutType` / `PivotTableFieldType` | Select a layout and the role of each field. |
| `GC.Pivot.SubtotalType` | Select the aggregation (for example, `sum`). |
| `pivot.getRange()` | Read the actual page-filter and content ranges. |
| `pivot.refresh()` | Rebuild the summary from source data. |
| `sheet.pivotTables.get(name)`, `all()`, `remove(name)` | Look up, list or remove worksheet pivots. |

## Behaviour notes

- Use `pivot.getRange().content` instead of assuming the first output row
  equals the requested anchor. OpenSheets reserves space above the content:
  with row anchor 0 and no page fields, the content starts on row index 1.
  In the example the anchor is E1, the headers are in E2:F2 and the content
  covers E2:F5. The page range is null because no page fields are configured.
- Keep source cells outside the output area. Use source column headers as
  field names and distinct names for each pivot in the worksheet.
- Refresh after editing source values when you need the summary rebuilt;
  obtain the content range again when changes can alter the output shape.

## Migration from earlier imports

The side-effect import and pivot API are unchanged. Replace earlier default
imports of the core with namespace or named imports:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pivot-addon';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pivot-addon';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.pivot.pivottables.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.pivot.pivottables.cjs` | CommonJS entry |
| `dist/<file-prefix>.pivot.pivottables.min.js` | Browser script tag |
| `dist/<file-prefix>.pivot.pivottables.d.ts` / `.d.cts` | Side-effect type declarations |

For script-tag use, load the OpenSheets core first:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-pivot-addon/dist/<file-prefix>.pivot.pivottables.min.js"></script>
```

A missing core global causes a load-order error in the browser entry;
a supplied namespace without a Workbook constructor produces a warning.

Licence: MIT (see `LICENSE.md`).
