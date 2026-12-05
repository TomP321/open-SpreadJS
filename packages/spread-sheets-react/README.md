# spread-sheets-react

Una libreria di componenti React per integrare il workbook di Sheetsmith nelle tue
applicazioni. Puoi configurare fogli e colonne in modo dichiarativo: React ospita
il canvas, mentre il core gestisce le modifiche alle celle e il rendering.

## Caratteristiche principali

- **Composizione dichiarativa**: workbook, fogli e colonne tramite JSX.
- **Accesso programmatico**: callback di inizializzazione e hook per il workbook condiviso.
- **Ciclo di vita**: creazione e distruzione del workbook gestite dal wrapper.

## Installazione

Sostituisci `<spread-sheets esistente>` con il nome completo del pacchetto di
riferimento avente lo stesso suffisso, e usa sempre lo stesso alias nei tuoi import.

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets" @sheetsmith/spread-sheets-react
```

Se la tua applicazione importa già il wrapper di riferimento, puoi installarlo con
l'alias `"<spread-sheets-react esistente>@npm:@sheetsmith/spread-sheets-react"`
al posto di `@sheetsmith/spread-sheets-react`, mantenendo lo stesso alias del core.

## Peer dependencies

Il tuo progetto porta l'istanza del core, di React e ReactDOM (>=18.3.1, sviluppo e test
con 19.3.1), Ant Design (^6.7.2) e dayjs (^1.11.23). Non installare una seconda copia
del core con un nome diverso: workbook e add-on devono condividere la stessa istanza.
Usa versioni corrispondenti di React e ReactDOM.

```bash
npm install "react@>=18.3.1" "react-dom@>=18.3.1" "antd@^6.7.2" "dayjs@^1.11.23"
```

## Quick start

Sostituisci il segnaposto negli import CSS con il nome dell'alias che hai installato.

```tsx
import {
  SpreadSheets,
  Worksheet,
  Column,
} from '@sheetsmith/spread-sheets-react';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';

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

## Comportamento da conoscere

- `Worksheet` e `Column` sono marker dichiarativi, non controlli DOM autonomi.
  Inserisci i fogli direttamente nell'host e le colonne nel rispettivo foglio
  (sono ammessi i fragment React). Senza marker Worksheet viene creato un foglio di default.
- Le colonne sono assegnate per posizione, a partire da zero: non esiste la prop
  `index`. Usa chiavi React stabili per conservare l'identità dei fogli quando li riordini.
  Prop o figli marker non supportati a runtime lanciano `NotImplemented`.
- Assegna un'altezza non nulla all'host o al suo contenitore. Il workbook viene
  distrutto quando l'host si smonta.
- Usa un solo host per provider. L'hook restituisce il workbook attivo oppure
  `null` prima dell'inizializzazione e dopo lo smontaggio. Fuori dal provider
  il context vale `undefined` e l'hook lancia un errore; un host autonomo funziona
  anche senza provider. Le modifiche alle celle non aggiornano il context.
- Le callback degli eventi ricevono il nome dell'evento nel primo argomento
  e i dati specifici nel secondo: non sono eventi DOM React.

### Accesso programmatico e migrazione ai componenti funzionali

La composizione JSX e le prop esistenti (compresa `workbookInitialized`) non
cambiano. Il wrapper ora è un componente funzionale, non più una classe React.
Usa import nominati, non un default import.

#### SBAGLIATO ❌

Non costruire il componente con `new SpreadSheets(props)` e non usare più una ref
all'istanza della classe:

```tsx
const wrapperRef = React.createRef<SpreadSheets>();
<SpreadSheets ref={wrapperRef} />;
```

#### CORRETTO ✅

Accedi al workbook sottostante tramite la callback di inizializzazione:

```tsx
<SpreadSheets
  workbookInitialized={(workbook) =>
    workbook.getSheet(0).setValue(0, 0, 'Ready')
  }
/>
```

Se anche un componente fratello dell'host deve accedere al workbook, usa il provider
e l'hook (l'esempio presuppone gli import CSS del Quick start):

```tsx
import {
  SpreadSheets,
  SpreadSheetsProvider,
  Worksheet,
  useSpreadSheets,
} from '@sheetsmith/spread-sheets-react';

function WorkbookConsumer() {
  const workbook = useSpreadSheets();
  return (
    <button disabled={!workbook} onClick={() => workbook?.refresh()}>
      Refresh
    </button>
  );
}

export function Spreadsheet() {
  return (
    <SpreadSheetsProvider>
      <SpreadSheets hostStyle={{ height: 300 }}>
        <Worksheet name="Data" />
      </SpreadSheets>
      <WorkbookConsumer />
    </SpreadSheetsProvider>
  );
}
```

## API principali

| Export                                              | Che cosa fa                                                                 | Note                                                                            |
| --------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `SpreadSheets`, `SpreadSheetsProp`                  | Ospita il workbook, configura opzioni e callback.                           | `hostStyle` per le dimensioni; `workbookInitialized` per l'accesso al workbook. |
| `Worksheet`, `WorksheetProp`                        | Configura un foglio e l'eventuale origine dati.                             | Usa chiavi stabili per il riordino.                                             |
| `Column`, `ColumnProp`                              | Configura la colonna, associazione dati, larghezza in pixel e intestazione. | Posizionale.                                                                    |
| `IEventTypeObj`                                     | Primo argomento dei gestori degli eventi del modello.                       | `type` è il nome dell'evento; il secondo argomento contiene i dettagli.         |
| `SpreadSheetsProvider`, `SpreadSheetsProviderProps` | Condivide il workbook dell'host con i discendenti.                          | Un host per provider.                                                           |
| `useSpreadSheets`, `SpreadSheetsContext`            | Leggono il workbook condiviso.                                              | L'hook verifica la presenza del provider.                                       |

## Script tag (senza bundler)

Usa React e ReactDOM 18.3.1 per questi percorsi UMD: React 19 non distribuisce più
questi file. La build per script tag mantiene il nome del file del wrapper di
riferimento; carica prima React, ReactDOM e il core come globali. Il bundle
registra i componenti in `GC.Spread.Sheets.React`, senza provider, context e hook.

Con questi percorsi HTML servi direttamente i pacchetti installati sotto
`@sheetsmith/...`; se usi alias, adatta i percorsi ai nomi installati.

```html
<link
  rel="stylesheet"
  href="/node_modules/@sheetsmith/spread-sheets/styles/gc.spread.sheets.css"
/>
<link
  rel="stylesheet"
  href="/node_modules/@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css"
/>
<div id="sheet" style="width: 900px; height: 460px"></div>
<script src="/node_modules/react/umd/react.production.min.js"></script>
<script src="/node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="/node_modules/@sheetsmith/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="/node_modules/@sheetsmith/spread-sheets-react/dist/gc.spread.sheets.react.min.js"></script>
<script>
  var R = GC.Spread.Sheets.React; // { SpreadSheets, Worksheet, Column }
  ReactDOM.createRoot(document.getElementById('sheet')).render(
    React.createElement(
      R.SpreadSheets,
      null,
      React.createElement(R.Worksheet, { name: 'Sheet1' }),
    ),
  );
</script>
```

La documentazione pubblica v19 descrive solo l'uso tramite bundler per questo
wrapper e non indica un globale per script tag; la libreria espone lo storico
namespace `GC.Spread.Sheets.React` (docs/STATUS.md, GAP-52-3).

## Sviluppo e manutenzione della libreria

Dalla radice del monorepo:

```bash
npm run build -w @sheetsmith/spread-sheets-react
npm run typecheck -w @sheetsmith/spread-sheets-react
npm test -w @sheetsmith/spread-sheets-react -- --maxWorkers=4
npm run lint
```

Il barrel pubblico è `lib/main.tsx`; i test Vitest sono in `test/`.
Il playground condiviso è `apps/playground`.

### Per agenti AI

Consulta [`skills/spread-sheets-react/SKILL.md`](skills/spread-sheets-react/SKILL.md)
per i contratti non ovvi e i pattern sbagliati/corretti. La skill è distribuita
anche nel pacchetto npm, nella cartella `skills/`.

Licenza: MIT (vedi `LICENSE.md`).
