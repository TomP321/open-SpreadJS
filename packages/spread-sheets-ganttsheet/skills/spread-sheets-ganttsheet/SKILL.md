---
name: spread-sheets-ganttsheet
description: Use when integrating OpenSheets Gantt tabs, installing the Gantt add-in with its core peer, binding task data to a project, working with scheduling and task rows, or troubleshooting an empty Gantt grid.
---

# Integrate OpenSheets Gantt sheets

## Setup

Install the add-in and its core peer using npm aliases:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-ganttsheet package name>@npm:@opensheets/spread-sheets-ganttsheet"
```

Import the add-in for its side effect. It has no named or default exports.
It checks for the core's Workbook constructor; the Gantt model, scheduler
and canvas renderer already live in the core. Repeated imports do not
create tasks or modify the namespace.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For browser script tags, load the core's
`dist/<file-prefix>.sheets.all.min.js` before the add-in's
`dist/<file-prefix>.sheets.ganttsheet.min.js`, from their respective alias
packages. Without the core global the add-in throws a load-order error;
a namespace missing the workbook constructor produces a warning.

## Main API

Use the core namespace `GC.Spread.Sheets`, including its
`GanttSheet` namespace.

| API | Purpose |
| --- | --- |
| `workbook.dataManager().addTable(name, options)` | Define the task data source and schema. |
| `table.addView(name, columns)` / `await view.fetch()` | Select and load task fields. |
| `workbook.addSheetTab(index, name, SheetType.ganttSheet)` | Insert a Gantt tab at a zero-based tab index. |
| `GanttSheet.GanttSheet` | Gantt sheet constructor; use it to narrow a tab reference. |
| `sheet.bindGanttView(view, options?)` | Populate the project and grid from the view; options include `defaultMode` and `enableGanttColumn`. |
| `sheet.project` | Project model, including the root summary, tasks, dependencies and calendar. |
| `project.addTasks(data)` | Append tasks to the scheduling model. |
| `project.suspendSchedule()` / `project.resumeSchedule()` | Batch scheduling changes; balance each suspension with a resume. |
| `sheet.getTaskByRow(rowIndex)` | Find a task in the current display order, not by persistent task identity. |

A bound view maps columns such as `name` and `duration` to task fields.
Durations such as `2d` and `1w` are parsed using the project mapping and
calendar settings. Rebinding or refreshing the view rebuilds the task
list, so do not rely on cached task object references after a refresh.
An unbound sheet has a project model but no task grid.

## Working TypeScript example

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
    console.log(sheet.project.count); // 3: summary + two tasks
    console.log(sheet.getTaskByRow(1).name); // Design
    console.log(sheet.getTaskByRow(2).name); // Build
  } finally {
    workbook.destroy();
  }
}

await createPlan();
```

This example is host-free. For a visible Gantt chart, use a mounted, sized
DOM host when constructing the workbook and destroy it at teardown, not
immediately after binding.

In React, import the add-in once at application startup. Use the workbook
from the SpreadSheets initializer or from `useSpreadSheets` inside
its provider (guard against null) to create the Gantt tab and bind the
view. Perform initialization once per workbook, not on each render.
The wrapper owns that workbook's destruction. The add-in does not export
a React Gantt component.

## Failure Mode: importing the Gantt API from the add-in

**Wrong:**

```ts
import { GanttSheet } from '@opensheets/spread-sheets-ganttsheet';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-ganttsheet';
const { GanttSheet } = GC.Spread.Sheets;
```

Use a namespace or named import for the core, not its former default
export. The add-in remains a side-effect-only package.

The following snippets assume the Gantt tab `sheet` and the two-record
data view `view` from the example, before binding.

## Failure Mode: adding tasks without binding the grid

**Wrong:**

```ts
sheet.project.addTasks([{ name: 'Design', duration: '2d' }]);
```

This adds a task to the unbound project but does not create a visible
task grid. Do not treat project-only changes as a substitute for binding.

**Correct:**

```ts
await view.fetch();
sheet.bindGanttView(view);
```

For changes to the bound data, remember that importing the view replaces
the non-summary tasks rather than appending to the existing project.

## Failure Mode: treating row zero as the first data task

**Wrong:**

```ts
const firstTask = sheet.getTaskByRow(0);
```

After the view is bound, row zero represents the project summary.

**Correct:**

```ts
const firstTask = sheet.getTaskByRow(1);
console.log(firstTask.name); // Design
```

Here row 1 is the first data task in the initial display order. Sorting
can change the row order; check the current row and task before editing.
