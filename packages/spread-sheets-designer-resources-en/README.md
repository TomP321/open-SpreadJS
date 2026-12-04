# @opensheets/spread-sheets-designer-resources-en

Risorse in inglese per le etichette del ribbon, dei dialoghi e dei titoli dei comandi del Designer.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-designer @opensheets/spread-sheets-designer-resources-en
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer>": "npm:@opensheets/spread-sheets-designer@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-resources-en>": "npm:@opensheets/spread-sheets-designer-resources-en@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets-designer` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import { Designer } from '@opensheets/spread-sheets-designer';
import '@opensheets/spread-sheets-designer-resources-en';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.css';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import '@opensheets/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 600px';
document.body.appendChild(host);

const designer = new Designer(host);
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao');
```

## Comportamento da conoscere

Importa le risorse **dopo il Designer e prima di creare l’istanza**. Le misure del ribbon e le etichette memorizzate all'avvio dipendono dalla lingua.
L'inglese è la lingua predefinita.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `resources` (anche default) | Risorse della lingua | Registrate all'importazione |

### Con script tag

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-designer/dist/gc.spread.sheets.designer.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-designer-resources-en/dist/gc.spread.sheets.designer.resource.en.min.js"></script>
```

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-designer-resources-en build
pnpm --filter @opensheets/spread-sheets-designer-resources-en typecheck
pnpm --filter @opensheets/spread-sheets-designer-resources-en test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
