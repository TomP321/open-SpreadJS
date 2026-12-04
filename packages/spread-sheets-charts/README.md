# @opensheets/spread-sheets-charts

Optional Charts add-in for OpenSheets. The chart collection, chart model and
rendering are already part of the spreadsheet core; this package preserves
the add-in installation recipe by checking that the core is present.
Importing it repeatedly does not register new charts or change the workbook.

## Installation

Install the add-in alongside its peer for the reference `spread-sheets` package using npm aliases
for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-charts package name>@npm:@opensheets/spread-sheets-charts@^0.1.0"
```

The package exports no named or default symbols. Load it as a side-effect
import; access the chart API through the core, not through the add-in.

## Example (TypeScript)

Populate a worksheet and add a column chart. This example runs without a DOM
host; to display the sheet and chart, pass a host element to `new Workbook(host)`
and destroy the workbook when the application no longer needs it.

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
  sheet.charts.remove('Sales');
} finally {
  workbook.destroy();
}
```

## Main API

These APIs belong to the core, under `GC.Spread.Sheets`.

| API | Purpose |
| --- | --- |
| `Charts.ChartType` | Select a chart's kind (for example, `columnClustered` or `line`). |
| `sheet.charts.add(name, type, x, y, width, height, dataRange)` | Create a chart at the given pixel position and size, with an A1-style data range. |
| `sheet.charts.get(name)` | Retrieve an existing chart by name, or null if absent. |
| `sheet.charts.all()` | List the worksheet's current charts. |
| `sheet.charts.remove(name)` | Remove the named chart, if present. |
| `sheet.charts.clear()` | Remove all charts from the worksheet. |

Chart names must be nonempty and unique within the sheet. The `combo` enum
value cannot be passed directly to `add`. For other application-specific chart
types and styling options, consult the core API and verify the features your
application needs.

## Migration from earlier imports

The side-effect import and worksheet chart API are unchanged. If older consumer
code uses the former default export of the core, switch to a namespace or named
import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-charts';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-charts';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.charts.esm.js` | ESM (side-effect entry) |
| `dist/<file-prefix>.sheets.charts.cjs` | CommonJS (`require('@opensheets/spread-sheets-charts')`) |
| `dist/<file-prefix>.sheets.charts.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.charts.d.ts` / `.d.cts` | Side-effect type declarations |

For browser script tags, load the OpenSheets core first so `window.GC` exists:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-charts/dist/<file-prefix>.sheets.charts.min.js"></script>
```

Without a core global the browser entry throws a load-order error; a supplied
namespace without a workbook constructor emits a diagnostic warning.

Licence: MIT (see `LICENSE.md`).
