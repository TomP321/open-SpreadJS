# @opensheets/spread-sheets-designer-resources-it

Traduzione italiana delle etichette del ribbon, dei dialoghi e dei titoli dei comandi del Designer. La terminologia segue quella di Excel in italiano.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-designer @opensheets/spread-sheets-designer-resources-it
```

Non esiste un pacchetto italiano equivalente nel componente di riferimento: installa queste risorse direttamente. Per il bundler usa gli alias di core e Designer descritti nel [README del Designer](../spread-sheets-designer/README.md), senza installare le risorse inglesi.

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets-designer` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import { Designer } from '@opensheets/spread-sheets-designer';
import '@opensheets/spread-sheets-designer-resources-it';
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
 Le chiavi di `italianResources` corrispondono a quelle di `englishResources`: puoi modificare solo alcune stringhe con `setResources`.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `resources` (anche default) | Risorse della lingua | Registrate all'importazione |
| `italianResources` | Risorse italiane | Stesse chiavi delle risorse inglesi |

### Con script tag

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-designer/dist/gc.spread.sheets.designer.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-designer-resources-it/dist/gc.spread.sheets.designer.resource.it.min.js"></script>
```

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-designer-resources-it build
pnpm --filter @opensheets/spread-sheets-designer-resources-it typecheck
pnpm --filter @opensheets/spread-sheets-designer-resources-it test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
