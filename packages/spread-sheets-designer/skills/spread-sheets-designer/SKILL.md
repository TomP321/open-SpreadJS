---
name: spread-sheets-designer
description: Use when integrating the spreadsheet Designer, configuring ribbon commands and dialogs, handling workbook files, or sharing an existing Designer with React components.
---

# Designer — integrazione nell'applicazione

## Setup

Installa `@sheetsmith/spread-sheets-designer` con React e ReactDOM (stessa
versione, >=18.3.1), Ant Design (^6.7.2) e dayjs (^1.11.23). Usa una sola
istanza del core: nel manifest dell'app associa il nome peer del core
dichiarato nel manifest del Designer a `npm:@sheetsmith/spread-sheets@^<version>`.
Non installare il core una seconda volta sotto un altro nome. Importa lo
stylesheet del core dal nome alias e quello del Designer dall'entry
`@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css`.

Usa gli export nominati. La classe imperativa `Designer` crea l'editor
in un elemento DOM con altezza e larghezza non nulle.

```ts
import { Designer } from '@sheetsmith/spread-sheets-designer';

const designer = new Designer('designer-host');
await designer.waitForDefaultTemplateLoaded();
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Pronto');
```

Predisponi un elemento con id `designer-host` prima della costruzione.
Conserva l'istanza per i prossimi esempi. Chiama `designer.destroy()` prima
di rimuovere il contenitore. Se hai passato un workbook già creato come
terzo argomento, il Designer non lo distrugge: gestiscine tu il ciclo di vita.
Per gli script tag carica prima il core, poi il bundle del Designer: i
peer UI sono già inclusi in quel bundle, non in ESM/CommonJS.

## Failure Mode: usare il tema storico per cambiare i controlli

Il tema dei controlli è quello di Ant Design. `setTheme` conserva lo stato
storico e le variabili CSS per le estensioni, non governa la UI integrata.

**Wrong:**

```ts
designer.setTheme({ colorForeground: '#123456' });
```

**Correct:**

```ts
import { theme } from 'antd';

designer.setConfigProviderTheme({
  algorithm: theme.darkAlgorithm,
  token: { colorText: '#eeeeee' },
});
```

Per tornare al tema di default chiama `designer.setConfigProviderTheme()`.
Se usi il wrapper React dedicato, il tema effettivo del `ConfigProvider`
del consumer prevale su quello imperativo, che prevale sui default Ant
Design. Non sincronizzare il tema in un effect. Il tema delle celle è
indipendente dai token della UI.

## Failure Mode: mutare la configurazione condivisa

**Wrong:**

```ts
import { DefaultConfig } from '@sheetsmith/spread-sheets-designer';

DefaultConfig.ribbon = [];
```

**Correct:**

```ts
import {
  CommandNames,
  type IDesignerConfig,
} from '@sheetsmith/spread-sheets-designer';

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
    panels: [
      {
        id: 'custom',
        text: 'Azioni',
        buttonGroups: [
          {
            label: 'Foglio',
            commandGroup: { commands: ['writeCell', CommandNames.FontWeight] },
          },
        ],
      },
    ],
  },
};
designer.setConfig(config);
designer.activeRibbonTab('custom');
designer.executeCommand('writeCell', undefined, 'Pronto');
```

`setConfig` riparte da `DefaultConfig`: fonde le mappe e sostituisce gli
array, non aggiunge schede alla configurazione corrente. Includi gli
override da conservare. `ToolBarModeConfig` è la configurazione compatta.
`getConfig()` non restituisce una copia. `getCommandState(name)` calcola
lo stato corrente; `executeCommand` ritorna true se il comando è stato
gestito (non necessariamente se ha già modificato il workbook).
Usa gli id pubblici di comandi e template, non classi CSS o tag della UI.
Non tutti i nomi nei cataloghi hanno un'implementazione.

## Failure Mode: aprire un dialogo sull'editor sbagliato

Il registro dei template è condiviso. Le funzioni standalone si rivolgono
all'ultimo Designer attivo, anche se nell'app ne hai creati più di uno.
Registra prima il dialogo con un nome univoco.

```ts
import {
  registerTemplate,
  type IDialogTemplate,
} from '@sheetsmith/spread-sheets-designer';

const editName: IDialogTemplate = {
  templateName: 'editName',
  title: 'Modifica nome',
  content: [{ type: 'TextEditor', bindingPath: 'name' }],
  buttons: [{ text: 'Applica', buttonType: 'Ok' }],
};
registerTemplate(editName.templateName, editName);
```

**Wrong:**

```ts
import { showDialog } from '@sheetsmith/spread-sheets-designer';

showDialog('editName', { name: 'Ada' }, (data) => {
  designer.getWorkbook().getActiveSheet().setValue(0, 0, String(data.name));
});
```

**Correct:**

```ts
designer.showDialog(
  'editName',
  { name: 'Ada' },
  (data) => {
    designer.getWorkbook().getActiveSheet().setValue(0, 0, String(data.name));
  },
  (error) => console.log(error),
  (data) => String(data.name).trim().length > 0,
);
```

I dati iniziali vengono copiati; usa quelli ricevuti alla conferma.
La validazione con risultato false mantiene aperto il dialogo.
`getTemplate(name)` restituisce una copia o null; consulta
`TemplateNames` e verifica la presenza dopo l'inizializzazione.
Con le message box, No è un risultato normale in callback di successo,
Cancel e chiusura passano alla callback di errore.

## Failure Mode: confondere il selettore con il caricamento del file

**Wrong:**

```ts
await designer.openFile(); // non attende la scelta dell'utente
designer.saveFile();
```

**Correct:**

```ts
import { Events } from '@sheetsmith/spread-sheets-designer';

function observeFiles() {
  const onLoaded = (event: {
    designer: Designer;
    fileName: string;
    error?: unknown;
  }) => {
    if (event.designer !== designer) return;
    if (event.error) console.error(event.error);
    else console.log(event.fileName);
  };
  designer.bind(Events.FileLoaded, onLoaded);
  return () => designer.unbind(Events.FileLoaded, onLoaded);
}

async function loadJson(file: File) {
  // file è un .ssjson o .json già selezionato dall'utente.
  await designer.openFile(file);
}

function downloadJson() {
  designer.saveFile(); // workbook.ssjson
  // Alternativa: designer.saveAs() usa workbook-copy.ssjson.
}
```

Il bus degli eventi è condiviso: filtra per istanza e rimuovi la
sottoscrizione (la funzione restituita da `observeFiles`) nel cleanup.
`FileLoaded` segnala anche errori, salvataggi e creazione di un workbook:
non interpretarlo come successo incondizionato di un'apertura. Chiama
`downloadJson` su un'azione esplicita dell'utente, non automaticamente
dopo `openFile`. Per Excel/CSV il metodo `openFile` apre il percorso di
importazione interattiva; per SJS, import/export Excel e CSV dal menu File
installa e importa `@sheetsmith/spread-sheets-io` per side effect sullo
stesso core. Consulta il README dell'add-on per i formati supportati; per
il salvataggio JSON non serve l'add-on. `newWorkbook()` resetta direttamente i dati senza
conferma: usa il menu File se ti serve un passaggio interattivo.

## Failure Mode: usare gli hook senza un provider

**Wrong:**

```tsx
import { useDesignerControls } from '@sheetsmith/spread-sheets-designer';

function Screen() {
  const controls = useDesignerControls(); // errore senza provider antenato
  return <button onClick={() => controls.refresh()}>Aggiorna</button>;
}
```

**Correct:**

```tsx
import { Button } from 'antd';
import {
  DesignerProvider,
  useDesignerControls,
  useDesignerVersion,
} from '@sheetsmith/spread-sheets-designer';

function Actions() {
  const controls = useDesignerControls();
  const revision = useDesignerVersion();
  return (
    <Button
      onClick={() =>
        controls.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao')
      }
    >
      Scrivi (rev. {revision})
    </Button>
  );
}

function Screen() {
  return (
    <DesignerProvider designer={designer}>
      <Actions />
    </DesignerProvider>
  );
}
```

Questo provider condivide un Designer imperativo già creato e non ne
gestisce il montaggio o la distruzione. Gli hook lanciano fuori dal
provider; provider annidati selezionano l'istanza più vicina. Usa
`useDesignerControls` per i comandi senza sottoscrizione; aggiungi
`useDesignerVersion` solo se serve la revisione UI, non per osservare
ogni modifica alle celle. Per montare l'editor direttamente in React usa
invece `@sheetsmith/spread-sheets-designer-react` e il suo provider/hook.

## Localizzazione

Carica il pacchetto di lingua prima della costruzione dell'editor.
`setResources` fonde ricorsivamente il catalogo condiviso, sostituendo gli
array e conservando le chiavi omesse; non aggiorna automaticamente gli
editor esistenti. Non mutare `englishResources` o il catalogo restituito
da `getResources()`. Vedi il README per il catalogo completo delle API
e i README dei pacchetti di risorse EN/IT per la registrazione.
