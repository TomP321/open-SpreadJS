# @opensheets/spread-sheets

Il core di Sheetsmith è una libreria TypeScript per fogli di calcolo web, indipendente dal framework. Espone l’API `GC.Spread.Sheets` e gestisce celle, formule, stili, rendering su canvas ed eventi.

## Installazione

Per installare il pacchetto:

```bash
npm install @opensheets/spread-sheets
```

Se stai sostituendo il componente di riferimento, usa gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) già importato dalla tua app e mantieni gli import originali.

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1"
  }
}
```

## Peer dependencies

Il core non ha dipendenze peer. Puoi usarlo anche in Node senza DOM per gestire dati, formule e JSON.

## Quick start

```ts
import GC from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.css';
import '@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);

const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 'Totale');
sheet.setFormula(0, 1, '=1+2');
```

## Comportamento da conoscere

- Gli indici di righe e colonne partono da zero. Imposta le dimensioni del contenitore prima di creare il workbook.
- Per assegnare formule usa `setFormula`; per leggere il risultato usa `getValue`.
- Se aggiorni molte celle, usa `suspendPaint()` e `resumePaint()` sul workbook per raggruppare il rendering.
- Il pacchetto IO va caricato separatamente. Le funzionalità parziali e non implementate sono elencate in [STATUS.md](../../docs/STATUS.md).

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `GC.Spread.Sheets.Workbook` | Gestisce il documento e i fogli | `getActiveSheet()`, `toJSON()`, `fromJSON()`, `destroy()` |
| `GC.Spread.Sheets.Worksheet` | Gestisce celle, formule e formattazione | `setValue()`, `setFormula()`, `setArray()` |
| `GC.Spread.Sheets.Style` | Configura lo stile delle celle | Usa `setStyle()` sul foglio |
| `GC.Spread.Sheets.Events` | Espone i nomi degli eventi | Usa `bind()` sul workbook o foglio |

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.sheets.esm.js` | ESM, default GC ed export nominati Spread, Data, Pivot |
| `dist/gc.spread.sheets.cjs` | CommonJS, module.exports = GC |
| `dist/gc.spread.sheets.all.min.js` | Script tag, imposta window.GC |
| `dist/gc.spread.sheets.d.ts` / `.d.cts` | Tipi ESM / CommonJS |
| `styles/` | CSS base e temi excel2013* / excel2016* |
| `dist/gc.spread.sheets.internals.*` | Helper interni per il Designer, non API pubblica |

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets build
pnpm --filter @opensheets/spread-sheets typecheck
pnpm --filter @opensheets/spread-sheets test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`). Note sulle dipendenze di terze parti: `THIRD_PARTY_NOTICES.md`.
