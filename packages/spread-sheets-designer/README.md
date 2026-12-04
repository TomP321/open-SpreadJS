# @opensheets/spread-sheets-designer

Il Designer è l’editor per gestire un workbook completo di ribbon, barra delle formule, pannelli, barra di stato, menu e dialoghi.

## Installazione

Per usare i bundle con script tag puoi installare i pacchetti direttamente, senza installare automaticamente i peer:

```bash
npm install --legacy-peer-deps @opensheets/spread-sheets @opensheets/spread-sheets-designer @opensheets/spread-sheets-designer-resources-en
```

Per usare un bundler, configura invece gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del corrispondente pacchetto di riferimento. Se la tua app lo importa già, mantieni gli import originali. Poi esegui `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@opensheets/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer>": "npm:@opensheets/spread-sheets-designer@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-resources-en>": "npm:@opensheets/spread-sheets-designer-resources-en@^0.1.1"
  }
}
```

## Peer dependencies

Il pacchetto usa l’istanza di `spread-sheets` portata dalla tua app, tramite il nome del pacchetto di riferimento. Per il bundler usa gli alias anche in un nuovo progetto: i nomi dei peer devono coincidere con quelli attesi dal pacchetto. Gli esempi mostrano gli import dai pacchetti pubblicati; sostituiscili con i nomi degli alias. Non installare una seconda copia del peer con il nome diretto. Con i tag `<script>` basta caricare i bundle nell’ordine indicato.

## Quick start

```ts
import { Designer } from '@opensheets/spread-sheets-designer';
import '@opensheets/spread-sheets-designer-resources-en';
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

- Carica il CSS del core e quello del Designer; importa le risorse prima della costruzione dei controlli.
- Puoi passare un workbook esistente come terzo argomento di `new Designer(host, config, workbook)`: il suo contenitore viene spostato nell'area del foglio.
- Se il Designer riceve un workbook esterno, il ciclo di vita di quel workbook resta a carico della tua app.
- Le configurazioni e i comandi sono personalizzabili. Restano differenze note nel rendering del testo a DPR 2: vedi [DESIGNER.md](../../docs/DESIGNER.md).

## API principali

| Export | Che cosa fa | Note |
| --- | --- | --- |
| `Designer` | Crea l'editor | getWorkbook(), setConfig(), activeRibbonTab(), destroy() |
| `DefaultConfig`, `ToolBarModeConfig` | Configurazioni del Designer | Personalizza il ribbon |
| `CommandNames`, `TemplateNames` | Identificatori di comandi e template | Usa gli ID pubblici |
| `findControl`, `getActiveDesigner` | Recupera il Designer | Per integrarlo con altri controlli |
| `getResources`, `setResources` | Legge e modifica le stringhe | Prima della creazione dei controlli |

### Con script tag

Carica i CSS, il core, il Designer e infine le risorse prima di creare il controllo:

```html
<link rel="stylesheet" href="./node_modules/@opensheets/spread-sheets/styles/gc.spread.sheets.excel2013white.css" />
<link rel="stylesheet" href="./node_modules/@opensheets/spread-sheets-designer/styles/gc.spread.sheets.designer.min.css" />
<div id="designer-host" style="width: 100%; height: 600px"></div>
<script src="./node_modules/@opensheets/spread-sheets/dist/gc.spread.sheets.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-designer/dist/gc.spread.sheets.designer.all.min.js"></script>
<script src="./node_modules/@opensheets/spread-sheets-designer-resources-en/dist/gc.spread.sheets.designer.resource.en.min.js"></script>
<script>
  const designer = new GC.Spread.Sheets.Designer.Designer('designer-host');
</script>
```

## Formati distribuiti

| Percorso | Formato |
| --- | --- |
| `dist/gc.spread.sheets.designer.esm.js` | ESM |
| `dist/gc.spread.sheets.designer.cjs` | CommonJS |
| `dist/gc.spread.sheets.designer.all.min.js` | Script tag, window.GC |
| `dist/gc.spread.sheets.designer.d.ts` / `.d.cts` | Dichiarazioni TypeScript |
| `styles/gc.spread.sheets.designer.min.css` e varianti light/dark | Temi |

## Sviluppo e manutenzione della libreria

```bash
pnpm --filter @opensheets/spread-sheets-designer build
pnpm --filter @opensheets/spread-sheets-designer typecheck
pnpm --filter @opensheets/spread-sheets-designer test
```

Il punto di ingresso è `src/index.ts`. Esegui i comandi dalla root del workspace.

### Per agenti AI

Segui le convenzioni in [AGENTS.md](../../AGENTS.md) e consulta [STATUS.md](../../docs/STATUS.md) per i limiti noti.

Licenza MIT (vedi `LICENSE.md`). Icone e note sulle dipendenze: `ICONS.md`.
