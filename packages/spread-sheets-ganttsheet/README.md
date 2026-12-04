# @opensheets/spread-sheets-ganttsheet

Gantt sheet add-in for OpenSheets. It provides the package entry for project
planning applications that load the Gantt add-in separately. The actual Gantt
sheet, scheduling model and canvas rendering belong to the spreadsheet core.
Loading this add-in checks the core host without activating or replacing
features, and repeated loads leave the namespace unchanged.

## Installation

Install the add-in alongside its peer for the reference `spread-sheets` package using npm aliases
for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-ganttsheet package name>@npm:@opensheets/spread-sheets-ganttsheet@^0.1.0"
```

The package has no named or default exports. Import it for its side effect;
access the Gantt API through `GC.Spread.Sheets` in the core.

## Example (TypeScript)

Create a Gantt tab and bind a fetched data view containing task names and
durations. The example uses a workbook without a DOM host; to display the
chart, construct the workbook with a host element instead and keep it alive
until the application no longer needs it.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-ganttsheet';

const { Workbook, SheetType, GanttSheet } = GC.Spread.Sheets;

async function createPlan() {
  const workbook = new Workbook(undefined, { sheetCount: 0 });
  try {
    const table = workbook.dataManager().addTable('plan', {
      data: [
        { name: 'Design', duration: '2d' },
        { name: 'Build', duration: '1w' },
      ],
      schema: { columns: {
        name: { dataType: 'string' },
        duration: { dataType: 'string' },
      } },
    });
    const view = table.addView('tasks', ['name', 'duration']);
    await view.fetch();

    const sheet: unknown = workbook.addSheetTab(0, 'Plan', SheetType.ganttSheet);
    if (!(sheet instanceof GanttSheet.GanttSheet)) {
      throw new Error('Expected a Gantt sheet');
    }
    sheet.bindGanttView(view);
    console.log(sheet.project.count); // 3: project summary + two tasks
    console.log(sheet.getTaskByRow(1).name); // Design
  } finally {
    workbook.destroy();
  }
}

await createPlan();
```

An unbound Gantt sheet can schedule tasks through its project model but has no
task grid rows or columns. Bind a data view before expecting the grid to show
your plan. Binding or refreshing the view rebuilds the project's task list.

## Main API

These are core APIs, not exports of the add-in.

| API | Purpose |
| --- | --- |
| `workbook.addSheetTab(index, name, SheetType.ganttSheet)` | Add a Gantt tab at the specified zero-based tab index. |
| `GanttSheet.GanttSheet` | Gantt sheet constructor in `GC.Spread.Sheets.GanttSheet`. |
| `sheet.bindGanttView(view, options?)` | Populate the project from the view; options include the default scheduling mode and whether to show the Gantt column. |
| `sheet.project` | Project model with tasks, dependencies, calendar and timescale. |
| `project.addTasks(data)` | Append tasks to the scheduling model. |
| `project.suspendSchedule()` / `project.resumeSchedule()` | Batch scheduling changes and run the scheduling pass when resumed. |
| `sheet.getTaskByRow(rowIndex)` | Look up a task by zero-based row in the project's current display order; row 0 is the project summary. |

Gantt-specific types and model APIs are provided by
`GC.Spread.Sheets.GanttSheet`, including `Project`, `Task` and `Calendar`.
Durations such as `2d` and `1w` are interpreted through the project mapping and
calendar settings.

## Migration from earlier imports

The side-effect import is unchanged. Replace the former default import of
the spreadsheet core with a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-ganttsheet';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-ganttsheet';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.ganttsheet.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.sheets.ganttsheet.cjs` | CommonJS entry |
| `dist/<file-prefix>.sheets.ganttsheet.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.ganttsheet.d.ts` / `.d.cts` | Side-effect type declarations |

For browser script tags, load the OpenSheets core first:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-ganttsheet/dist/<file-prefix>.sheets.ganttsheet.min.js"></script>
```

Without a core global the browser entry throws a load-order error; a supplied
namespace without a workbook constructor emits a diagnostic warning.

Licence: MIT (see `LICENSE.md`).
