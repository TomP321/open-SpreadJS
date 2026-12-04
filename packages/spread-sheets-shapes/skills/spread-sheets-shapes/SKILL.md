---
name: spread-sheets-shapes
description: Use when integrating OpenSheets worksheet auto shapes, installing the shapes add-in with its core peer, adding or editing named shape objects, changing their stacking order, or troubleshooting duplicate names and browser load order.
---

# Integrate OpenSheets worksheet shapes

## Setup

Install the shapes add-in together with its core peer using npm aliases:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-shapes package name>@npm:@opensheets/spread-sheets-shapes"
```

The add-in has no named or default exports. Import it for its side effect:
it checks for the core's Workbook constructor. The core already implements
shape models, worksheet collections and drawing; importing the add-in
does not create shapes or change the workbook. Repeated loading is safe.

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

For browser script tags, load the core's
`dist/<file-prefix>.sheets.all.min.js` before the shapes add-in's
`dist/<file-prefix>.sheets.shapes.min.js`, from their respective alias packages.
Loading without the core global throws a load-order error; an incompatible
namespace without the Workbook constructor produces a diagnostic warning.

## Main API

Use the worksheet's `shapes` collection and the geometry presets exposed
by `GC.Spread.Sheets.Shapes`.

| API | Purpose |
| --- | --- |
| `Shapes.AutoShapeType.rectangle` | Preset geometry for a rectangle. |
| `sheet.shapes.add(name, type, x, y, width, height)` | Create a shape at sheet coordinates with dimensions in pixels. |
| `shape.name()`, `shape.type()` | Read the shape's name and geometry type. |
| `shape.x()`, `shape.y()`, `shape.width()`, `shape.height()` | Read the bounds in pixels. |
| `shape.text(value?)`, `shape.width(value?)` | Read or update the text and width of an auto shape. |
| `sheet.shapes.get(name)` | Retrieve a named shape, including group members; undefined when absent. |
| `sheet.shapes.all()` | List top-level entries, including group handles rather than their members. |
| `sheet.shapes.zIndex(name, index)` | Move a top-level entry to a zero-based stacking index. |
| `sheet.shapes.remove(name)`, `sheet.shapes.clear()` | Remove a named entry or empty the collection. Removing a group also removes its members. |

Names must be unique within the worksheet. Text accessors apply to
text-bearing shapes, not all specialized shape handles (such as pictures
or groups). Use the published two-argument `zIndex` signature to change
stacking order. Do not assume additional runtime methods are declared in
the public TypeScript API.

## Working TypeScript example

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

The four numeric geometry arguments are pixel coordinates and dimensions,
not zero-based row/column indexes. This example runs without a DOM host.
For a visible workbook, construct it with a mounted, sized HTML element
and destroy it at teardown.

In React, load the add-in once at application startup. Use the live workbook
from the SpreadSheets initializer or `useSpreadSheets` inside its provider
(guard against null). Add or find shapes on that workbook in initialization
or event handlers, rather than creating a new workbook or adding shapes on
every render. The wrapper owns its workbook lifecycle. This add-in does
not provide a React shape component.

## Failure Mode: importing shape symbols from the add-in

**Wrong:**

```ts
import { Shapes } from '@opensheets/spread-sheets-shapes';
```

**Correct:**

```ts
import * as GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-shapes';
const { Shapes } = GC.Spread.Sheets;
```

The add-in is side-effect-only. Use a namespace or named import for the
core instead of the former default export.

The following snippets assume `sheet` is an initialized worksheet and
`Shapes` is the namespace obtained from the core above.

## Failure Mode: creating two shapes with the same name

**Wrong:**

```ts
sheet.shapes.add('Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
sheet.shapes.add('Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80);
```

The second insertion throws. It does not update the original object.

**Correct:**

```ts
const box = sheet.shapes.get('Box') ?? sheet.shapes.add(
  'Box', Shapes.AutoShapeType.rectangle, 50, 50, 120, 80,
);
console.log(box.name());
```

Look up the object before adding it when initialization might run twice.
Use a different name for a second object.

## Failure Mode: treating the stacking index as one-based

On an empty worksheet, create two shapes in this order:

```ts
const first = sheet.shapes.add('First', Shapes.AutoShapeType.rectangle, 10, 10, 100, 50);
const second = sheet.shapes.add('Second', Shapes.AutoShapeType.rectangle, 20, 20, 100, 50);
```

**Wrong:**

```ts
// Index 0 is the first position, not the last.
sheet.shapes.zIndex('First', 0);
```

**Correct:**

```ts
sheet.shapes.zIndex('First', 1);
console.log(sheet.shapes.all()[0] === second); // true
console.log(sheet.shapes.all()[1] === first); // true
```

Use zero-based indexes on the top-level shape collection. In this
two-entry example, index 1 places First after Second without removing or
recreating either shape.
