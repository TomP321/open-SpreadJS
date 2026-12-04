# @opensheets/spread-sheets-designer-react

Componente React per ospitare il Designer e accedere al suo workbook dalla tua applicazione.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-designer @opensheets/spread-sheets-designer-react @opensheets/spread-sheets-designer-resources-en react@18 react-dom@18
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer>": "npm:@opensheets/spread-sheets-designer@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-react>": "npm:@opensheets/spread-sheets-designer-react@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-resources-en>": "npm:@opensheets/spread-sheets-designer-resources-en@^0.1.1"
  }
}
```

Installa anche `react` e `react-dom` nel progetto che usa gli alias.

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets-designer` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

`react` e `react-dom` (>= 16.8): usa le istanze della tua app. Il Designer a sua volta usa il core come peer.

## Quick start

```tsx
import { Designer } from '@opensheets/spread-sheets-designer-react';
import '@opensheets/spread-sheets-designer-resources-en';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import '@opensheets/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';

export default function App() {
  return <Designer styleInfo={{ width: '100%', height: 600 }}
    designerInitialized={(designer) => {
      designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao');
    }} />;
}
```

## Comportamento da conoscere

Il wrapper crea il Designer al mount e lo distrugge all'unmount. Passa `styleInfo` per dimensionare il contenitore.
Quando cambia `config`, il wrapper applica la configurazione al Designer esistente; `spreadOptions` è usata alla creazione.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `Designer` (anche default) | Ospita il Designer | config, styleInfo, spreadOptions, designerInitialized, children, className |
| `DesignerProp` | Tipo delle props | TypeScript |

## Script tag

Con React 18 carica i bundle nell'ordine indicato; il wrapper espone `GC.Spread.Sheets.Designer.React` e distribuisce anche la variante `.js`.

```html
<link rel="stylesheet" href="/node_modules/@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css" />
<link rel="stylesheet" href="/node_modules/@opensheets/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css" />
<div id="host" style="width: 100%; height: 600px"></div>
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

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-designer-react build
pnpm --filter @opensheets/spread-sheets-designer-react typecheck
pnpm --filter @opensheets/spread-sheets-designer-react test
```

Il punto di ingresso è `src/index.tsx`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
