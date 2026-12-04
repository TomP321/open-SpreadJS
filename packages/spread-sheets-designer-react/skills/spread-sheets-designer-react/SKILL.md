---
name: spread-sheets-designer-react
description: Use when mounting the OpenSheets Designer in a React application, configuring its host and initial workbook, or accessing the live Designer control through its initializer, provider and hook.
---

# Integrate the OpenSheets Designer in React

## Setup

Install both underlying packages under the peer names used by the wrapper
and Designer so that all consumers share the same core and control:

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-designer package name>@npm:@opensheets/spread-sheets-designer" @opensheets/spread-sheets-designer-react 'react@>=18.3.1' 'react-dom@>=18.3.1' 'antd@^6.7.2' 'dayjs@^1.11.23'
```

Use matching React and ReactDOM versions. Import the core and Designer
stylesheets from the application entry. In a Vite TypeScript application,
include the usual `vite/client` types for CSS imports. If existing imports use
the reference `spread-sheets-designer-react` package, install the wrapper under that name
using `"<existing spread-sheets-designer-react package name>@npm:@opensheets/spread-sheets-designer-react"`
instead. Use named imports in either case. Avoid installing another copy of
the core or Designer alongside the aliases.

## API and lifecycle

- `Designer` / `DesignerProp`: functional host with optional `config`,
  `spreadOptions`, `designerInitialized`, `styleInfo`, `className` and
  `children`. Give its container a nonzero height; by default the host
  has 100% width and height.
- `DesignerProvider` / `DesignerProviderProps`: scope one host and any
  sibling or descendant consumers using the `children` prop.
- `useDesigner`: returns the shared live control, or null before mount
  or after unmount; throws outside a provider.
- `DesignerContext`: read-only access to the same instance through
  React context. Its value is undefined outside a provider; prefer the
  hook to detect a missing provider.

The initializer receives the underlying Designer control after construction,
before it is published to the context. A new defined `config` object updates
the mounted control via `setConfig`; setting config to undefined does not
reset it. `spreadOptions` are forwarded only at construction. Access the
workbook through `designer.getWorkbook()` and use the core API for cell
edits, rather than recreating the host.

The npm host reads the effective theme from the consumer's Ant Design
`ConfigProvider` and forwards changes to the same control. Do not manually
synchronize the theme in an effect. For a live switch back to the default
theme, keep the provider mounted and use `theme={{}}`; removing the provider
or its theme prop can remount its children.

The wrapper owns the control and destroys it on unmount. Do not destroy
it in consumer cleanup. In React StrictMode a development mount may be
followed by cleanup and another mount: do not keep the first control
indefinitely.

## Working TSX example

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

```tsx
import { Button } from 'antd';
import { Designer, DesignerProvider, useDesigner } from '@opensheets/spread-sheets-designer-react';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';
import '@opensheets/spread-sheets-designer/styles/<file-prefix>.sheets.designer.min.css';

function EditSheet() {
  const designer = useDesigner();
  return (
    <Button disabled={!designer} onClick={() =>
      designer?.getWorkbook().getActiveSheet().setValue(0, 0, 'Edited')
    }>Edit sheet</Button>
  );
}

export function DesignerScreen() {
  return (
    <DesignerProvider>
      <Designer
        styleInfo={{ height: 480 }}
        spreadOptions={{ sheetCount: 2 }}
        designerInitialized={designer => {
          designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
        }}
      />
      <EditSheet />
    </DesignerProvider>
  );
}
```

A standalone Designer only needs its initializer. Use a provider when
other components need access to the same control.

## Failure Mode: treating the React host as a control class

**Wrong:**
```tsx
const wrapper = new Designer({});
```

**Correct:**
```tsx
<Designer styleInfo={{ height: 480 }}
  designerInitialized={designer => {
    designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
  }} />
```

Do not construct the React component or attach a ref to the former wrapper
class. The initializer provides the actual Designer control.

## Failure Mode: reading the control outside its provider

**Wrong:**
```tsx
<>
  <Designer />
  <EditSheet />
</>
```

**Correct:**
```tsx
<DesignerProvider>
  <Designer styleInfo={{ height: 480 }} />
  <EditSheet />
</DesignerProvider>
```

Keep the null check in EditSheet. Use a separate provider for each host.

## Failure Mode: using changed spreadOptions to edit a live workbook

**Wrong:**
```tsx
// Changing this prop after mount does not change the live sheet count.
<Designer spreadOptions={{ sheetCount: nextSheetCount }} />
```

**Correct:**
```tsx
function AddSheet() {
  const designer = useDesigner();
  return (
    <Button disabled={!designer} onClick={() => {
      if (!designer) return;
      const workbook = designer.getWorkbook();
      workbook.setSheetCount(workbook.getSheetCount() + 1);
    }}>Add a sheet</Button>
  );
}
```

Render AddSheet inside the same DesignerProvider. Set initial workbook
options on Designer, and use the live workbook methods for later changes.

## Script-tag consumers

For a non-bundled application use React and ReactDOM 18.3.1 UMD globals,
then load the core and Designer scripts, any Designer resource script,
and this wrapper. Include the core and Designer stylesheets. Only Designer
is exposed on `GC.Spread.Sheets.Designer.React`; provider, context and hook
are npm exports, not script-tag globals.
