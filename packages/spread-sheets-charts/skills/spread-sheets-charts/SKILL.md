---
name: spread-sheets-charts
description: Use when integrating OpenSheets worksheet charts, installing the charts add-in with its core peer, creating charts from cell data, managing named chart objects, or troubleshooting chart creation and browser load order.
---

# Integrate OpenSheets worksheet charts

## Setup

Install the add-in and its core peer under the aliases used by the add-in:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-charts package name>@npm:@opensheets/spread-sheets-charts"
```

Load the charts package as a side-effect import. It has no named or default
exports. Unlike a plugin that registers new formula functions, this add-in
only checks for the core's Workbook constructor: chart creation, storage
and rendering are already implemented in the core. Repeated imports do not
create charts or change the workbook.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For browser script tags, load the core's
`dist/<file-prefix>.sheets.all.min.js` before the charts add-in's
`dist/<file-prefix>.sheets.charts.min.js`, from their respective alias packages.
Loading the add-in without the core global throws a load-order error; a
namespace missing the workbook constructor produces a diagnostic warning.

## Main API

Access the chart collection on the worksheet and chart types through
`GC.Spread.Sheets.Charts`.

| API | Purpose |
| --- | --- |
| `Charts.ChartType.columnClustered` | Clustered column chart type. |
| `sheet.charts.add(name, type, x, y, width, height, dataRange)` | Create a chart with position and size in pixels and an A1-style source range. |
| `sheet.charts.get(name)` | Retrieve a chart by name, or null if absent. |
| `sheet.charts.all()` | Return an array of the current worksheet charts. |
| `sheet.charts.remove(name)` | Remove a named chart; a missing name is a no-op. |
| `sheet.charts.clear()` | Remove every chart on that worksheet. |

Names must be nonempty and unique within the worksheet. Use the chart
collection to add or remove objects, not the array returned by `all()`.
The returned chart object exposes methods such as `name()`, `chartType()`,
`x()` and `width()`. Select a concrete chart type: the `combo` enum member
cannot be used directly in `add`. Verify support for other chart types
and styling options against the core before relying on them.

## Working TypeScript example

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-charts';

const { Workbook, Charts } = GC.Spread.Sheets;
const workbook = new Workbook();
try {
  const sheet = workbook.getActiveSheet();
  sheet.setArray(0, 0, [['Region', 'Units'], ['North', 1200], ['South', 900]]);
  const chart = sheet.charts.add(
    'Sales', Charts.ChartType.columnClustered, 140, 10, 260, 140, 'A1:B3',
  );
  console.log(chart.name()); // Sales
  console.log(sheet.charts.get('Sales') === chart); // true
  sheet.charts.remove('Sales');
} finally {
  workbook.destroy();
}
```

Worksheet row and column arguments to `setArray` are zero-based; the chart
data range is the A1-style string including the header row. This example
runs without a DOM host. To display the chart, create a workbook with a
mounted, sized host element, keep the workbook alive while it is displayed
and destroy it at teardown.

In React, import the add-in once at application startup. Use the live
workbook from the SpreadSheets initializer or from `useSpreadSheets`
inside its provider (guard against null). Create or look up charts on that
workbook rather than constructing a second workbook. Do not add charts on
every React render or destroy the wrapper-owned workbook yourself. This
package does not export a React chart component.

## Failure Mode: importing chart symbols from the add-in

**Wrong:**

```ts
import { Charts } from '@opensheets/spread-sheets-charts';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-charts';
const { Charts } = GC.Spread.Sheets;
```

Use a namespace or named import for the core, not its former default
export. The charts add-in remains a side-effect-only entry.

The next snippets assume `sheet` is an initialized worksheet containing
the source data from the example and `Charts` comes from the core.

## Failure Mode: adding an existing chart name again

**Wrong:**

```ts
sheet.charts.add('Sales', Charts.ChartType.columnClustered, 140, 10, 260, 140, 'A1:B3');
sheet.charts.add('Sales', Charts.ChartType.columnClustered, 140, 10, 260, 140, 'A1:B3');
```

The second call throws instead of returning or replacing the existing chart.

**Correct:**

```ts
const salesChart = sheet.charts.get('Sales') ?? sheet.charts.add(
  'Sales', Charts.ChartType.columnClustered, 140, 10, 260, 140, 'A1:B3',
);
console.log(salesChart.name());
```

Look up the chart first when the setup can run more than once. If replacement
is intentional, remove the existing chart before adding a new one.

## Failure Mode: using the combo enum directly in add

**Wrong:**

```ts
sheet.charts.add('Units', Charts.ChartType.combo, 140, 10, 260, 140, 'A1:B3');
```

**Correct:**

```ts
sheet.charts.add('Units', Charts.ChartType.columnClustered, 140, 10, 260, 140, 'A1:B3');
```

Here a clustered column chart meets the example's need to compare units by
region. Do not treat the combo enum as a constructible chart type.
