# @opensheets/spread-sheets-designer-react

React wrapper for the OpenSheets Designer component: `<Designer config={...} />`.

```tsx
import { Designer } from '@opensheets/spread-sheets-designer-react';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import '@opensheets/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';

export default () => <Designer styleInfo={{ width: '100%', height: '100%' }} />;
```

Peer dependencies: `react` and `react-dom` (>= 18.3.1; development and tests use React 19.3.1),
Ant Design (^6.7.2), dayjs (^1.11.23), and the Designer package.
Drop-in alias: `{ "@mescius/spread-sheets-designer-react": "npm:@opensheets/spread-sheets-designer-react@^0.1.0" }`.

## Programmatic access (functional component)

The JSX and existing props (including `designerInitialized`) are unchanged.
Instead of constructing `new Designer(props)` or keeping a ref to the React wrapper
class, use the initializer or the new provider and hook:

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
Designer or null before initialization/after unmount. The hook throws outside a
provider; a standalone `<Designer />` still works.

## Script tags (no bundler)

Use React and ReactDOM 18.3.1 for the UMD paths below; React 19 no longer ships these UMD files.

Like the official wrapper's `dist/gc.spread.sheets.designer.react.min.js`, this package ships
script-tag builds with the same file names (`.js` and `.min.js`). Load React/ReactDOM, the
SpreadJS core and the Designer bundle as globals first; this bundle installs the component on
`GC.Spread.Sheets.Designer.React`:

```html
<script src="/node_modules/react/umd/react.production.min.js"></script>
<script src="/node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-designer/dist/gc.spread.sheets.designer.all.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-designer-resources-en/dist/gc.spread.sheets.designer.resource.en.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-designer-react/dist/gc.spread.sheets.designer.react.min.js"></script>
<script>
  var Designer = GC.Spread.Sheets.Designer.React.Designer;
  ReactDOM.createRoot(document.getElementById('host')).render(React.createElement(Designer, null));
</script>
```

The v19 public docs show only bundler usage for this wrapper and name no script-tag global;
we expose the historical `GC.Spread.Sheets.Designer.React` namespace (docs/STATUS.md, GAP-52-3).

Licence: MIT (see `LICENSE.md`).
