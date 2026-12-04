# @opensheets/spread-sheets-slicers

Add-on per filtrare dati tramite slicer e timeline. Puoi utilizzarlo con il [core](../spread-sheets/README.md).

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-slicers
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-slicers>": "npm:@opensheets/spread-sheets-slicers@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-slicers';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);
const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setArray(0, 0, [['Region', 'Amount'], ['East', 10], ['West', 20]]);
sheet.tables.add('src', 0, 0, 3, 2);
sheet.pivotTables.add('p1', 'src', 5, 5, GC.Spread.Pivot.PivotTableLayoutType.compact, 'Medium2');
sheet.slicers.add('s1', 'p1', 'Region', undefined, GC.Spread.Sheets.Slicers.SlicerType.pivotTable);
```

### Con script tag

Carica prima il core, poi l’add-on:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-slicers/dist/gc.spread.sheets.slicers.min.js"></script>
```

## Comportamento da conoscere

Prima di creare uno slicer crea la tabella o pivot a cui si riferisce.

La funzionalità è già inclusa nel core: l’import di questo pacchetto è idempotente e serve a mantenere compatibili gli import delle app esistenti. Non introduce export propri.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `sheet.slicers` | Gestisce slicer | API del core |

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.sheets.slicers.esm.js` | ESM |
| `dist/gc.spread.sheets.slicers.cjs` | CommonJS |
| `dist/gc.spread.sheets.slicers.min.js` | Script tag, usa window.GC |
| `dist/gc.spread.sheets.slicers.d.ts` / `.d.cts` | Dichiarazioni TypeScript |

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-slicers build
pnpm --filter @opensheets/spread-sheets-slicers typecheck
pnpm --filter @opensheets/spread-sheets-slicers test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
