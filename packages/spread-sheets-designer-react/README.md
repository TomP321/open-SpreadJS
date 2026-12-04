# @opensheets/spread-sheets-designer-react

React host for the OpenSheets Designer control, including its ribbon, panels and
workbook. The wrapper owns the control's lifetime and exposes the live instance
to the application.

## Installation

Install the core and Designer under the peer names that the wrapper and the
Designer import. This keeps a single shared instance of each package.

Replace each `<existing … package name>` placeholder with the full package name your app already imports (same suffix as its OpenSheets counterpart); use the installed alias names consistently in your own imports.

```sh
npm install "<existing spread-sheets package name>@npm:@opensheets/spread-sheets" "<existing spread-sheets-designer package name>@npm:@opensheets/spread-sheets-designer" @opensheets/spread-sheets-designer-react react react-dom antd dayjs
```

In file paths, replace `<file-prefix>` with the actual prefix of the matching file in the installed package’s `dist/` or `styles/` directory; filenames match the reference packages.

```tsx
import { Designer } from '@opensheets/spread-sheets-designer-react';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';
import '@opensheets/spread-sheets-designer/styles/<file-prefix>.sheets.designer.min.css';

export function DesignerScreen() {
  return <Designer styleInfo={{ height: 480 }} />;
}
```

Peer dependencies: `react` and `react-dom` (>= 18.3.1; development and tests use React 19.3.1),
Ant Design (^6.7.2), dayjs (^1.11.23), and the Designer package.
For existing imports under the reference `spread-sheets-designer-react` package, install the
wrapper under that name instead:
`npm install "<existing spread-sheets-designer-react package name>@npm:@opensheets/spread-sheets-designer-react"`.
Keep the same core and Designer aliases.

## Main exports

| Export | Use |
| --- | --- |
| `Designer`, `DesignerProp` | Mount the control and configure its host, initial workbook options and initialization callback. |
| `DesignerProvider`, `DesignerProviderProps` | Share one hosted control with descendant consumers. |
| `DesignerContext`, `useDesigner` | Read the live control; the hook checks that a provider exists. |

`config` changes to a new defined object update the mounted control;
`spreadOptions` is passed at construction only. Use `styleInfo` to size the
host (default width and height are 100%). On unmount the wrapper destroys the
control; callers should not destroy it themselves. The initializer receives
the underlying control, not the React component.

## Consumer theme

The npm wrapper follows the effective theme of the nearest Ant Design
`ConfigProvider`, including inherited tokens, component overrides and theme
algorithms. No additional Designer prop or initialization callback is needed.

```tsx
import { ConfigProvider, theme } from 'antd';
import { Designer } from '@opensheets/spread-sheets-designer-react';

export function ThemedDesigner({ dark }: { dark: boolean }) {
  return (
    <ConfigProvider theme={dark ? { algorithm: theme.darkAlgorithm } : {}}>
      <Designer styleInfo={{ height: 480 }} />
    </ConfigProvider>
  );
}
```

Before: the host did not forward the surrounding provider's theme, so consumers
had to call `designer.setConfigProviderTheme(theme)` themselves.
After: the same `<Designer />` forwards the effective configuration on mount and
when it changes, without recreating the control or workbook. An undefined
effective context theme restores the Designer's defaults. To switch back to the
default theme without Ant Design remounting its own children, keep the provider
and pass `theme={{}}` rather than removing its theme prop. The script-tag entry
uses the standalone Designer's own Ant Design runtime and does not read an npm
provider context.

## Programmatic access (functional component)

The JSX and existing props (including `designerInitialized`) are unchanged.
Instead of constructing `new Designer(props)` or keeping a ref to the React wrapper
class, use the initializer or the new provider and hook:

Before (wrapper class ref, no longer supported):

```tsx
const wrapperRef = React.createRef<Designer>();
<Designer ref={wrapperRef} />;
```

After (access the actual Designer control):

```tsx
<Designer designerInitialized={designer => {
  designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ready');
}} />;
```

Use named imports for all exports, not a default import. The current installation
also supplies Ant Design and dayjs as peers.

With a provider, a sibling can also access the control:

```tsx
import { Designer, DesignerProvider, useDesigner } from '@opensheets/spread-sheets-designer-react';

function DesignerConsumer() {
  const designer = useDesigner();
  return <span>{designer ? 'Designer ready' : 'Initializing…'}</span>;
}

export function DesignerScreen() {
  return (
    <DesignerProvider>
      <Designer />
      <DesignerConsumer />
    </DesignerProvider>
  );
}
```

One host per provider. The hook (and exported `DesignerContext`) exposes the live
Designer or null before initialization/after unmount. Outside a provider the raw
context is undefined and the hook throws; a standalone `<Designer />` still works.

## Script tags (no bundler)

Use React and ReactDOM 18.3.1 for the UMD paths below; React 19 no longer ships these UMD files.
Install `@opensheets/spread-sheets-designer-resources-en` as well if using the
English resource script shown below.

Like the official wrapper's `dist/<file-prefix>.sheets.designer.react.min.js`, this package ships
script-tag builds with the same file names (`.js` and `.min.js`). Load React/ReactDOM, the
reference core and the Designer bundle as globals first; this bundle installs the component on
`GC.Spread.Sheets.Designer.React`:

```html
<link rel="stylesheet" href="/node_modules/@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css" />
<link rel="stylesheet" href="/node_modules/@opensheets/spread-sheets-designer/styles/<file-prefix>.sheets.designer.min.css" />
<div id="host" style="width: 900px; height: 480px"></div>
<script src="/node_modules/react/umd/react.production.min.js"></script>
<script src="/node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets/dist/<file-prefix>.sheets.all.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-designer/dist/<file-prefix>.sheets.designer.all.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-designer-resources-en/dist/<file-prefix>.sheets.designer.resource.en.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-designer-react/dist/<file-prefix>.sheets.designer.react.min.js"></script>
<script>
  var Designer = GC.Spread.Sheets.Designer.React.Designer;
  ReactDOM.createRoot(document.getElementById('host')).render(React.createElement(Designer, null));
</script>
```

The v19 public docs show only bundler usage for this wrapper and name no script-tag global;
we expose the historical `GC.Spread.Sheets.Designer.React` namespace (docs/STATUS.md, GAP-52-3).

Licence: MIT (see `LICENSE.md`).
