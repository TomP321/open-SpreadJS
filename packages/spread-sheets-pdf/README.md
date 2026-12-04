# @opensheets/spread-sheets-pdf

Add-on per esportare i fogli in PDF vettoriale, con font TrueType incorporati. Puoi utilizzarlo con il [core](../spread-sheets/README.md).

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-pdf
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-pdf>": "npm:@opensheets/spread-sheets-pdf@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-pdf';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);
const workbook = new GC.Spread.Sheets.Workbook(host);
workbook.getActiveSheet().setValue(0, 0, 'Riepilogo vendite');
workbook.savePDF((blob: Blob) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'foglio.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}, console.error);
```

### Con script tag

Carica prima il core, poi l’add-on:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-pdf/dist/gc.spread.sheets.pdf.min.js"></script>
```

## Comportamento da conoscere

La generazione PDF non copre tutte le opzioni di stampa.

La funzionalità è già inclusa nel core: l’import di questo pacchetto è idempotente e serve a mantenere compatibili gli import delle app esistenti. Non introduce export propri.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `workbook.savePDF()` | Gestisce esportazione PDF | API del core |

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.sheets.pdf.esm.js` | ESM |
| `dist/gc.spread.sheets.pdf.cjs` | CommonJS |
| `dist/gc.spread.sheets.pdf.min.js` | Script tag, usa window.GC |
| `dist/gc.spread.sheets.pdf.d.ts` / `.d.cts` | Dichiarazioni TypeScript |

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-pdf build
pnpm --filter @opensheets/spread-sheets-pdf typecheck
pnpm --filter @opensheets/spread-sheets-pdf test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
