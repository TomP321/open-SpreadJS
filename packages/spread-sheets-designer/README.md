# @opensheets/spread-sheets-designer

The OpenSheets Designer component: a ribbon, property panels and a hosted workbook, created
through `GC.Spread.Sheets.Designer.Designer`.

Install the UI peer dependencies alongside the package:

```sh
npm install react react-dom antd dayjs
```

React and ReactDOM require >= 18.3.1, Ant Design ^6.7.2 and dayjs ^1.11.23.

```ts
import { GC } from '@mescius/spread-sheets';
import '@mescius/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import '@mescius/spread-sheets-designer';
import '@mescius/spread-sheets-designer-resources-en';
import '@mescius/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';

const designer = new GC.Spread.Sheets.Designer.Designer('designer-host');
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Hello');
```

The package references the core through the name an application installs (its `peerDependency` is
`@mescius/spread-sheets`), so an aliased install resolves ONE core copy shared with the Designer -
no bundler alias or bridge is needed.

## React access to an existing Designer

Use the named exports to share a Designer instance with React components:

```tsx
import { Button } from 'antd';
import { DesignerProvider, useDesignerControls } from '@opensheets/spread-sheets-designer';

function DesignerActions() {
  const controls = useDesignerControls();
  return (
    <Button onClick={() => controls.getWorkbook().getActiveSheet().setValue(0, 0, 'Hello')}>
      Write to sheet
    </Button>
  );
}

// designer is the already initialized instance.
<DesignerProvider designer={designer}><DesignerActions /></DesignerProvider>;
```

The provider does not mount, replace or destroy the instance; the original owner still
manages its lifecycle. Nested providers select the closest instance. The hook throws
outside the provider and returns stable controls without subscribing to UI changes.
Call `useDesignerVersion()` separately when rendering state that must refresh on
Designer UI invalidation. `DesignerContext` is also exported for advanced composition;
prefer the narrower `useDesignerControls()` hook over accessing internal UI state.

| Path | Format |
| --- | --- |
| `dist/gc.spread.sheets.designer.esm.js` | ESM |
| `dist/gc.spread.sheets.designer.cjs` | CommonJS |
| `dist/gc.spread.sheets.designer.all.min.js` | browser IIFE, installs onto an existing `window.GC` |
| `dist/gc.spread.sheets.designer.d.ts` / `.d.cts` | type declarations |
| `styles/gc.spread.sheets.designer.min.css`, `...light.min.css`, `...dark.min.css` | identical structural Designer styles |

The Designer UI uses Ant Design tokens, not the legacy CSS palette. For an
imperative Designer call `designer.setConfigProviderTheme({ token: { colorPrimary: '#217346' } })`.
The React wrapper automatically inherits its consumer's effective `ConfigProvider`
theme; this takes precedence over the imperative configuration, then Ant Design defaults.
`setTheme` and `getTheme` retain historical theme state and non-default host
overrides for extensions, but do not theme the built-in Ant Design UI.
Use the provider's algorithm for dark mode; workbook themes are independent.

Drop-in alias: `{ "@mescius/spread-sheets-designer": "npm:@opensheets/spread-sheets-designer@^0.1.0" }`.
Licence: MIT (see `LICENSE.md`). Icons and open-source notices: `ICONS.md`.
