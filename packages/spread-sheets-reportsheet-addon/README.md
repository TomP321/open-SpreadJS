# @opensheets/spread-sheets-reportsheet-addon

Add-on per creare fogli report e template. Puoi utilizzarlo con il [core](../spread-sheets/README.md).

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-reportsheet-addon
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-reportsheet-addon>": "npm:@opensheets/spread-sheets-reportsheet-addon@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-reportsheet-addon';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);
const workbook = new GC.Spread.Sheets.Workbook(host);
workbook.addSheetTab(1, 'Report', GC.Spread.Sheets.SheetType.reportSheet);
workbook.setActiveSheetIndex(1);
```

### Con script tag

Carica prima il core, poi l’add-on:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-reportsheet-addon/dist/gc.spread.report.reportsheet.min.js"></script>
```

## Comportamento da conoscere

Il supporto ReportSheet è parziale; la numerazione automatica dei fogli dopo un caricamento JSON può differire.

La funzionalità è già inclusa nel core: l’import di questo pacchetto è idempotente e serve a mantenere compatibili gli import delle app esistenti. Non introduce export propri.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `GC.Spread.Report.ReportSheet` | Gestisce fogli report | Crea il foglio con `workbook.addSheetTab()` e `SheetType.reportSheet` |

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.report.reportsheet.esm.js` | ESM |
| `dist/gc.spread.report.reportsheet.cjs` | CommonJS |
| `dist/gc.spread.report.reportsheet.min.js` | Script tag, usa window.GC |
| `dist/gc.spread.report.reportsheet.d.ts` / `.d.cts` | Dichiarazioni TypeScript |

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-reportsheet-addon build
pnpm --filter @opensheets/spread-sheets-reportsheet-addon typecheck
pnpm --filter @opensheets/spread-sheets-reportsheet-addon test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
