# vite-react

Esempio Vite e React con un foglio collegato a un array di dati tramite dataSource.

## Installazione

Per riprodurre l’esempio in un’app che usa il componente di riferimento, sostituisci i segnaposto con i nomi dei pacchetti già importati e mantieni gli import originali:

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@sheetsmith/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-react>": "npm:@sheetsmith/spread-sheets-react@^0.1.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

```bash
npm install
npm run build
```

## Quick start

In un tuo progetto Vite, in un modulo TSX:

```tsx
import { SpreadSheets, Worksheet, Column } from '@sheetsmith/spread-sheets-react';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.css';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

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


Gli import qui usano i nomi dei pacchetti pubblicati. Se hai applicato gli alias, mantieni invece i nomi configurati nel tuo progetto.

### Nel workspace

```bash
pnpm install
pnpm -r build
pnpm --filter sheetsmith-example-vite-react build
```

Da root puoi avviare l’esempio con `pnpm --filter sheetsmith-example-vite-react dev`.

## Comportamento da conoscere

Il wrapper e la tua app devono risolvere lo stesso core: instanceof e findControl dipendono dall’identità delle classi. L’esempio usa workbookInitialized e cellClick; le modifiche delle celle non causano re-render React.

Gli alias locali usano `link:` (ad esempio `link:../../packages/spread-sheets`); consulta [MIGRATION.md](../../docs/MIGRATION.md) per passare al registry.

### Per agenti AI

Segui [AGENTS.md](../../AGENTS.md) e verifica che l’esempio compili dopo eventuali modifiche.
