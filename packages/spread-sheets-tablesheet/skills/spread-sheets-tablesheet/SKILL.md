---
name: spread-sheets-tablesheet
description: Use when integrating OpenSheets data-bound table sheets, installing the TableSheet add-in with its core peer, creating a tab from a fetched data manager view, sorting or filtering records, or troubleshooting tab types and row counts.
---

# Integrate OpenSheets TableSheet

## Setup

Install the add-in and its workbook peer under the aliases used by the
consumer imports:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-tablesheet package name>@npm:@opensheets/spread-sheets-tablesheet"
```

The add-in exports no symbols. Import it for its side effect: it checks
the shared core's Workbook constructor. The data manager, TableSheet and
TableSheetPanel already live in the core. Importing the add-in does not
create tabs, load records or alter a workbook. Repeated loading is safe.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For script tags, load the OpenSheets core's
`dist/<file-prefix>.sheets.all.min.js` before the add-in's
`dist/<file-prefix>.sheets.tablesheet.min.js`, from their respective alias
packages. Without the core global, the browser entry throws; a namespace
without the Workbook constructor produces a diagnostic warning.

## Main API

Use the Workbook's data manager and `GC.Spread.Sheets.TableSheet`
namespace from the core.

| API | Purpose |
| --- | --- |
| `workbook.dataManager().addTable(name, options)` | Define the source records and schema. |
| `table.addView(name, columns)` | Select the fields or column definitions for a view. |
| `await view.fetch()` | Load the source records before reading or binding the view. |
| `workbook.addSheetTab(index, name, SheetType.tableSheet)` | Create a TableSheet at a zero-based tab position. |
| `sheet.setDataView(view)`, `getDataView()` | Attach or retrieve the data view. |
| `sheet.sort(sorts?)`, `removeSort()` | Set/get sort descriptors or reset ordering. |
| `sheet.filter(filters?)`, `removeFilter()` | Set/get filter descriptors or clear filtering. |
| `view.visibleLength()` | Count currently visible view records. |
| `sheet.groupBy(groups)` | Group the bound records by field. |
| `sheet.addRow(data)`, `removeRow(row)` | Add or remove records through the view. |
| `sheet.getChanges()`, `submitChanges()`, `cancelChanges()` | Inspect, submit or discard pending changes. |
| `workbook.getSheetTab(name)`, `removeSheetTab(name)` | Find or remove the named tab. |

A TableSheet is a workbook tab backed by a data manager view, not a
regular worksheet table created with `sheet.tables.add(...)`. Use
schema/view field names in sort and filter descriptors. View row indexes
are zero-based and refer to the current view order, which changes after
sorting or filtering. The grid also includes an insertion row; the grid
row count is not the number of visible records.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-tablesheet';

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

    const tab: unknown = workbook.addSheetTab(0, 'People', SheetType.tableSheet);
    if (!(tab instanceof TableSheet.TableSheet)) {
      throw new Error('Expected a table sheet');
    }
    tab.setDataView(view);
    tab.sort([{ field: 'id', ascending: false }]);
    console.log(tab.sort()[0]?.ascending); // false
    tab.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
    console.log(view.visibleLength()); // 1
    tab.removeFilter();
    tab.removeSort();
    console.log(view.visibleLength()); // 2
    workbook.removeSheetTab('People');
  } finally {
    workbook.destroy();
  }
}

await showPeople();
```

The example exercises the data model without a browser host. For an
interactive grid, pass a mounted, sized HTML element to the Workbook and
keep that instance alive until teardown.

In React, load the add-in at application startup. Use the live workbook
from the SpreadSheets initializer or `useSpreadSheets` inside its provider
(check for null). Fetch and bind the view during initialization or an event
handler, not on each render. Do not create or destroy the wrapper-owned
workbook yourself. This add-in has no React component or provider.

## Failure Mode: importing a TableSheet class from the add-in

**Wrong:**

```ts
import { TableSheet } from '@opensheets/spread-sheets-tablesheet';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-tablesheet';
const { TableSheet, SheetType } = GC.Spread.Sheets;
```

Use a namespace or named core import rather than the former core default
import. The add-in is a side-effect-only entry.

## Failure Mode: creating an ordinary worksheet for a data view

Assume `workbook` and the fetched `view` are from the example, before
creating the People tab.

**Wrong:**

```ts
workbook.addSheet(0, new GC.Spread.Sheets.Worksheet('People'));
```

**Correct:**

```ts
const tab: unknown = workbook.addSheetTab(0, 'People', SheetType.tableSheet);
if (!(tab instanceof TableSheet.TableSheet)) {
  throw new Error('Expected a table sheet');
}
tab.setDataView(view);
```

The regular worksheet does not provide the TableSheet data binding
contract. Use the explicit tab type and narrow the returned value before
calling TableSheet-specific methods.

## Failure Mode: counting all source records after filtering

Assume `tab` is the bound TableSheet and `view` its fetched two-record
view from the example.

**Wrong:**

```ts
tab.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
console.log(view.length()); // total source records, not the visible count
```

**Correct:**

```ts
tab.filter([{ field: 'name', values: [{ value: 'Ada' }] }]);
console.log(view.visibleLength()); // 1
tab.removeFilter();
console.log(view.visibleLength()); // 2
```

Use the view's visible record count rather than its source size or the
grid row count. Clearing the filter restores the other record.
