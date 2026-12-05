# vite-core

Esempio Vite e TypeScript senza React: crea un workbook, imposta dati, stili, formati e formule.

## Installazione

Per riprodurre l’esempio in un’app che usa il componente di riferimento, sostituisci i segnaposto con i nomi dei pacchetti già importati e mantieni gli import originali:

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@sheetsmith/spread-sheets@^0.1.1"
  }
}
```

```bash
npm install
npm run build
```

## Quick start

In un tuo progetto Vite, in un modulo TypeScript:

```ts
import GC from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.css';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 400px';
document.body.appendChild(host);

const workbook = new GC.Spread.Sheets.Workbook(host);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 'Totale');
sheet.setFormula(0, 1, '=1+2');
```


Gli import qui usano i nomi dei pacchetti pubblicati. Se hai applicato gli alias, mantieni invece i nomi configurati nel tuo progetto.

### Nel workspace

```bash
pnpm install
pnpm -r build
pnpm --filter sheetsmith-example-vite-core build
```

Da root puoi avviare l’esempio con `pnpm --filter sheetsmith-example-vite-core dev`.

## Comportamento da conoscere

Il codice dell’esempio usa anche SUMPRODUCT, selezioni e l’evento SelectionChanged. Il valore di LicenseKey viene ignorato.

Gli alias locali usano `link:` (ad esempio `link:../../packages/spread-sheets`); consulta [MIGRATION.md](../../docs/MIGRATION.md) per passare al registry.

### Per agenti AI

Segui [AGENTS.md](../../AGENTS.md) e verifica che l’esempio compili dopo eventuali modifiche.
