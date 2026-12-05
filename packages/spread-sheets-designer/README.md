# spread-sheets-designer

Una libreria per integrare un **editor di fogli di calcolo** nella tua applicazione.
Puoi creare l'editor tramite `Designer` (disponibile anche nel namespace
`GC.Spread.Sheets.Designer.Designer`) oppure usare il wrapper React dedicato.

## Caratteristiche principali

- Ribbon configurabile: schede, gruppi e comandi personalizzati.
- Dialoghi dichiarativi con binding dei dati e callback di validazione.
- Gestione del workbook e accesso programmatico a fogli, comandi ed eventi.
- Interfaccia basata su Ant Design, personalizzabile tramite il tema del tuo progetto.
- Risorse localizzabili e supporto a componenti React tramite context e hook.

## Installazione

```bash
npm install @sheetsmith/spread-sheets-designer react react-dom antd dayjs
```

Il Designer risolve il core attraverso il nome del pacchetto peer del componente
di riferimento. Per mantenere una sola istanza del core, configura l'alias npm
nel `package.json` del tuo progetto prima di installare:

```json
{
  "<nome del pacchetto peer del core>": "npm:@sheetsmith/spread-sheets@^<version>",
  "@sheetsmith/spread-sheets-designer": "^<version>"
}
```

Sostituisci i segnaposto con la chiave peer riportata nel manifest del Designer
e con la versione che vuoi utilizzare. Non occorrono alias del bundler o bridge
aggiuntivi. Se anche il Designer viene importato con il nome del pacchetto del
componente di riferimento, puoi usare lo stesso meccanismo:
`"<nome del pacchetto Designer già importato>": "npm:@sheetsmith/spread-sheets-designer@^<version>"`.

## Peer dependencies

`react` e `react-dom` (>=18.3.1), `antd` (^6.7.2), `dayjs` (^1.11.23) e il core
condiviso: il tuo progetto porta le proprie istanze. Le dipendenze UI non vengono
incluse nei bundle ESM e CommonJS. Il bundle per script tag è invece
autosufficiente per la UI: caricalo dopo lo script del core.

## Quick start

Prepara nella pagina un contenitore con dimensioni esplicite:

```html
<div id="designer-host" style="height: 480px; width: 100%"></div>
```

```ts
import { Designer } from '@sheetsmith/spread-sheets-designer';
import '@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';
// Importa anche styles/gc.spread.sheets.css dal pacchetto core installato tramite alias npm.

const designer = new Designer('designer-host');
await designer.waitForDefaultTemplateLoaded();
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao');

// Quando smonti l'editor, prima di rimuovere il contenitore:
designer.destroy();
```

## Comportamento da conoscere

- Il Designer crea e possiede il workbook se non gliene passi uno. Se gli
  fornisci un workbook esistente come terzo argomento del costruttore, non lo
  distrugge durante il teardown: la responsabilità resta tua.
- `findControl` e `getActiveDesigner()` cercano solo l'ultima istanza registrata.
  Distruggendola svuoti il riferimento attivo, senza ripristinare istanze più
  vecchie. Se hai più editor, conserva le loro istanze.
- Gli eventi passano da un bus condiviso: controlla il `designer` nel payload se
  hai più editor. Usa `unbind(eventName, callback)` o `unbindAll()` per rimuovere
  le sottoscrizioni durante il cleanup.
- `await designer.openFile(file)` carica un file JSON del workbook; senza
  argomento apre il selettore di file, senza aspettare una scelta. Gli eventi
  `Events.FileLoading` e `Events.FileLoaded` segnalano l'operazione, anche in caso
  di errore (nel payload conclusivo).
- `saveFile()` e `saveAs()` scaricano il workbook in JSON. `newWorkbook()`
  reimposta direttamente il workbook corrente; usa il menu File se vuoi il
  passaggio interattivo di conferma.
- Gli identificativi di configurazione, dei comandi e dei template restano il
  contratto di personalizzazione della UI. I cataloghi di nomi non garantiscono
  che tutti i comandi o template siano implementati.

### Ciclo di vita ed eventi

Gli export `GC`, `Spread`, `Data` e `Pivot` condividono il core installato.
L'import registra automaticamente il namespace Designer; con
`installDesigner(GC)` puoi registrarlo esplicitamente sul core.

```ts
import {
  GC,
  Designer,
  Events,
  findControl,
} from '@sheetsmith/spread-sheets-designer';

const designer = new Designer('designer-host');
const onReady = () => console.log('Template registrati');
designer.bind(Events.DesignerResetDone, onReady);
await designer.waitForDefaultTemplateLoaded();
designer.unbind(Events.DesignerResetDone, onReady);

const workbook = designer.getWorkbook();
workbook.getActiveSheet().setValue(0, 0, 'Pronto');
console.log(findControl('designer-host') === designer);
console.log(workbook instanceof GC.Spread.Sheets.Workbook);
// Allo smontaggio definitivo:
designer.destroy();
```

### Personalizzare ribbon e comandi

Puoi partire da `DefaultConfig` (ribbon completo) o da `ToolBarModeConfig` (barra
compatta). Ogni scheda ha un id, i gruppi contengono riferimenti ai comandi per nome
e la mappa `commandMap` associa questi nomi alle implementazioni. Usa `CommandNames`
per riferirti ai comandi già presenti.

Per esempio, puoi sostituire il ribbon con una scheda dedicata alla tua applicazione,
senza perdere le definizioni dei comandi standard:

```ts
import {
  Designer,
  CommandNames,
  DefaultConfig,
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
    ribbonHeight: 90,
  },
};

const designer = new Designer('designer-host', config);
designer.activeRibbonTab('custom');
designer.executeCommand('writeCell', undefined, 'Pronto');
```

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

`designer.getCommand(name)` ritorna il comando oppure `undefined`; senza nome
restituisce la mappa. `getCommandState(name)` calcola lo stato per il workbook
corrente. `executeCommand(name, propertyName?, value?)` restituisce un booleano
che indica se il comando è stato gestito (anche se apre solamente un dialogo);
non garantisce che una modifica sia già stata applicata al foglio.

### Dialoghi personalizzati e message box

I template sono alberi dichiarativi di controlli. Registrali prima di aprirli,
usando un nome univoco per i tuoi dialoghi. `getTemplate(name)` restituisce una
copia per consultazione o modifica, non l'oggetto registrato. Le funzioni standalone
agiscono sull'ultimo Designer attivo: con più editor usa i metodi dell'istanza.

```ts
import {
  registerTemplate,
  showDialog,
  type IDialogTemplate,
} from '@sheetsmith/spread-sheets-designer';

const template: IDialogTemplate = {
  templateName: 'editName',
  title: 'Modifica nome',
  content: [{ type: 'TextEditor', bindingPath: 'name', placeholder: 'Nome' }],
  buttons: [
    { text: 'Applica', buttonType: 'Ok' },
    { text: 'Annulla', buttonType: 'Cancel' },
  ],
};
registerTemplate(template.templateName, template);

// Dopo aver creato il Designer:
showDialog(
  template.templateName,
  { name: 'Ada' },
  (data) => {
    designer.getWorkbook().getActiveSheet().setValue(0, 0, String(data.name));
  },
  (error) => console.log(error),
  (data) => String(data.name).trim().length > 0,
);
```

I dati iniziali vengono copiati all'apertura. Restituisci `false` dalla callback
di validazione per mantenere aperto il dialogo; l'annullamento richiama la callback
di errore. `closeDialog(name, true)` conferma il dialogo attivo,
`closeDialog(name, false)` lo annulla. Trovi i nomi dei template integrati in
`TemplateNames`: controlla `getTemplate(name)` dopo l'inizializzazione prima di usarli.

```ts
import {
  showMessageBox,
  MessageBoxButtons,
  MessageBoxIcon,
  MessageBoxResult,
} from '@sheetsmith/spread-sheets-designer';

showMessageBox(
  'Applicare le modifiche?',
  'Conferma',
  MessageBoxIcon.info,
  (result) => {
    if (result === MessageBoxResult.yes) console.log('Confermato');
  },
  () => console.log('Annullato'),
  MessageBoxButtons.yesNoCancel,
);
```

Annulla e chiusura richiamano la callback di errore; No è una risposta normale
consegnata alla callback di successo.

### Tema e localizzazione

Il Designer usa i token di Ant Design. Se lo crei in modo imperativo, puoi
passargli il tema del tuo progetto:

```ts
import { theme } from 'antd';
import type { DesignerConfigProviderTheme } from '@sheetsmith/spread-sheets-designer';

const editorTheme: DesignerConfigProviderTheme = {
  algorithm: theme.darkAlgorithm,
  token: { colorPrimary: '#217346' },
};
designer.setConfigProviderTheme(editorTheme);
```

Il wrapper React (`@sheetsmith/spread-sheets-designer-react`) eredita
automaticamente il tema effettivo del `ConfigProvider` del tuo progetto:
questo prevale sul tema impostato con `setConfigProviderTheme`, che a sua volta
prevale sui default Ant Design. Per ripristinare il tema imperativo o i default,
il wrapper può rimuovere l'override del consumer; nel Designer imperativo
chiama `designer.setConfigProviderTheme()` senza argomenti.

Le etichette inglesi sono disponibili di default. Per utilizzare un'altra lingua
carica il pacchetto di risorse prima di creare l'editor (vedi i README dei
pacchetti `spread-sheets-designer-resources-en` e `spread-sheets-designer-resources-it`).
`setResources` fonde ricorsivamente le nuove risorse nel catalogo condiviso, gli
array vengono sostituiti e le chiavi omesse conservate. `getResources()`
restituisce il catalogo corrente, non una copia.

```ts
import {
  englishResources,
  getResources,
  setResources,
} from '@sheetsmith/spread-sheets-designer';

console.log(englishResources.ribbon.home.bold); // Bold
setResources({ custom: { greeting: 'Ciao' } });
console.log(getResources().custom);
```

Non mutare `englishResources`: è il catalogo di base. `setResources` non
aggiorna automaticamente gli editor già creati. Durante la costruzione,
`GC.Spread.Sheets.DesignerResources`, se presente, prevale sulle chiavi in comune
con il catalogo condiviso; i pacchetti di lingua gestiscono anche questa registrazione.

### Accesso da React a un Designer esistente

Puoi condividere un'istanza già inizializzata con i componenti della tua app:

```tsx
import { Button } from 'antd';
import {
  DesignerProvider,
  useDesignerControls,
  useDesignerVersion,
} from '@sheetsmith/spread-sheets-designer';

function DesignerActions() {
  const controls = useDesignerControls();
  const revision = useDesignerVersion();
  return (
    <Button
      onClick={() =>
        controls.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao')
      }
    >
      Scrivi nel foglio (rev. {revision})
    </Button>
  );
}

// designer è l'istanza già inizializzata.
<DesignerProvider designer={designer}>
  <DesignerActions />
</DesignerProvider>;
```

Il provider non monta, sostituisce o distrugge il Designer: il ciclo di vita è
responsabilità di chi lo ha creato. I provider annidati selezionano l'istanza più
vicina. Gli hook lanciano un errore fuori dal provider; `useDesignerControls()`
restituisce controlli stabili senza sottoscriversi agli aggiornamenti della UI.
Usa `useDesignerVersion()` quando il render deve reagire a questi aggiornamenti,
non per osservare ogni modifica alle celle. Per composizioni avanzate è esposto
anche `DesignerContext`, ma preferisci l'hook dei controlli pubblici.

#### SBAGLIATO ❌

```tsx
function Actions() {
  const controls = useDesignerControls(); // manca un provider antenato
  return <Button onClick={() => controls.refresh()}>Aggiorna</Button>;
}
```

#### CORRETTO ✅

```tsx
<DesignerProvider designer={designer}>
  <Actions />
</DesignerProvider>
```

## API principali

| Export                                                                                                                                              | Che cosa fa                                                                      | Note                                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `Designer`                                                                                                                                          | Crea l'editor e ospita il workbook                                               | Chiama `destroy()` prima di rimuovere il contenitore           |
| `GC`, `Spread`, `Data`, `Pivot`                                                                                                                     | Namespace del core condiviso                                                     | Nessuna seconda istanza del core                               |
| `installDesigner`, `findControl`, `getActiveDesigner`                                                                                               | Registrazione e lookup del Designer                                              | Le funzioni di lookup non sono un registro di tutte le istanze |
| `Events`                                                                                                                                            | Identificativi degli eventi                                                      | Bus condiviso                                                  |
| `DefaultConfig`, `ToolBarModeConfig`                                                                                                                | Configurazioni standard e compatta                                               | Non mutare gli oggetti condivisi                               |
| `CommandNames`                                                                                                                                      | Identificativi dei comandi                                                       | Non tutti i nomi sono implementati                             |
| `IDesignerConfig`, `IRibbonPanelConfig`, `IRibbonPanel`, `IButtonGroup`, `ICommandGroup`, `ISidePanel`                                              | Struttura di schede, gruppi e pannelli                                           | La nuova configurazione sostituisce gli array                  |
| `ICommand`, `CommandMap`, `CommandType`, `CommandState`, `IDesignerCommandContext`, `IActivationKey`                                                | Definizione e stato dei comandi, contesto delle callback e descrizione dei tasti | Il contesto accede al workbook corrente                        |
| `IListItemData`, `IListSubItemData`, `IListGroupItemData`, `IColorGroup`                                                                            | Descrizione delle voci di menu e delle palette                                   | Le voci possono contenere valori non testuali                  |
| `IconType`, `RuleType`, `IRegistry`                                                                                                                 | Tipi descrittivi per icone colore, formati e mappe di valori                     | Non sono funzioni runtime                                      |
| `FileType`                                                                                                                                          | Codici numerici dei formati di file                                              | Non indica la disponibilità di tutti gli import/export         |
| `TemplateNames`, `registerTemplate`, `getTemplate`                                                                                                  | Catalogo, registrazione e recupero template                                      | Il lookup restituisce una copia o null                         |
| `IDialogTemplate`, `IComponentBaseOption`, `IBindingComponentBaseOption`, `IComponentDialogButtonOption`, `IComponentRenderType`, `ITemplateConfig` | Tipi per descrivere i template e il binding dei controlli                        | I nomi dei template sono condivisi                             |
| `showDialog`, `closeDialog`, `showMessageBox`                                                                                                       | Gestione dialoghi sull'istanza attiva                                            | Con più editor usa i metodi d'istanza                          |
| `MessageBoxButtons`, `MessageBoxIcon`, `MessageBoxResult`                                                                                           | Pulsanti, icone e risultati delle message box                                    | No è distinto da Cancel                                        |
| `DesignerConfigProviderTheme`                                                                                                                       | Configurazione strutturale del tema UI                                           | Compatibile con `ThemeConfig`                                  |
| `ITheme`, `ThemeTokens`                                                                                                                             | Tema storico e nomi delle variabili CSS                                          | Solo stato storico e override del contenitore per estensioni   |
| `englishResources`, `getResources`, `setResources`                                                                                                  | Catalogo inglese, lettura e merge delle risorse                                  | Registra la lingua prima dell'inizializzazione                 |
| `DesignerContext`, `DesignerProvider`, `DesignerProviderProps`                                                                                      | Condivisione di un'istanza esistente in React                                    | Il provider non possiede l'istanza                             |
| `useDesignerControls`, `DesignerControls`, `useDesignerVersion`                                                                                     | Accesso programmatico e sottoscrizione alla revisione UI                         | Richiedono un provider valorizzato                             |

## Migrazione

- **Import:** prima `import GC from '@sheetsmith/spread-sheets-designer'`;
  ora `import { GC, Designer } from '@sheetsmith/spread-sheets-designer'`.
  Il default export non è più disponibile.
- **Peer UI:** prima le dipendenze UI erano interne al bundle; ora installa
  React, ReactDOM, Ant Design e dayjs nel tuo progetto (vedi Installazione).
  Per gli script tag resta il bundle autosufficiente per la UI.
- **Tema:** prima `designer.setTheme({ colorBrandBackground: '#217346' })`
  personalizzava i controlli; ora usa
  `designer.setConfigProviderTheme({ token: { colorPrimary: '#217346' } })`
  o il `ConfigProvider` del consumer. `setTheme` e `getTheme` conservano lo stato
  storico per le estensioni; non governano più l'aspetto della UI integrata.
  I temi del workbook rimangono indipendenti.
- **UI:** ribbon, dialoghi e controlli ora usano Ant Design: non basarti su tag,
  classi CSS o misure dei vecchi controlli. Personalizza tramite config, comandi,
  template e token; il contratto dei comandi sul workbook resta.
- **React:** nel wrapper dedicato `Designer` non è più un componente di classe.
  Prima accedevi all'istanza del wrapper; ora il componente è una `FC` e puoi
  usare `designerInitialized={designer => ...}` oppure
  `useDesigner()` dentro il `DesignerProvider` **del wrapper**. Se disponi già
  di un Designer imperativo, usa invece il provider e gli hook di questo pacchetto
  descritti sopra: `<DesignerProvider designer={designer}>…</DesignerProvider>`.

## Formati distribuiti

| Percorso                                                                          | Formato                                                                |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `dist/gc.spread.sheets.designer.esm.js`                                           | ESM                                                                    |
| `dist/gc.spread.sheets.designer.cjs`                                              | CommonJS                                                               |
| `dist/gc.spread.sheets.designer.all.min.js`                                       | IIFE browser con peer UI inclusi, si registra su `window.GC` esistente |
| `dist/gc.spread.sheets.designer.d.ts` / `.d.cts`                                  | Dichiarazioni TypeScript                                               |
| `styles/gc.spread.sheets.designer.min.css`, `...light.min.css`, `...dark.min.css` | Stessi stili strutturali del Designer                                  |

Licenza MIT (vedi `LICENSE.md`). Icone e note open source: `ICONS.md`.

## Sviluppo e manutenzione della libreria

Dalla radice del repository:

```bash
npm run build -w @sheetsmith/spread-sheets-designer
npm run typecheck -w @sheetsmith/spread-sheets-designer
npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4
npm run lint
```

- `lib/main.ts` è il barrel: è pubblico solo ciò che ri-esporta.
- `lib/AGENTS.md` descrive la struttura e i contratti interni; `test/` contiene
  i test Vitest su workbook, comandi, template, UI e ciclo di vita.
- Ogni export pubblico ha JSDoc; i cambi di contratto vanno documentati nel
  changelog con il prima/dopo e la migrazione.

### Per agenti AI

Per chi modifica la libreria: `lib/AGENTS.md`, le guide di progetto e le skill
aziendali `.claude/skills/riskapp-*`. Per chi consuma il pacchetto: la skill
[`skills/spread-sheets-designer/SKILL.md`](skills/spread-sheets-designer/SKILL.md)
è inclusa nel pacchetto npm, con i contratti e gli errori di integrazione tipici.
