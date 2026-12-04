# @opensheets/spread-sheets-react

Componenti React per integrare un workbook nella tua applicazione con le props del wrapper di riferimento.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-react react@18 react-dom@18
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-react>": "npm:@opensheets/spread-sheets-react@^0.1.1"
  }
}
```

Installa anche `react` e `react-dom` nel progetto che usa gli alias.

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

`react` e `react-dom` (>= 16.8): la tua applicazione porta le proprie istanze.

## Quick start

```tsx
import { SpreadSheets, Worksheet, Column } from '@opensheets/spread-sheets-react';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.css';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

export default function App() {
  return (
    <SpreadSheets hostStyle={{ width: '100%', height: '400px' }}>
      <Worksheet name="Prodotti" dataSource={[{ item: 'Penna', qty: 3 }]}>
        <Column dataField="item" headerText="Prodotto" width={160} />
        <Column dataField="qty" headerText="Quantità" width={100} />
      </Worksheet>
    </SpreadSheets>
  );
}
```

## Comportamento da conoscere

Il wrapper crea e distrugge il workbook durante il ciclo di vita del componente. Usa `workbookInitialized` per ottenere l'istanza.
Le modifiche alle celle non provocano re-render di React. Imposta l'altezza tramite `hostStyle` oppure su un contenitore padre.

#### SBAGLIATO ❌

```tsx
<SpreadSheets><Worksheet /></SpreadSheets> // contenitore senza altezza
```

#### CORRETTO ✅

```tsx
<SpreadSheets hostStyle={{ height: 400 }}><Worksheet /></SpreadSheets>
```

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `SpreadSheets` | Ospita il workbook | hostStyle, allowUndo, workbookInitialized, cellClick |
| `Worksheet` | Configura un foglio | name, dataSource |
| `Column` | Configura una colonna | index, dataField, headerText, formatter, width |
| `SpreadSheetsProp`, `WorksheetProp`, `ColumnProp`, `IEventTypeObj` | Tipi delle props e degli eventi | TypeScript |

## Script tag

Se usi React 18, carica React, ReactDOM e il core prima del wrapper:

```html
<link rel="stylesheet" href="/node_modules/@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css" />
<div id="sheet" style="width: 900px; height: 460px"></div>
<script src="/node_modules/react/umd/react.production.min.js"></script>
<script src="/node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="/node_modules/@opensheets/spread-sheets-react/dist/gc.spread.sheets.react.min.js"></script>
<script>
  var R = GC.Spread.Sheets.React;
  ReactDOM.createRoot(document.getElementById('sheet')).render(
    React.createElement(R.SpreadSheets, null, React.createElement(R.Worksheet, { name: 'Sheet1' }))
  );
</script>
```

Il wrapper espone `GC.Spread.Sheets.React`. Il componente di riferimento 19.2.5 non funziona direttamente nel ramo globale del proprio bundle; il nostro wrapper supporta questo uso (vedi STATUS.md, GAP-52-3).

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-react build
pnpm --filter @opensheets/spread-sheets-react typecheck
pnpm --filter @opensheets/spread-sheets-react test
```

Il punto di ingresso è `src/index.tsx`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
