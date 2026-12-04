# @opensheets/spread-sheets-react

React wrapper components (`<SpreadSheets>`, `<Worksheet>`, `<Column>`) for
`@opensheets/spread-sheets`. The React components host the workbook and configure
its sheets and columns; the core owns cell updates and rendering.

## Installation

Install the core under the peer name that the wrapper imports. Do not also load
the core under a second package name in the same app.

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" @opensheets/spread-sheets-react react react-dom antd dayjs
```

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

```tsx
import { SpreadSheets, Worksheet, Column } from '@opensheets/spread-sheets-react';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';

export function Spreadsheet() {
  return (
    <SpreadSheets hostStyle={{ height: 300 }}>
      <Worksheet>
        <Column width={120} />
      </Worksheet>
    </SpreadSheets>
  );
}
```

For existing imports under the reference `spread-sheets-react` package, install the wrapper
under that name with `npm install "<existing spread-sheets-react package name>@npm:@opensheets/spread-sheets-react"`
instead, and keep the same core alias.
Peer dependencies: `react` and `react-dom` (>= 18.3.1; development and tests use React 19.3.1), Ant Design (^6.7.2), dayjs (^1.11.23), and the spreadsheet core.

## Main exports

| Export | Use |
| --- | --- |
| `SpreadSheets`, `SpreadSheetsProp` | Host, workbook options, initialization and event callbacks. |
| `Worksheet`, `WorksheetProp` | Sheet configuration and optional binding data. |
| `Column`, `ColumnProp` | Column configuration, optional binding field, width in pixels and header text. |
| `IEventTypeObj` | First argument of model event handlers, with the event name in `type`; the second argument contains event-specific details. |
| `SpreadSheetsProvider`, `SpreadSheetsProviderProps` | Share a single host workbook with descendants. |
| `useSpreadSheets`, `SpreadSheetsContext` | Read the shared workbook. The hook checks that a provider exists. |

`Worksheet` and `Column` are declarative markers, not independent DOM controls.
Place worksheets directly inside the host (React fragments are accepted) and
columns inside their worksheet. Columns are assigned by position, starting at
zero: there is no `index` prop. Stable worksheet keys preserve sheet identity on
reorder. Unsupported runtime properties or marker children throw `NotImplemented`.

## Programmatic access (functional components)

The JSX composition and existing props (including `workbookInitialized`) are unchanged.
The wrapper is now a function component, not a React class; do not construct it with
`new SpreadSheets(props)` or keep a ref to the wrapper class. To access the underlying
workbook, use the initializer as before or share the live workbook with descendants:

Before (wrapper class ref, no longer supported):

```tsx
const wrapperRef = React.createRef<SpreadSheets>();
<SpreadSheets ref={wrapperRef} />;
```

After (access the actual workbook):

```tsx
<SpreadSheets workbookInitialized={workbook => workbook.getSheet(0).setValue(0, 0, 'Ready')} />;
```

With a provider, a sibling can also use the workbook:

```tsx
import { SpreadSheets, SpreadSheetsProvider, Worksheet, useSpreadSheets } from '@opensheets/spread-sheets-react';

function WorkbookConsumer() {
  const workbook = useSpreadSheets();
  return <button disabled={!workbook} onClick={() => workbook?.refresh()}>Refresh</button>;
}

export function Spreadsheet() {
  return (
    <SpreadSheetsProvider>
      <SpreadSheets><Worksheet name="Data" /></SpreadSheets>
      <WorkbookConsumer />
    </SpreadSheetsProvider>
  );
}
```

One host per provider. The hook (and exported `SpreadSheetsContext`) exposes the live
workbook or null before initialization/after unmount. Outside a provider the raw
context is undefined and the hook throws; a standalone `<SpreadSheets />` still
works. Cell edits do not update the context. Existing JSX and props are unchanged;
the added provider and hook are named exports (no default import). The current
installation also supplies Ant Design and dayjs as peers.

## Script tags (no bundler)

Use React and ReactDOM 18.3.1 for the UMD paths below; React 19 no longer ships these UMD files.

Like the official wrapper's `dist/<file-prefix>.sheets.react.min.js`, this package ships a
`<script>`-tag build with the same file name. Load React, ReactDOM and the reference component core as
globals first; the bundle installs the components on `GC.Spread.Sheets.React`:

```html
<link rel="stylesheet" href="/node_modules/@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css" />
<div id="sheet" style="width: 900px; height: 460px"></div>
<script src="/node_modules/react/umd/react.production.min.js"></script>
<script src="/node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-react/dist/<file-prefix>.sheets.react.min.js"></script>
<script>
  var R = GC.Spread.Sheets.React; // { SpreadSheets, Worksheet, Column }
  ReactDOM.createRoot(document.getElementById('sheet')).render(
    React.createElement(R.SpreadSheets, null, React.createElement(R.Worksheet, { name: 'Sheet1' }))
  );
</script>
```

The v19 public docs show only bundler usage for this wrapper and name no script-tag global;
we expose the historical `GC.Spread.Sheets.React` namespace (docs/STATUS.md, GAP-52-3).

Licence: MIT (see `LICENSE.md`).
