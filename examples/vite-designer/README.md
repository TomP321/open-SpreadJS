# vite-designer

Un'applicazione Vite che monta il Designer completo: ribbon, barra della formula,
barra di stato, pannelli delle proprietà, dialoghi e menu contestuali. Il codice
usa i nomi dei pacchetti di riferimento; gli alias npm installano Sheetsmith.

## Installazione

Per usare la stessa configurazione nella tua app, sostituisci i segnaposto con
i nomi completi dei pacchetti che importi già (stesso suffisso).
Vedi la [guida alla migrazione](../../docs/MIGRATION.md).

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "npm:@sheetsmith/spread-sheets@^0.1.0",
    "<spread-sheets-designer esistente>": "npm:@sheetsmith/spread-sheets-designer@^0.1.0",
    "<spread-sheets-designer-resources-en esistente>": "npm:@sheetsmith/spread-sheets-designer-resources-en@^0.1.0",
    "antd": "^6.7.2",
    "dayjs": "^1.11.23",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  }
}
```

```bash
npm install
```

## Peer dependencies

Il Designer utilizza il core condiviso dall'app e richiede React e ReactDOM
(>= 18.3.1), Ant Design (^6.7.2) e dayjs (^1.11.23). Usa lo stesso nome
del core negli import dell'app e nelle peer dependency.

## Quick start

Crea un elemento `<div id="designer-host" style="height: 600px"></div>`.
Nel codice sostituisci i segnaposto con i nomi degli alias installati:

```ts
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';
import { Designer } from '<spread-sheets-designer esistente>';
import '<spread-sheets-designer-resources-en esistente>';
import '<spread-sheets-designer esistente>/styles/gc.spread.sheets.designer.min.css';

const designer = new Designer(document.getElementById('designer-host')!);
designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Totale');
```

In [`src/main.ts`](src/main.ts) trovi un esempio di
`new Designer(host, config, workbook)` associato a un'istanza di `Workbook` già esistente
(non a un JSON). Il Designer sposta l'host del workbook nell'area del foglio.
L'esempio include l'import delle risorse inglesi per effetto collaterale e dei CSS,
le chiamate `designer.getWorkbook()`, `designer.activeRibbonTab()`,
`findControl(host)` e il rilascio del Designer con `destroy()` alla chiusura della pagina.

Se usi React, puoi anche montare il wrapper `Designer` dal pacchetto
`@sheetsmith/spread-sheets-designer-react` (con `config`, `initData` e
`designerInitialized`). L'aspetto dei controlli Ant Design differisce da
quello del componente di riferimento.

## Comportamento da conoscere

Nel workspace i tre alias sono dipendenze `file:` verso i pacchetti locali.
Il Designer risolve lo stesso core dell'app: non servono più i bridge dei vecchi
GAP-52-1/GAP-52-2.

## Sviluppo e manutenzione

Dalla radice del repository:

```bash
npm ci
npm run build
npm run build -w sheetsmith-example-vite-designer
npm run typecheck -w sheetsmith-example-vite-designer
npm run dev -w sheetsmith-example-vite-designer
```

Nella tua app Vite puoi usare `npm run dev` per lo sviluppo e `npm run build`
per ottenere il bundle di produzione in `dist/`.

### Per agenti AI

Per il contratto d'uso consulta i README dei pacchetti in [`packages/`](../../packages)
e le rispettive skill, dove disponibili. Per modificare il repository, segui
[`AGENTS.md`](../../AGENTS.md) e le convenzioni in `.claude/skills/riskapp-*`.
