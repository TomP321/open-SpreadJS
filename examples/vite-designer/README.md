# vite-designer

Esempio Vite che integra il Designer completo con un workbook già popolato e le risorse in inglese.

## Installazione

Per riprodurre l’esempio in un’app che usa il componente di riferimento, sostituisci i segnaposto con i nomi dei pacchetti già importati e mantieni gli import originali:

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@sheetsmith/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer>": "npm:@sheetsmith/spread-sheets-designer@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-resources-en>": "npm:@sheetsmith/spread-sheets-designer-resources-en@^0.1.1"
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
import { Designer } from '@sheetsmith/spread-sheets-designer';
import '@sheetsmith/spread-sheets-designer-resources-en';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.css';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';
import '@sheetsmith/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css';

const host = document.createElement('div');
host.style.cssText = 'width: 100%; height: 600px';
document.body.appendChild(host);

const designer = new Designer(host);
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao');
```


Gli import qui usano i nomi dei pacchetti pubblicati. Se hai applicato gli alias, mantieni invece i nomi configurati nel tuo progetto.

### Nel workspace

```bash
pnpm install
pnpm -r build
pnpm --filter sheetsmith-example-vite-designer build
```

Da root puoi avviare l’esempio con `pnpm --filter sheetsmith-example-vite-designer dev`.

## Comportamento da conoscere

Il codice dell’esempio passa un workbook esistente come terzo argomento di new Designer(host, config, workbook). Il Designer sposta il contenitore del foglio nella propria area; il workbook conserva il proprio ciclo di vita. L’esempio usa getWorkbook(), activeRibbonTab(), findControl(host) e destroy() allo scaricamento. Con gli alias non serve alcun bridge per il core. Se usi React, consulta il [wrapper](../../packages/spread-sheets-designer-react).

Gli alias locali usano `link:` (ad esempio `link:../../packages/spread-sheets`); consulta [MIGRATION.md](../../docs/MIGRATION.md) per passare al registry.

### Per agenti AI

Segui [AGENTS.md](../../AGENTS.md) e verifica che l’esempio compili dopo eventuali modifiche.
