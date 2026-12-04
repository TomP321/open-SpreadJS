# @opensheets/spread-sheets-tablesheet

Optional OpenSheets add-in for data-bound table sheets. A TableSheet tab
displays a data manager view as a spreadsheet grid, with sorting, filtering,
grouping and row editing. The spreadsheet core implements the data model,
sheet and panel; this package verifies the host without activating a separate
engine or modifying workbook state. Repeated loads are safe.

## Installation

Install the add-in and its `@mescius/spread-sheets` peer using npm aliases
for OpenSheets:

```sh
npm install @mescius/spread-sheets@npm:@opensheets/spread-sheets@^0.1.0 @mescius/spread-sheets-tablesheet@npm:@opensheets/spread-sheets-tablesheet@^0.1.0
```

The add-in has no named or default exports. Import it for its side effect;
access the TableSheet API from the core.

## Example (TypeScript)

Create a local data table, fetch a view and bind it to a TableSheet tab.
Sort and filter its records by field name. This example works without a DOM
host; to show the grid, supply an HTML host to the Workbook constructor
and retain the workbook until the application no longer needs it.

```ts
import * as GC from '@mescius/spread-sheets';
import '@mescius/spread-sheets-tablesheet';

const { Workbook, SheetType, TableSheet } = GC.Spread.Sheets;

async function showPeople() {
  const workbook = new Workbook(undefined, { sheetCount: 0 });
  try {
    const table = workbook.dataManager().addTable('people', {
      data: [{ id: 1, name: 'Ada' }, { id: 2, name: 'Ben' }],
      schema: { columns: {
        id: { dataType: 'number' },
        name: { dataType: 'string' },
      } },
    });
    const view = table.addView('directory', ['id', 'name']);
    await view.fetch();

    const sheet: unknown = workbook.addSheetTab(0, 'People', SheetType.tableSheet);
    if (!(sheet instanceof TableSheet.TableSheet)) {
      throw new Error('Expected a table sheet');
    }
    sheet.setDataView(view);
    sheet.sort([{ field: 'id', ascending: false }]);
    console.log(sheet.sort()[0]?.ascending); // false (descending)
    sheet.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
    console.log(view.visibleLength()); // 1
    sheet.removeFilter();
    sheet.removeSort();
  } finally {
    workbook.destroy();
  }
}

await showPeople();
```

Fetch the data view before relying on its rows. A bound TableSheet is not a
regular worksheet table created with `sheet.tables.add`: the view supplies
its records and columns. The grid includes an extra row for insertion;
use `view.visibleLength()` to count visible records rather than counting grid rows.

## Main API

These are core APIs, not exports of the add-in.

| API | Purpose |
| --- | --- |
| `workbook.dataManager().addTable(name, options)` | Define a data source and its schema. |
| `table.addView(name, columns)`, `view.fetch()` | Choose fields or column definitions and load the records asynchronously. |
| `workbook.addSheetTab(index, name, SheetType.tableSheet)` | Create a table sheet at a zero-based tab index. |
| `sheet.setDataView(view)`, `getDataView()` | Bind or retrieve the active data view. |
| `sheet.sort(sorts)`, `removeSort()` | Order records by fields or reset the sort. |
| `sheet.filter(filters)`, `removeFilter()` | Restrict visible records or clear the filter. |
| `sheet.groupBy(groups)` | Group the bound records by field. |
| `sheet.addRow(data)`, `removeRow(row)` | Add or remove records through the view. |
| `sheet.getChanges()`, `submitChanges()`, `cancelChanges()` | Inspect pending changes, submit or discard them. |
| `workbook.getSheetTab(name)`, `removeSheetTab(name)` | Look up or remove a table sheet tab. |

Sort and filter descriptors address fields by name, not worksheet column
indexes. View row indexes are zero-based and reflect the current view order.

## Migration from earlier imports

The side-effect import and TableSheet APIs are unchanged. Replace the former
core default import with a namespace or named import:

```ts
// Before
import GC from '@mescius/spread-sheets';
import '@mescius/spread-sheets-tablesheet';

// After
import * as GC from '@mescius/spread-sheets';
import '@mescius/spread-sheets-tablesheet';
```

## Package layout

| Path | Format |
| --- | --- |
| `dist/gc.spread.sheets.tablesheet.esm.js` | ESM side-effect entry |
| `dist/gc.spread.sheets.tablesheet.cjs` | CommonJS entry |
| `dist/gc.spread.sheets.tablesheet.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/gc.spread.sheets.tablesheet.d.ts` / `.d.cts` | Side-effect type declarations |

For script-tag use, load the OpenSheets core first:

```html
<script src="./node_modules/@mescius/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@mescius/spread-sheets-tablesheet/dist/gc.spread.sheets.tablesheet.min.js"></script>
```

The browser entry throws if the core global is absent. A supplied namespace
without a Workbook constructor produces a warning.

Licence: MIT (see `LICENSE.md`).
