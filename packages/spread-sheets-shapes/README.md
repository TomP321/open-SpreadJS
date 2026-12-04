# @opensheets/spread-sheets-shapes

Optional Auto Shapes add-in for OpenSheets. The worksheet shape collection,
shape models and drawing support are already implemented in the spreadsheet
core. Loading this add-in checks the host but does not activate a separate
drawing engine, add shapes or modify the workbook. Repeated loading is safe.

## Installation

Install the add-in together with its peer for the reference `spread-sheets` package using npm
aliases for OpenSheets:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets@^0.1.0" "<existing spread-sheets-shapes package name>@npm:@opensheets/spread-sheets-shapes@^0.1.0"
```

There are no named or default exports from this add-in. Import it for its side
effect and use the shape APIs from the core.

## Example (TypeScript)

Create a labelled rectangle over a worksheet, resize it, retrieve it by name
and remove it. The model can be used without a DOM host. To display the shapes,
construct the workbook with an HTML host element and destroy it when finished.

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-shapes';

const { Workbook, Shapes } = GC.Spread.Sheets;
const workbook = new Workbook();
try {
  const sheet = workbook.getActiveSheet();
  const box = sheet.shapes.add('Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
  box.text('Review');
  box.width(160);
  console.log(sheet.shapes.get('Box')?.text()); // Review
  sheet.shapes.remove('Box');
} finally {
  workbook.destroy();
}
```

## Main API

Access these APIs through the core (`GC.Spread.Sheets`).

| API | Purpose |
| --- | --- |
| `Shapes.AutoShapeType` | Choose a preset geometry, such as `rectangle`. |
| `sheet.shapes.add(name, type, x, y, width, height)` | Insert a shape using sheet coordinates and dimensions in pixels. |
| `shape.text(value?)`, `shape.width(value?)` | Read without an argument or update the text and width of an auto shape. |
| `sheet.shapes.get(name)` | Look up a shape, including members of groups; returns undefined when absent. |
| `sheet.shapes.all()` | List top-level entries (group handles rather than their individual members). |
| `sheet.shapes.zIndex(name, index)` | Move a top-level entry to the given zero-based stacking index. |
| `sheet.shapes.remove(name)`, `clear()` | Remove a named shape or empty the entire collection. Removing a group also removes its members. |

Choose a distinct name for each shape within a worksheet: insertion with an
existing name throws an error. Text accessors apply to text-bearing shapes,
not every specialized shape handle (for example, pictures or groups).

## Migration from earlier imports

The side-effect import and shape API are unchanged. Older code using the
former default export from the core must switch to a namespace or named import:

```ts
// Before
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-shapes';

// After
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-shapes';
```

## Package layout

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

| Path | Format |
| --- | --- |
| `dist/<file-prefix>.sheets.shapes.esm.js` | ESM side-effect entry |
| `dist/<file-prefix>.sheets.shapes.cjs` | CommonJS entry |
| `dist/<file-prefix>.sheets.shapes.min.js` | Browser script tag (AMD/CommonJS aware) |
| `dist/<file-prefix>.sheets.shapes.d.ts` / `.d.cts` | Side-effect type declarations |

For script-tag use, load the OpenSheets core before the add-in:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-shapes/dist/<file-prefix>.sheets.shapes.min.js"></script>
```

The browser entry throws a load-order error if the core global is absent. A
supplied namespace missing the Workbook constructor produces a warning.

Licence: MIT (see `LICENSE.md`).
