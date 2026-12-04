# @opensheets/spread-sheets-barcode

Registra le formule per generare codici a barre e QR code. Puoi utilizzarlo con il [core](../spread-sheets/README.md).

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-barcode
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-barcode>": "npm:@opensheets/spread-sheets-barcode@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-barcode';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);
const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setFormula(0, 0, '=BC_QRCODE("https://example.com")');
```

### Con script tag

Carica prima il core, poi l’add-on:

```html
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-barcode/dist/gc.spread.sheets.barcode.min.js"></script>
```

## Comportamento da conoscere

Senza questo add-on le formule `BC_*` restituiscono `#NAME?`. L’import registra le formule una sola volta; non usare il meccanismo di registrazione interno.

Non introduce export propri; le formule sono disponibili attraverso il core.

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `BC_QRCODE`, `BC_EAN13`, `BC_EAN8`, `BC_CODABAR`, `BC_CODE39`, `BC_CODE93`, `BC_CODE128`, `BC_GS1_128`, `BC_CODE49`, `BC_PDF417`, `BC_DATAMATRIX` | Gestisce formule barcode | API del core |

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.sheets.barcode.esm.js` | ESM |
| `dist/gc.spread.sheets.barcode.cjs` | CommonJS |
| `dist/gc.spread.sheets.barcode.min.js` | Script tag, usa window.GC |
| `dist/gc.spread.sheets.barcode.d.ts` / `.d.cts` | Dichiarazioni TypeScript |

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-barcode build
pnpm --filter @opensheets/spread-sheets-barcode typecheck
pnpm --filter @opensheets/spread-sheets-barcode test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`).
