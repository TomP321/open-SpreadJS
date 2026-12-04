# @opensheets/spread-sheets-designer

The OpenSheets Designer component: a ribbon, property panels and a hosted workbook, created
through `GC.Spread.Sheets.Designer.Designer`.

Install the UI peer dependencies alongside the package:

```sh
npm install react react-dom antd dayjs
```

React and ReactDOM require >= 18.3.1, Ant Design ^6.7.2 and dayjs ^1.11.23.

The Designer's core peer is resolved under the application's existing core package
name. When migrating an existing application, keep one shared OpenSheets core by
aliasing the core peer to `@opensheets/spread-sheets`. For example, in dependencies:

```json
{
  "<existing core peer package name>": "npm:@opensheets/spread-sheets@^<version>",
  "@opensheets/spread-sheets-designer": "^<version>"
}
```

Replace the placeholders with the peer key from the Designer manifest and your
chosen version. Install the UI peers above in the same application.

```ts
import { Designer } from '@opensheets/spread-sheets-designer';
import '@opensheets/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';

// Load the core stylesheet from the installed core package as well.
// An existing <div id="designer-host"> with a sized layout is required.
const designer = new Designer('designer-host');
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Hello');
// When the application removes the host, call designer.destroy().
```

English labels are available by default. No bundler alias or bridge is needed
when the core peer is installed with the npm alias. The browser IIFE includes
its own UI dependencies; load it after the core script.

## Custom dialogs and message boxes

Templates are named, declarative control trees. Register a template before opening it;
use a unique name for your own dialogs. `getTemplate(name)` returns a copy for inspection
or editing rather than the registered object itself. The standalone functions route
through the most recently created active Designer, so use instance methods instead when
working with more than one Designer.

```ts
import { registerTemplate, showDialog, type IDialogTemplate } from '@opensheets/spread-sheets-designer';

const template: IDialogTemplate = {
  templateName: 'editName',
  title: 'Edit name',
  content: [{ type: 'TextEditor', bindingPath: 'name', placeholder: 'Name' }],
  buttons: [{ text: 'Apply', buttonType: 'Ok' }, { text: 'Cancel', buttonType: 'Cancel' }],
};
registerTemplate(template.templateName, template);

// After constructing the Designer:
showDialog(template.templateName, { name: 'Ada' }, (data) => {
  designer.getWorkbook().getActiveSheet().setValue(0, 0, String(data.name));
}, (error) => console.log(error), (data) => String(data.name).trim().length > 0);
```

The draft is cloned on opening. Returning false from the validation callback keeps
the dialog open; cancellation calls the error callback. `closeDialog(name, true)`
submits the active dialog and `closeDialog(name, false)` cancels it.
Built-in template keys are available on `TemplateNames`; not all named templates
are implemented. Check `getTemplate(name)` after initialization before using one.

```ts
import { showMessageBox, MessageBoxButtons, MessageBoxIcon, MessageBoxResult } from '@opensheets/spread-sheets-designer';

showMessageBox('Apply changes?', 'Confirm', MessageBoxIcon.info, (result) => {
  if (result === MessageBoxResult.yes) console.log('Confirmed');
}, () => console.log('Dismissed'), MessageBoxButtons.yesNoCancel);
```

Cancel and dismissal invoke the error callback; No is a regular response delivered
to the success callback.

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
| `dist/gc.spread.sheets.designer.all.min.js` | browser IIFE with UI peers included, installs onto an existing `window.GC` |
| `dist/gc.spread.sheets.designer.d.ts` / `.d.cts` | type declarations |
| `styles/gc.spread.sheets.designer.min.css`, `...light.min.css`, `...dark.min.css` | identical structural Designer styles |

The Designer UI uses Ant Design tokens, not the legacy CSS palette. For an
imperative Designer call `designer.setConfigProviderTheme({ token: { colorPrimary: '#217346' } })`.
The React wrapper automatically inherits its consumer's effective `ConfigProvider`
theme; this takes precedence over the imperative configuration, then Ant Design defaults.
`setTheme` and `getTheme` retain historical theme state and non-default host
overrides for extensions, but do not theme the built-in Ant Design UI.
Use the provider's algorithm for dark mode; workbook themes are independent.

For an application using the reference Designer package name, the same alias pattern applies: `{ "<existing Designer package name>": "npm:@opensheets/spread-sheets-designer@^<version>" }`. New code can use named OpenSheets imports.
Licence: MIT (see `LICENSE.md`). Icons and open-source notices: `ICONS.md`.
