# @opensheets/spread-sheets-io

Plugin per importare ed esportare file XLSX, CSV, SSJSON e SJS utilizzando l’API del workbook. La copertura delle opzioni e dei formati è parziale.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-io
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-io>": "npm:@opensheets/spread-sheets-io@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-io';

const workbook = new GC.Spread.Sheets.Workbook();
const input = document.createElement('input');
input.type = 'file';
input.accept = '.xlsx';
document.body.appendChild(input);

input.onchange = () => {
  const file = input.files?.[0];
  if (!file) return;
  workbook.import(file, () => {
    workbook.export((blob: Blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'foglio.xlsx';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, console.error, { fileType: GC.Spread.Sheets.FileType.excel });
  }, console.error, { fileType: GC.Spread.Sheets.FileType.excel });
};
```

## Comportamento da conoscere

- L'import del pacchetto installa i metodi sul prototipo del workbook esistente. Senza il plugin non puoi invocare i metodi IO.
- Importazione ed esportazione XLSX, CSV, SSJSON e SJS sono supportate entro i limiti documentati in [STATUS.md](../../docs/STATUS.md).
- La lettura e scrittura di XLSX protetti da password hanno supporto limitato; non tutti i tipi di cifratura e le opzioni sono disponibili. Le opzioni `frozenColumnsAsRowHeaders`, `frozenRowsAsColumnHeaders`, `saveR1C1Formula`, `incrementalLoad` e `convertSheetTableToDataTable` non sono implementate.
- Gestisci sempre la callback di errore. L'importazione è asincrona: esegui operazioni sui dati importati nella callback di successo.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `workbook.import(file, success, error, options)` | Importa XLSX, CSV o SSJSON | fileType nelle opzioni |
| `workbook.export(success, error, options)` | Esporta un Blob | fileType nelle opzioni |
| `workbook.open(file, success, error, options)` | Apre un file SJS o Excel | Usa il nome del file per riconoscere Excel |
| `workbook.save(success, error, options)` | Salva in SJS | Restituisce un Blob nella callback |

### Con script tag

Carica prima il core, poi il plugin IO.

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-io/dist/gc.spread.sheets.io.min.js"></script>
```

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.sheets.io.esm.js` | ESM |
| `dist/gc.spread.sheets.io.cjs` | CommonJS |
| `dist/gc.spread.sheets.io.umd.js` / `.min.js` | Script tag, carica prima il core |
| `dist/gc.spread.sheets.io.d.ts` / `.d.cts` | Dichiarazioni TypeScript |

Per la compressione ZIP dei file XLSX il pacchetto usa `fflate` (MIT).

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-io build
pnpm --filter @opensheets/spread-sheets-io typecheck
pnpm --filter @opensheets/spread-sheets-io test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`). Note di terze parti: `THIRD_PARTY_NOTICES.md`.
