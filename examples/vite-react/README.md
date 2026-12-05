# vite-react

Un'applicazione React che utilizza `SpreadSheets`, `Worksheet` e `Column`
con le props del wrapper di riferimento. Gli alias npm collegano i pacchetti
di Sheetsmith senza modificare i percorsi degli import.

## Installazione

Per usare la stessa configurazione nella tua app, sostituisci i segnaposto con
i nomi completi dei pacchetti che importi già (stesso suffisso).
Vedi la [guida alla migrazione](../../docs/MIGRATION.md).

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "npm:@sheetsmith/spread-sheets@^0.1.0",
    "<spread-sheets-react esistente>": "npm:@sheetsmith/spread-sheets-react@^0.1.0",
    "antd": "^6.7.2",
    "dayjs": "^1.11.23",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

```bash
npm install
```

## Peer dependencies

Porta nel tuo progetto le istanze di React e ReactDOM (>= 18.3.1), Ant Design
(^6.7.2) e dayjs (^1.11.23). Il wrapper e l'app devono risolvere la stessa
istanza del core (`instanceof` e `findControl` mantengono l'identità).

## Quick start

Nel tuo componente React usa le colonne come figli del foglio:

```tsx
import {
  SpreadSheets,
  Worksheet,
  Column,
} from '<spread-sheets-react esistente>';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';

export function Spreadsheet() {
  return (
    <SpreadSheets hostStyle={{ height: 400 }}>
      <Worksheet name="Inventory" dataSource={[{ item: 'Penna', qty: 12 }]}>
        <Column dataField="item" headerText="Articolo" width={160} />
        <Column dataField="qty" headerText="Quantità" width={90} />
      </Worksheet>
    </SpreadSheets>
  );
}
```

Sostituisci i segnaposto con i nomi degli alias installati.

In [`src/App.tsx`](src/App.tsx) trovi un `Worksheet` con `dataSource` e colonne
configurate con `dataField`, `headerText`, `formatter`, `width`, oltre ai
callback `workbookInitialized` e `cellClick`. Le modifiche alle celle non
causano re-render di React. Per l'uso senza bundler vedi
[script-tag-umd](../script-tag-umd/README.md).

## Comportamento da conoscere

Nel workspace entrambi gli alias sono dipendenze `file:` verso i pacchetti locali.

## Sviluppo e manutenzione

Dalla radice del repository:

```bash
npm ci
npm run build
npm run build -w sheetsmith-example-vite-react
npm run typecheck -w sheetsmith-example-vite-react
npm run dev -w sheetsmith-example-vite-react
```

Nella tua app Vite puoi usare `npm run dev` per lo sviluppo e `npm run build`
per ottenere il bundle di produzione in `dist/`.

### Per agenti AI

Per il contratto d'uso consulta i README dei pacchetti in [`packages/`](../../packages)
e le rispettive skill, dove disponibili. Per modificare il repository, segui
[`AGENTS.md`](../../AGENTS.md) e le convenzioni in `.claude/skills/riskapp-*`.
