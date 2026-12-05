# Sheetsmith

Sheetsmith è una libreria TypeScript per integrare fogli di calcolo nelle applicazioni web, scritta da zero e con rendering su canvas. Espone l'API `GC.Spread.Sheets` ed è pensata per sostituire il componente di riferimento (versione 19.2.5) cambiando solo gli alias di installazione, per le funzionalità già implementate.

<div style="display: flex; justify-content: center;">
   <img src="sheetsmith.webp" width="500px" alt="logo sheetsmith">
</div>

## Caratteristiche principali

- 📊 **Fogli di calcolo interattivi**: celle, formule, stili, selezioni, modifica, undo, eventi e tabelle.
- 🔍 **Analisi dei dati**: ordinamento, filtri, formattazione condizionale, grafici, pivot e slicer.
- 📁 **Gestione dei file**: importazione ed esportazione XLSX, CSV, SSJSON e SJS; stampa ed esportazione PDF, con alcuni limiti.
- 🎛️ **Designer**: ribbon, barra delle formule, pannelli, menu e dialoghi per gestire il workbook.
- ⚛️ **Integrazione con React**: componenti per ospitare il foglio e il Designer senza re-render a ogni modifica delle celle.
- 🚀 **Prestazioni**: fogli virtuali fino a 1.000.000 × 16.384 celle, rendering della sola area visibile e ricalcolo incrementale.
- 🇮🇹 **Lingua italiana**: risorse per il Designer, formati numerici e formule localizzate.

## Installazione

Per installare il pacchetto:

```bash
npm install @sheetsmith/spread-sheets
```

Se usi React, il Designer o altri add-on con un bundler, installa invece i pacchetti tramite gli alias descritti qui sotto, anche per una nuova applicazione. Scegli solo quelli che ti servono dalla tabella [I pacchetti](#i-pacchetti).

### Migrazione di un'app esistente

I pacchetti corrispondono uno a uno per suffisso, tranne le risorse italiane che non hanno un equivalente nel componente di riferimento.
Se stai sostituendo il componente di riferimento, usa gli alias nel tuo `package.json`. Sostituisci ogni segnaposto con il nome (scope incluso) del pacchetto corrispondente del componente di riferimento. Se la tua app lo importa già, mantieni gli import originali. Esegui quindi `npm install` (o `pnpm install`).

```json
{
  "dependencies": {
    "<nome esistente del pacchetto spread-sheets>": "npm:@sheetsmith/spread-sheets@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-react>": "npm:@sheetsmith/spread-sheets-react@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-io>": "npm:@sheetsmith/spread-sheets-io@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer>": "npm:@sheetsmith/spread-sheets-designer@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-react>": "npm:@sheetsmith/spread-sheets-designer-react@^0.1.1",
    "<nome esistente del pacchetto spread-sheets-designer-resources-en>": "npm:@sheetsmith/spread-sheets-designer-resources-en@^0.1.1"
  }
}
```

Copia solo le voci che ti servono. Trovi tutti gli alias, i temi e le note per CJS e script tag nella [guida alla migrazione](docs/MIGRATION.md).

## Dipendenze peer

Il core non richiede React e funziona anche in Node senza DOM per operazioni su dati e formule.
I wrapper React richiedono `react` e `react-dom` (>= 16.8). Gli add-on e il Designer usano come peer il core,
i pacchetti di risorse del Designer e il relativo wrapper React usano il Designer come peer.

Assicurati di risolvere un’unica istanza di ciascun peer attraverso gli alias, anche quando parti da zero:
gli esempi mostrano i nomi dei pacchetti pubblicati, ma con gli alias usa i nomi già presenti nel tuo progetto.
Non mescolare import diretti e alias dello stesso core: perderesti l'identità delle istanze (`instanceof` e `findControl`).

## Quick start

### Core (TypeScript)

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

### React

Installa anche `@sheetsmith/spread-sheets-react`, `react` e `react-dom`, rispettando gli alias descritti sopra.

```tsx
import { SpreadSheets, Worksheet, Column } from '@sheetsmith/spread-sheets-react';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.css';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

export default function App() {
  return (
    <SpreadSheets hostStyle={{ width: '100%', height: '400px' }}>
      <Worksheet name="Prodotti" dataSource={[{ item: 'Penna', qty: 3 }]}>
        <Column dataField="item" headerText="Prodotto" width={160} />
        <Column dataField="qty" headerText="Quantità" width={100} />
      </Worksheet>
    </SpreadSheets>
  );
}
```

### Designer

Installa anche `@sheetsmith/spread-sheets-designer` e `@sheetsmith/spread-sheets-designer-resources-en`.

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

Se usi React, trovi il componente equivalente nel [wrapper del Designer](packages/spread-sheets-designer-react).
Per le risorse italiane, carica `@sheetsmith/spread-sheets-designer-resources-it` al posto di quelle inglesi.

### Cultura e formule in italiano

Se vuoi localizzare anche il foglio, installa `@sheetsmith/spread-sheets-resources-it` e aggiungi queste righe prima di creare il workbook:

```ts
import GC from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets-resources-it';

GC.Spread.Common.CultureManager.culture('it-it');
```

Puoi usare la virgola decimale, date `dd/MM/yyyy`, formati in euro e formule come
`=SOMMA(A1;A2)` o `=SE(A1>0;"sì";"no")`. I file JSON e XLSX conservano le formule nella forma canonica inglese.
Vedi il [README delle risorse italiane](packages/spread-sheets-resources-it).

<a id="status"></a>

## Comportamento da conoscere

- Il [report API](docs/API_COVERAGE.md) rileva 207/207 classi, 1796/1796 metodi, 252/252 enum e 1369/1369 dichiarazioni, ma **presenza nelle dichiarazioni non significa compatibilità di comportamento**. Gli elementi non supportati possono produrre `NotImplemented`.
- Gli indici di righe e colonne partono da zero. Dai sempre un'altezza esplicita al contenitore del foglio o del Designer.
- Il core esporta `GC` come default ESM, espone anche export nominati, supporta CommonJS (`module.exports = GC`) e il globale `window.GC` per script tag.
- Non serve una licenza di esecuzione: l'assegnazione a `LicenseKey` è accettata ma ignorata; `SetLicenseKey` non è disponibile.
- Importa il plugin IO prima di usare `import`, `export`, `open` e `save`. La compatibilità dei file e delle opzioni non è completa.
- L'anteprima di stampa, alcune funzionalità di commenti, GC.Data, TableSheet, Gantt e ReportSheet sono parziali. Restano differenze documentate nei grafici e nel Designer (in particolare il rendering del testo a DPR 2).
- Gli alias conservano i nomi dei file CSS e dei bundle. Carica risorse e add-on prima di creare i controlli.
- La libreria è destinata ai browser moderni (Chrome/Edge, Firefox, Safari 16+) su Windows 10+, macOS 12+ e Linux. I confronti automatici usano Chromium, incluse le scorciatoie Ctrl/Cmd, AltGr e lo scaling 125/150/175%. Se non hai Calibri, puoi usare il font Carlito (metriche compatibili); vedi [MIGRATION.md](docs/MIGRATION.md).

Per sapere cosa è supportato e quali sono le differenze consulta [STATUS.md](docs/STATUS.md),
[API_COVERAGE.md](docs/API_COVERAGE.md), [DESIGNER.md](docs/DESIGNER.md) e [MIGRATION.md](docs/MIGRATION.md).

## I pacchetti

La versione del workspace è `0.1.1`.

| Pacchetto | A cosa serve |
| --- | --- |
| [`@sheetsmith/spread-sheets`](packages/spread-sheets) | Fogli, celle, formule, stili, rendering su canvas ed eventi |
| [`@sheetsmith/spread-sheets-react`](packages/spread-sheets-react) | Componenti React SpreadSheets, Worksheet e Column |
| [`@sheetsmith/spread-sheets-io`](packages/spread-sheets-io) | Importazione ed esportazione XLSX, CSV, SSJSON e SJS |
| [`@sheetsmith/spread-sheets-barcode`](packages/spread-sheets-barcode) | Formule e tipi di cella per barcode e QR code |
| [`@sheetsmith/spread-sheets-charts`](packages/spread-sheets-charts) | Grafici |
| [`@sheetsmith/spread-sheets-shapes`](packages/spread-sheets-shapes) | Forme |
| [`@sheetsmith/spread-sheets-print`](packages/spread-sheets-print) | Paginazione e stampa |
| [`@sheetsmith/spread-sheets-pdf`](packages/spread-sheets-pdf) | Esportazione PDF vettoriale con font TrueType |
| [`@sheetsmith/spread-sheets-languagepackages`](packages/spread-sheets-languagepackages) | Lingue del motore di calcolo |
| [`@sheetsmith/spread-sheets-ganttsheet`](packages/spread-sheets-ganttsheet) | Fogli Gantt |
| [`@sheetsmith/spread-sheets-pivot-addon`](packages/spread-sheets-pivot-addon) | Tabelle pivot e pannello campi |
| [`@sheetsmith/spread-sheets-reportsheet-addon`](packages/spread-sheets-reportsheet-addon) | Fogli report |
| [`@sheetsmith/spread-sheets-slicers`](packages/spread-sheets-slicers) | Slicer e timeline |
| [`@sheetsmith/spread-sheets-tablesheet`](packages/spread-sheets-tablesheet) | TableSheet e GC.Data |
| [`@sheetsmith/spread-sheets-designer`](packages/spread-sheets-designer) | Editor con ribbon, pannelli, menu e dialoghi |
| [`@sheetsmith/spread-sheets-designer-react`](packages/spread-sheets-designer-react) | Componente React Designer |
| [`@sheetsmith/spread-sheets-designer-resources-en`](packages/spread-sheets-designer-resources-en) | Risorse inglesi del Designer |
| [`@sheetsmith/spread-sheets-designer-resources-it`](packages/spread-sheets-designer-resources-it) | Risorse italiane del Designer |
| [`@sheetsmith/spread-sheets-resources-it`](packages/spread-sheets-resources-it) | Cultura italiana, stringhe del core e formule localizzate |

## Compilare dai sorgenti

Assicurati di avere Node.js 20.19+ e pnpm 10 (puoi abilitarlo con `corepack enable`). Dopo aver clonato il repository, dalla root:

```bash
pnpm install
pnpm -r build
pnpm -r typecheck
pnpm -r test
pnpm lint
```

La build genera i bundle ESM, CommonJS, UMD, dichiarazioni TypeScript e CSS, e compila anche le app e gli esempi.
I tempi misurati in un'esecuzione reale su un clone fresco (Linux, Node.js 20.20, pnpm 10.34) erano: installazione 7 s
con cache calda, build 188 s, test 85 s e lint 31 s.

Per le prestazioni della libreria, queste sono misure storiche delle build di produzione sulla stessa macchina/browser headless:

| | Sheetsmith | Componente di riferimento (trial) 19.2.5 |
| --- | ---: | ---: |
| Apertura foglio virtuale 1.000.000 × 16.384 | **0,3 ms** | 1.164 ms |
| `setArray` 200.000 × 20 valori | **6,9 s** | 230 s (33x) |
| `setValue` 100k celle (suspendPaint) | **309 ms** | 6.633 ms |
| Scrittura e ricalcolo di 100.000 formule concatenate | **1,1 s** | 8,0 s (7x) |
| 100.000 oggetti `Style` distinti e rendering | **0,6 s** | ~15 s (24x) |
| Scroll di 1.000 righe (p95 per passo) | **19,0 ms** | 34,4 ms |
| Heap JS dopo il benchmark | **131 MiB** | 246 MiB |
| Bundle core (min/gzip) | **559 KiB gz** | 1,86 MiB gz |
| Bundle Designer (min/gzip) | **819 KiB gz** | 1,96 MiB gz |

Il dettaglio dei benchmark è in [PERFORMANCE.md](docs/PERFORMANCE.md), inclusa la verifica dei cicli di creazione e distruzione di Workbook e Designer.

## Sviluppo e manutenzione

- I punti di ingresso dei pacchetti sono in `packages/*/src/index.ts` (o `index.tsx` per React).
- Gli [esempi](examples/) mostrano l'uso con Vite, TypeScript, React, Designer e script tag.
- Le app `apps/compare` e `apps/designer-compare` verificano rendering e comportamento a confronto con il componente di riferimento.

```bash
pnpm coverage:api             # report della superficie API
pnpm setup:compare            # installa Chromium per Playwright
pnpm dropin:check -- --pack     # verifica installazione da tarball
pnpm --filter sheetsmith-example-vite-designer dev
pnpm compare
```

La verifica drop-in avviene su app temporanee installate dai tarball prodotti localmente, senza pubblicare pacchetti.
Vedi [apps/dropin-check](apps/dropin-check/README.md).

### Per agenti AI

Prima di modificare la libreria, leggi [AGENTS.md](AGENTS.md): contiene le convenzioni di sviluppo e le regole dei test.
Consulta [STATUS.md](docs/STATUS.md) per lo stato delle funzionalità.

Licenza [MIT](LICENSE). Progetto indipendente, non affiliato ad alcun fornitore.
