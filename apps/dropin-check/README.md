# dropin-check

Un gate di verifica dei pacchetti `@sheetsmith/*` prima della pubblicazione (TASK 52).
Installa i tarball in applicazioni temporanee sotto i nomi dei pacchetti di riferimento,
compila il codice applicativo, verifica i tipi con `tsc --noEmit` ed esegue le app
in un browser headless. Registra anche i risultati delle app equivalenti con la
versione di prova del componente di riferimento.

## Installazione

Dalla radice del monorepo:

```bash
npm ci
npm run build
npm run setup:compare
```

## Peer dependencies

Le app di esempio installano le dipendenze richieste dai rispettivi pacchetti
(core condiviso, React, ReactDOM, Ant Design e dayjs dove previsti).
Il gate utilizza anche TypeScript, Vite, esbuild e Playwright.

## Quick start

```bash
npm run dropin:check -- --pack
npm run dropin:check
node apps/dropin-check/scripts/dropin-check.mjs --pack --only a-vite-core,e-umd-script
```

Il primo comando prepara tutti i tarball e li verifica; il secondo riutilizza
quelli già presenti in `.probe/t52/tarballs`. Con `--only` puoi selezionare
gli scenari da eseguire. Il gate è opzionale e non fa parte di `npm test`;
il supervisore decide quando eseguirlo.

## Comportamento da conoscere

La prima esecuzione richiede la rete per scaricare da npm le dipendenze delle
app temporanee. La cache npm del gate è in `.probe/t52/npm-cache`. I pacchetti
della libreria provengono sempre dai tarball locali: nulla viene pubblicato.

### Le due modalità di installazione

Per usare la libreria nella tua applicazione, sostituisci il segnaposto con il
nome completo del pacchetto di riferimento già importato nella tua app
(stesso suffisso):

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "npm:@sheetsmith/spread-sheets@^0.1.0"
  }
}
```

npm non accetta un alias `npm:` verso un tarball locale
(`aliases only work for registry deps`, verificato in `.probe/t52/experiments/inst1`).
Il gate utilizza invece una dipendenza `file:`:

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "file:.probe/t52/tarballs/sheetsmith-spread-sheets-0.1.1.tgz"
  }
}
```

La chiave della dipendenza, il contenuto dei pacchetti e i percorsi degli
import sono identici. Il gate verifica tutto tranne la risoluzione dal registry.

### Scenari

Nei percorsi usa sempre il nome effettivamente installato come alias.

| Scenario                                                                                                        | Che cosa verifica                                                                                                                                                                            | Gate           |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `a-vite-core`                                                                                                   | Vite + TypeScript, import namespace del core e CSS del tema                                                                                                                                  | Sì             |
| `b-vite-react`                                                                                                  | `<SpreadSheets><Worksheet><Column/></Worksheet></SpreadSheets>`                                                                                                                              | Sì             |
| `c-vite-designer`                                                                                               | `new GC.Spread.Sheets.Designer.Designer(host)` con import del Designer e delle risorse inglesi                                                                                               | Sì             |
| `d-cjs-node`                                                                                                    | CommonJS: `require()` del core in Node e bundle della stessa entry per il browser                                                                                                            | Sì             |
| `e-umd-script`                                                                                                  | `<script>` con `dist/gc.spread.sheets.all.min.js`, `window.GC` e plugin I/O                                                                                                                  | Sì             |
| `f-umd-react`                                                                                                   | Wrapper React con React e ReactDOM 18 UMD                                                                                                                                                    | Sì             |
| `c-umd-ours`                                                                                                    | Designer tramite script tag (`window.GC`)                                                                                                                                                    | Sì             |
| `g-vite-barcode`                                                                                                | Core e add-on barcode via alias, formula `=BC_QRCODE("x")`                                                                                                                                   | Sì             |
| `h-vite-addons`                                                                                                 | Core e add-on I/O, barcode, charts, shapes, print, pdf, languagepackages, ganttsheet, pivot, reportsheet, slicers e tablesheet; verifica grafici, forme, slicer, pivot e anteprima di stampa | Sì             |
| `g-vite-barcode-official`, `h-vite-addons-official`                                                             | Stesso codice con i pacchetti di riferimento                                                                                                                                                 | Solo confronto |
| `e-umd-official`, `b-vite-react-official`, `f-umd-react-official`, `c-vite-designer-official`, `c-umd-official` | Stessa pagina/app con la versione di prova di riferimento (watermark, senza licenza)                                                                                                         | Solo confronto |

Gli identificatori degli scenari sono quelli dello script, non nomi di pacchetti.
Lo script verifica i dati del foglio, le formule, i grafici, il rendering canvas
e, negli scenari previsti, l'identità del workbook rispetto al core importato
(`GC.Spread.Sheets.findControl`, `instanceof`).
Registra screenshot e percorsi risolti dei pacchetti in
`.probe/t52/screenshots/` e `.probe/t52/dropin-report.json`.

### Soglie del gate

- Le asserzioni sui dati sono esatte (`formulaValue`, `chartCount`,
  `sheetName`, `getText`, `ioMethods`).
- Il runner verifica che il canvas sia disegnato contando i pixel diversi
  dal suo sfondo (`canvasPaintedPixels >= 2000`). Nelle misure storiche
  gli scenari funzionanti riportavano 155.022–167.931 pixel, contro 0 in assenza di disegno.
- Il Designer ha un gate strutturale: almeno un `.gc-designer-container`,
  un canvas, 8 dei 9 tab del ribbon (`File Home Insert Page Layout Formulas
Data Review View Settings`, letti con `innerText`), 100 comandi registrati
  e l'etichetta `Bold` nelle risorse. Il numero di controlli, canvas e comandi
  viene registrato per confronto, non è una soglia di equivalenza visiva.
- Le esecuzioni con i pacchetti di riferimento non sono vincolanti:
  eventuali errori vengono registrati e non fanno fallire il gate.

Non modificare le soglie o le asserzioni per far passare una verifica.
I confronti visivi sono separati, nelle app di confronto del monorepo.

### Differenze e problemi noti

- **GAP-52-1 (risolto):** il Designer importava il core con un nome diverso da
  quello installato dall'app. npm non deduplicava le due istanze
  (`.probe/t52/experiments/inst2`, identità `Workbook` falsa). Il vecchio
  scenario `c-vite-designer-bridged` usava un bridge Vite; ora il Designer usa
  il nome della peer dependency condiviso con l'app, come I/O e wrapper.
  Lo scenario `c-vite-designer` verifica che non esistano due istanze.
- **GAP-52-2 (risolto):** il Designer richiedeva `globalThis.GC` anche con bundler
  e lanciava `GC.Spread.Sheets.Workbook is required before creating a Designer`.
  Non serve più il bridge che esponeva il core come globale.
- **GAP-52-3 (risolto per la libreria):** inizialmente i wrapper React
  pubblicavano solo ESM e CommonJS. Ora esistono anche i bundle script-tag;
  lo scenario `f-umd-react` verifica il wrapper del core.
- **GAP-52-4:** durante le misure iniziali il Designer di riferimento non si
  avviava tramite script tag, nemmeno caricando i 13 add-on corrispondenti
  (errori `reading 'DR'` e `GC.Spread.Sheets.Designer.Designer is not a constructor`).
  Il confronto via bundler `c-vite-designer-official` era funzionante.
  La libreria supporta entrambe le modalità.

Altre osservazioni storiche utili durante il debug:

- Il core di riferimento caricato tramite script tag creava un workbook con zero
  fogli senza un'origine localhost reale. Il runner usa quindi
  `http://127.0.0.1:5189/...` tramite intercettazione `page.route()`:
  nessun server occupa quella porta. Inoltre il core di riferimento richiedeva
  gli add-on charts e shapes per `sheet.charts`, mentre il core della libreria
  include già il rendering dei grafici (`.probe/t52/probe-official-umd*.mjs`).
- Nel confronto con tutti gli add-on (TASK 76, `.probe/t76/bisect*.mjs`), via
  bundler il paginator di riferimento lanciava `…e2 is not a function`,
  `sheet.slicers.add(...)` non registrava slicer e `=BC_QRCODE("Drop In")`
  non restituiva un record barcode (`getValue(...).name` nullo). La formula
  funzionava con il solo add-on barcode e anche con tutti e dodici gli add-on
  in un bundle esbuild semplice: il risultato dipendeva dall'interoperabilità CJS.
  Il namespace `GC.Pivot` (`SubtotalType`) era disponibile soltanto nei bundle
  script-tag di riferimento; l'esempio conserva il subtotale predefinito.
  Questi esiti riguardavano solo il confronto non vincolante. Nello scenario
  con i pacchetti della libreria funzionavano slicer, paginazione (due pagine
  con interruzione di riga manuale) e barcode.

## Sviluppo e manutenzione

Lo script è in [`scripts/dropin-check.mjs`](scripts/dropin-check.mjs);
in `templates/` trovi le fixture delle app. Per le normali verifiche della
libreria usa dalla radice `npm run build`, `npm run typecheck`,
`npm test --workspaces --if-present -- --maxWorkers=4` e `npm run lint`.

### Per agenti AI

Consulta [AGENTS.md](../../AGENTS.md) e [CLAUDE.md](../../CLAUDE.md) per i vincoli
clean-room e di integrità dei test. Questo è un workspace privato, non una libreria
pubblicata: i contratti per i consumer sono nei README e nelle skill dei pacchetti.
