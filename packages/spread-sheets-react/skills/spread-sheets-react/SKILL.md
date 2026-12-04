---
name: spread-sheets-react
description: Use when integrating the OpenSheets React workbook host, declaring sheets and columns, handling workbook events, or accessing a workbook through its provider and hook.
---

# Integrate OpenSheets in React

## Setup

Install the core under the exact peer name used by the wrapper, plus the React
and UI peers:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" @opensheets/spread-sheets-react 'react@>=18.3.1' 'react-dom@>=18.3.1' 'antd@^6.7.2' 'dayjs@^1.11.23'
```

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

Use matching React and ReactDOM versions. Import the core's stylesheet
(`spread-sheets/styles/<file-prefix>.sheets.excel2013white.css`) from the
application entry. Do not install a second copy of the core under a different
name: workbook instances and add-ins must use the same peer.

For existing imports from the reference `spread-sheets-react` package, install the wrapper
as an npm alias (`"<existing spread-sheets-react package name>@npm:@opensheets/spread-sheets-react"`)
instead and use that name consistently. All component imports are named.

## API and lifecycle

- `SpreadSheets` / `SpreadSheetsProp`: canvas host, workbook options,
  `hostStyle`, `workbookInitialized`, and model event callbacks.
- `Worksheet` / `WorksheetProp`: declarative sheet name, dimensions and
  optional `dataSource`. Use stable React keys when reordering sheets.
- `Column` / `ColumnProp`: positional column settings (width in pixels,
  header text, formatter, optional binding `dataField`). Column order starts
  at index zero; there is no `index` prop.
- `SpreadSheetsProvider` / `SpreadSheetsProviderProps`: scope one workbook
  host and any sibling or descendant workbook consumers.
- `useSpreadSheets`: returns the live workbook or null until mount and
  after unmount. It throws outside the provider. The raw
  `SpreadSheetsContext` returns undefined outside a provider.
- `IEventTypeObj`: description of the model event (`type` is its name);
  the second callback argument contains event-specific data.

Only the host renders DOM. Put Worksheet markers directly inside SpreadSheets
and Column markers inside Worksheet (fragments are accepted). No worksheets
means one default sheet. Give the host a nonzero height, either through
`hostStyle` or by sizing its parent. The workbook is destroyed on unmount;
ordinary prop updates do not require constructing another workbook.

## Working TSX example

```tsx
import {
  Column, SpreadSheets, SpreadSheetsProvider, Worksheet, useSpreadSheets,
  type IEventTypeObj,
} from '@opensheets/spread-sheets-react';

function EditAmount() {
  const workbook = useSpreadSheets();
  return (
    <button disabled={!workbook} onClick={() => workbook?.commandManager().execute({
      cmd: 'editCell', row: 0, col: 0, newValue: 5,
    })}>Set amount</button>
  );
}

export function Spreadsheet() {
  return (
    <SpreadSheetsProvider>
      <SpreadSheets
        hostStyle={{ height: 300 }}
        workbookInitialized={workbook => workbook.getSheet(0).setValue(0, 0, 3)}
        valueChanged={(event: IEventTypeObj, args) => console.log(event.type, args.newValue)}
      >
        <Worksheet name="Data" rowCount={50}>
          <Column width={120} headerText="Amount" />
        </Worksheet>
      </SpreadSheets>
      <EditAmount />
    </SpreadSheetsProvider>
  );
}
```

The initializer can use configured worksheets immediately. The hook works
from a sibling of the host because both are inside the same provider. Cell
edits do not cause context updates; the core owns spreadsheet rendering.
For a host that needs only the initializer, omit the provider.

## Failure Mode: treating the host as a React class

**Wrong:**
```tsx
const wrapper = new SpreadSheets({});
```

**Correct:**
```tsx
<SpreadSheets hostStyle={{ height: 300 }}
  workbookInitialized={workbook => workbook.getSheet(0).setValue(0, 0, 3)} />
```

The components are functional. Use the initializer or the provider hook
for the underlying workbook instead of constructing the wrapper or storing
a class ref.

## Failure Mode: calling the hook without a provider

**Wrong:**
```tsx
<>
  <SpreadSheets />
  <EditAmount />
</>
```

**Correct:**
```tsx
<SpreadSheetsProvider>
  <SpreadSheets hostStyle={{ height: 300 }} />
  <EditAmount />
</SpreadSheetsProvider>
```

Do not assume the hook result is non-null on the first render. Use a
separate provider for each workbook.

## Failure Mode: reading model data from the first event argument

**Wrong:**
```tsx
<SpreadSheets valueChanged={event => console.log(event.newValue)} />
```

**Correct:**
```tsx
<SpreadSheets valueChanged={(event, args) => console.log(event.type, args.newValue)} />
```

This is a model callback, not a React DOM event. Read the value from
the second argument.

## Script-tag consumers

The script-tag bundle exposes only SpreadSheets, Worksheet and Column on
`GC.Spread.Sheets.React`. Load React and ReactDOM 18.3.1 UMD globals and the
core first. Provider, context and hook are available through the npm entry,
not the script-tag global.
