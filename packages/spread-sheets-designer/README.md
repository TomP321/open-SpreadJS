# spread-sheets-designer

Una libreria per integrare un editor di fogli di calcolo nella tua applicazione,
con ribbon configurabile, pannelli delle proprietà e workbook integrato.
Puoi creare l’editor tramite `GC.Spread.Sheets.Designer.Designer`.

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

## Instance lifecycle and events

Use named imports: the former default namespace import is no longer supported.

```ts
// Before:
// import GC from '@opensheets/spread-sheets-designer';
// After:
import { GC, Designer, Events, findControl } from '@opensheets/spread-sheets-designer';

const designer = new Designer('designer-host');
const onReady = () => console.log('Templates registered');
designer.bind(Events.DesignerResetDone, onReady);
await designer.waitForDefaultTemplateLoaded();
designer.unbind(Events.DesignerResetDone, onReady);

const workbook = designer.getWorkbook();
workbook.getActiveSheet().setValue(0, 0, 'Ready');
console.log(findControl('designer-host') === designer);
console.log(workbook instanceof GC.Spread.Sheets.Workbook);
// On final unmount:
designer.destroy();
```

The `GC`, `Spread`, `Data` and `Pivot` exports share the installed core, not a
second copy. The Designer namespace is registered on import; `installDesigner(GC)`
can explicitly register it on a core object. `getActiveDesigner()` and `findControl`
only look up the last registered instance; destroying it clears the active slot
rather than restoring an older instance. Keep the actual instance when mounting
multiple editors.

Pass an existing workbook as the third constructor argument to host it without
creating another; the Designer does not destroy a workbook supplied at construction.
With no supplied workbook the Designer owns the workbook and destroys it on teardown.
Always destroy the Designer before removing its host. Do not call methods on a disposed instance.

`Events.FileLoading` and `Events.FileLoaded` can report file operations, including
an error in the completion payload. Events use a shared bus, not a per-instance
notification channel: inspect the payload's `designer` when there are multiple editors.
Remove callbacks with `unbind(eventName, callback)` or `unbindAll()` during cleanup.

For JSON files, `await designer.openFile(file)` loads an existing file; calling
`openFile()` launches the picker without waiting for a selection.
`saveFile()` and `saveAs()` download workbook JSON; `newWorkbook()` resets the
current workbook directly, without the File menu's confirmation step.

## Personalizzare ribbon e comandi

Puoi partire da `DefaultConfig` (ribbon completo) o da `ToolBarModeConfig` (barra
compatta). Ogni scheda ha un id, i gruppi contengono riferimenti ai comandi per nome
e la mappa `commandMap` associa questi nomi alle implementazioni. Usa `CommandNames`
per riferirti ai comandi già presenti: il catalogo dei nomi non è una garanzia di
implementazione di tutti i comandi.

Per esempio, puoi sostituire il ribbon con una scheda dedicata alla tua applicazione,
senza perdere le definizioni dei comandi standard:

```ts
import { Designer, CommandNames, DefaultConfig, type IDesignerConfig } from '@opensheets/spread-sheets-designer';

const config: IDesignerConfig = {
  commandMap: {
    writeCell: {
      commandName: 'writeCell',
      type: 'button',
      text: 'Scrivi',
      execute: (context, _propertyName, value) => {
        context.getWorkbook().getActiveSheet().setValue(0, 0, value);
      },
      getState: () => ({ enabled: true }),
    },
  },
  ribbon: {
    panels: [{
      id: 'custom',
      text: 'Azioni',
      buttonGroups: [{
        label: 'Foglio',
        commandGroup: { commands: ['writeCell', CommandNames.FontWeight] },
      }],
    }],
    ribbonHeight: 90,
  },
};

const designer = new Designer('designer-host', config);
designer.activeRibbonTab('custom');
designer.executeCommand('writeCell', undefined, 'Pronto');
```

### Comportamento da conoscere

Il costruttore e `setConfig(config)` fondono le mappe con i default e sostituiscono
gli array per intero. `setConfig` riparte dai default, non dalla configurazione
precedente; se vuoi mantenere gli override correnti, includili nella nuova
configurazione. `getConfig()` restituisce l'oggetto corrente, non una copia.

#### SBAGLIATO ❌

```ts
DefaultConfig.ribbon = []; // cambia i default anche per le altre istanze
```

#### CORRETTO ✅

```ts
designer.setConfig({ ribbon: [] }); // personalizza questa istanza
```

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `DefaultConfig`, `ToolBarModeConfig` | Configurazioni standard e compatta | Non mutare gli oggetti condivisi |
| `CommandNames` | Identificativi dei comandi | Non tutti i nomi sono implementati |
| `IDesignerConfig`, `IRibbonPanelConfig`, `IRibbonPanel`, `IButtonGroup`, `ICommandGroup`, `ISidePanel` | Struttura di schede, gruppi e pannelli | La nuova configurazione sostituisce gli array |
| `ICommand`, `CommandMap`, `CommandType`, `CommandState`, `IDesignerCommandContext`, `IActivationKey` | Definizione e stato dei comandi, contesto delle callback e descrizione dei tasti | Il contesto accede al workbook corrente |
| `IListItemData`, `IListSubItemData`, `IListGroupItemData`, `IColorGroup` | Descrizione delle voci di menu e delle palette | Le voci possono contenere valori non testuali |
| `IconType`, `RuleType`, `IRegistry` | Tipi descrittivi per icone colore, formati e mappe di valori | Non sono funzioni runtime |
| `FileType` | Codici numerici dei formati di file | Non indica la disponibilità di tutti gli import/export |

`designer.getCommand(name)` ritorna il comando oppure `undefined`; senza nome
restituisce la mappa. `getCommandState(name)` calcola lo stato per il workbook
corrente. `executeCommand(name, propertyName?, value?)` restituisce un booleano
che indica se il comando è stato gestito (anche se apre solamente un dialogo);
non garantisce che una modifica sia già stata applicata al foglio.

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
