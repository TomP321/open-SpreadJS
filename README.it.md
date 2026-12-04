# OpenSheets

Una reimplementatione clean-room della API pubblica di
un componente commerciale per fogli di calcolo, versione di riferimento 19.2.6 (`GC.Spread.Sheets.*`),
compatibile "drop-in" — codice TypeScript nostro, rendering su canvas, licenza MIT.

Un'applicazione scritta contro il pacchetto di riferimento con suffisso `spread-sheets` passa a OpenSheets cambiando
gli alias di installazione e migrando gli import default (vedi la guida alla migrazione):

Sostituisci ogni segnaposto del nome con il nome completo del pacchetto già importato dall’app (stesso suffisso di OpenSheets); negli esempi usa i nomi effettivamente installati.

```json
{
  "dependencies": {
    "<existing spread-sheets package name>": "npm:@opensheets/spread-sheets@^0.1.0",
    "<existing spread-sheets-react package name>": "npm:@opensheets/spread-sheets-react@^0.1.0",
    "<existing spread-sheets-io package name>": "npm:@opensheets/spread-sheets-io@^0.1.0",
    "<existing spread-sheets-designer package name>": "npm:@opensheets/spread-sheets-designer@^0.1.0",
    "<existing spread-sheets-designer-react package name>": "npm:@opensheets/spread-sheets-designer-react@^0.1.0",
    "<existing spread-sheets-designer-resources-en package name>": "npm:@opensheets/spread-sheets-designer-resources-en@^0.1.0"
  }
}
```

Ogni pacchetto si installa con il nome ufficiale tramite l'alias `npm:`, mantiene lo
stesso namespace `GC` (export nominati ESM e CommonJS, globale
UMD `window.GC`), gli stessi nomi dei file di stile e lo stesso comportamento runtime dove
è implementato (vedi la tabella di stato qui sotto). Questa ricetta è verificata end-to-end
a partire dai tarball impaccati da `npm run dropin:check` (apps/dropin-check).

**Guida completa alla migrazione:** [docs/MIGRATION.md](docs/MIGRATION.md) — il blocco di
alias per tutti i 18 pacchetti (17 alias uno-a-uno + il pacchetto core delle risorse
italiane), note su bundler/CJS/script tag, comportamento del license key, nomi dei CSS dei
temi e le deviazioni note. **App eseguibili:** [`examples/`](examples) (`vite-core`,
`vite-react`, `vite-designer`, `script-tag-umd`).

Richiede Node.js 20.19+ e npm 10.

![Il Designer di examples/vite-designer in esecuzione su OpenSheets](docs/media/designer-demo.gif)


## Uso del core

Nei percorsi, sostituisci `<file-prefix>` con il prefisso del nome effettivo del file nella cartella `dist/` o `styles/` del pacchetto installato; i nomi dei file corrispondono a quelli di riferimento.

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';

const workbook = new GC.Spread.Sheets.Workbook(document.getElementById('sheet')!);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 'Total');
sheet.setValue(0, 1, '=1+2');
```

Il core è indipendente dal framework (rendering puro su canvas; funziona anche headless
in Node per lavoro sui dati). Lo storage rado di righe/colonne con somme parziali di
Fenwick rende economico aprire, scorrere e modificare un foglio virtuale da 1.000.000 x
16.384 — vedi [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## React

```tsx
import { SpreadSheets, Worksheet, Column } from '@opensheets/spread-sheets-react';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';

export default () => (
  <SpreadSheets>
    <Worksheet name="Data">
      <Column width={120} />
    </Worksheet>
  </SpreadSheets>
);
```

`<SpreadSheets>`, `<Worksheet>` e `<Column>` accettano le stesse props del wrapper
ufficiale (contratto `<file-prefix>.sheets.react.d.ts`). React ospita solo il canvas e gli
overlay DOM; le modifiche alle celle non causano mai re-render di React.

## Designer

Con gli alias npm, mantieni i nomi degli import esistenti nell’app; gli esempi usano i nomi OpenSheets:

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.css';
import '@opensheets/spread-sheets/styles/<file-prefix>.sheets.excel2013white.css';
import { Designer } from '@opensheets/spread-sheets-designer';
import '@opensheets/spread-sheets-designer-resources-en';
import '@opensheets/spread-sheets-designer/styles/<file-prefix>.sheets.designer.min.css';

new Designer(document.getElementById('designer-host')!, undefined, undefined, { /* custom spread options */ });
```

Il componente Designer (ribbon, formula bar, barra di stato, pannelli delle proprietà,
dialoghi, menu contestuali, tab contestuali) segue l'API pubblica del designer e la stessa
struttura di personalizzazione di config/comandi/template. Uso con React:
`@opensheets/spread-sheets-designer-react` fornisce il componente `<Designer>` con le props
del wrapper ufficiale (`config`, `initData`, `styleInfo`, `designerInitialized`, ...). Le
stringhe dell'interfaccia vengono da
`@opensheets/spread-sheets-designer-resources-en`; per l'interfaccia in italiano vedere
[docs/MIGRATION.md](docs/MIGRATION.md) § 5 e § 7. Vedi [docs/DESIGNER.md](docs/DESIGNER.md).

## Attivare l'italiano (cultura e formule)

Non esiste un pacchetto italiano ufficiale; OpenSheets lo fornisce lui. Il pacchetto
`@opensheets/spread-sheets-resources-it` (nessun alias necessario: non ha un corrispettivo
ufficiale) registra la cultura `it-it` e la grammatica di calcolo italiana:

```ts
import { GC } from '@opensheets/spread-sheets';
import '@opensheets/spread-sheets-resources-it';         // side effect: registers it-it

GC.Spread.Common.CultureManager.culture('it-it');
const wb = new GC.Spread.Sheets.Workbook(host);
```

Con `it-it` attivo: virgola decimale (`3,5` → 3.5, punto per le migliaia `1.234,5` →
1234.5), valute in `€`, date `dd/MM/yyyy`, barra di stato in italiano (`Somma`, `Conteggio`)
e formule in italiano con `;` come separatore — `=SOMMA(A1;A2)`, `=SE(A1>0;"sì";"no")` —
nella cella, nell'editor e nella formula bar, mentre l'archiviazione resta in inglese
(`toJSON()` e XLSX contengono `=SUM(A1,A2)`), così i file si aprono in Excel in qualsiasi
lingua. Dettagli: [docs/MIGRATION.md](docs/MIGRATION.md) § 7.

## Stato

Superficie API (generata dalle dichiarazioni pubbliche ufficiali, `npm run coverage:api`):
**classi 207/207, metodi/funzioni 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%)**.
La presenza della dichiarazione non è parità comportamentale — la tabella qui sotto indica
cosa è verificato *comportamentalmente*. Dettagli ed evidenze:
[docs/STATUS.md](docs/STATUS.md), [docs/API_COVERAGE.md](docs/API_COVERAGE.md),
[docs/DESIGNER.md](docs/DESIGNER.md), [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

| Modulo | Stato | Note |
| --- | --- | --- |
| Modello Workbook/Worksheet, storage rado | fatto | celle sparse a chunk, dimensioni Fenwick, eventi, undo |
| Rendering canvas + interazione | fatto | pittura solo del viewport, batching rAF, modifica, trascinamento/riempimento, tab |
| Motore di formule (494 funzioni built-in) | fatto | grafo delle dipendenze, ricalcolo incrementale; 1373/1373 casi dell'oracle differenziale |
| Stili e formati numerici | fatto | stili nominati, tutti gli accessor CellRange; tabella di 64 formati verificata vs trial |
| Tabelle, ordina/filtra, formattazione condizionale | fatto | 60 stili tabella built-in, tutti i 20 set di icone disegnati in vettoriale |
| Convalida dati, tipi di cella, commenti, hyperlink, outline | fatto | commenti legacy + threaded parziale |
| Grafici (12 famiglie + DataCharts) | fatto | JSON chartSpace identico byte per byte al trial, pittore su canvas |
| Tabelle pivot (+pannello, slicer, timeline) | fatto | motore + pannello; GETPIVOTDATA, raggruppamenti, viste |
| Sparkline (24 tipi), forme, codici a barre | fatto | payload EAN/UPC/QR decodificati con lettori standard |
| Stampa / PDF | parziale | `savePDF` con sottoinsiemi TrueType incorporati; UI di anteprima di stampa parziale |
| Plugin IO (XLSX/CSV/SSJSON) | parziale | lettura/scrittura XLSX delimitata in entrambe le direzioni vs trial; SJS + cifratura non supportati |
| GC.Data (`TableView`), TableSheet, Gantt, ReportSheet | parziale | vedi le sezioni STATUS.md per modulo |
| Componente Designer | fatto (deviazioni note) | gate di pixel accoppiati vs il Designer ufficiale verdi tranne i residui DPR-2 di copertura del testo documentati (STATUS.md, TASK 57) |
| Wrapper React / Designer React | fatto | stesse props dei wrapper ufficiali |

I membri dichiarati non implementati esistono per compatibilità di tipi e lanciano/avvisano
`NotImplemented` nelle build dev; sono elencati nel report di copertura — nulla è stubbato
silenziosamente.

## Pacchetti

Tutti i pacchetti sono in versione `0.1.0` e si aliasano uno-a-uno (vedi
[docs/MIGRATION.md](docs/MIGRATION.md) § 1 per il blocco completo di alias):

| Nome npm (`@opensheets/…`) | Suffisso del pacchetto di riferimento | Contenuto |
| --- | --- | --- |
| `spread-sheets` | `spread-sheets` | core: modello, storage rado, renderer canvas, motore di formule (494 built-in), eventi, undo |
| `spread-sheets-react` | `spread-sheets-react` | wrapper `<SpreadSheets>`, `<Worksheet>`, `<Column>` (props ufficiali) + UMD script-tag |
| `spread-sheets-io` | `spread-sheets-io` | plugin di import/export XLSX / CSV / SSJSON |
| `spread-sheets-barcode` | `spread-sheets-barcode` | formule `BC_*` per codici a barre + tipi di cella (EAN/UPC/QR/…) |
| `spread-sheets-charts` | `spread-sheets-charts` | superficie dell'add-in dei grafici (anche il core disegna i grafici) |
| `spread-sheets-shapes` | `spread-sheets-shapes` | superficie dell'add-in delle forme (anche il core disegna le forme) |
| `spread-sheets-print` | `spread-sheets-print` | modello di impaginazione/stampa + anteprima |
| `spread-sheets-pdf` | `spread-sheets-pdf` | `savePDF` con sottoinsiemi TrueType incorporati |
| `spread-sheets-languagepackages` | `spread-sheets-languagepackages` | risorse di localizzazione/formule |
| `spread-sheets-ganttsheet` | `spread-sheets-ganttsheet` | add-in del foglio Gantt |
| `spread-sheets-pivot-addon` | `spread-sheets-pivot-addon` | motore pivot + superficie dell'add-in del pannello dei campi |
| `spread-sheets-reportsheet-addon` | `spread-sheets-reportsheet-addon` | add-in del foglio report |
| `spread-sheets-slicers` | `spread-sheets-slicers` | superficie dell'add-in slicer + timeline |
| `spread-sheets-tablesheet` | `spread-sheets-tablesheet` | add-in `GC.Data` TableSheet |
| `spread-sheets-designer` | `spread-sheets-designer` | componente Designer (ribbon, dialoghi, barra di stato, comandi) |
| `spread-sheets-designer-react` | `spread-sheets-designer-react` | wrapper React `<Designer>` (props ufficiali) + UMD script-tag |
| `spread-sheets-designer-resources-en` | `spread-sheets-designer-resources-en` | stringhe UI inglesi (import a effetto collaterale) |
| `spread-sheets-resources-it` | *(nessun pacchetto ufficiale)* | cultura `it-it` + stringhe UI del core italiano (import a effetto collaterale, docs/MIGRATION.md § 7) |

## Prestazioni

Misurato contro il trial ufficiale sulla stessa macchina/browser headless, con le nostre
build `dist` di produzione — tabelle complete in [docs/PERFORMANCE.md](docs/PERFORMANCE.md):

| | @opensheets | trial ufficiale 19.2.5 |
| --- | ---: | ---: |
| Aprire un foglio virtuale 1.000.000 x 16.384 | **0.3 ms** | 1.164 ms |
| `setArray` di 200.000 x 20 valori | **6.9 s** | 230 s (33x) |
| `setValue` di 100k celle (suspendPaint) | **309 ms** | 6.633 ms |
| Scrivere + ricalcolare una catena di formule di profondità 100k | **1.1 s** | 8.0 s (7x) |
| 100k oggetti `Style` tutti distinti + pittura | **0.6 s** | ~15 s (24x) |
| Scorrere 1000 righe (p95 per passo) | **19.0 ms** | 34.4 ms |
| Heap JS dopo l'intero benchmark | **131 MiB** | 246 MiB |
| Bundle core completo (min/gzip) | **559 KiB gz** | 1.86 MiB gz |
| Bundle Designer (min/gzip) | **819 KiB gz** | 1.96 MiB gz |

Storage rado a chunk con somme parziali di Fenwick (hit-testing O(log n)), pittura canvas
solo del viewport batchata in `requestAnimationFrame`, e un servizio di calcolo con grafo
delle dipendenze parseato una sola volta. I cicli di creazione/distruzione di `Workbook` /
`Designer` non perdono nulla (verificato con WeakRef + snapshot dell'heap).

## Browser e piattaforme supportati

Chrome/Edge (Chromium) e Firefox recenti su Windows 10+, macOS 12+ e Linux; Safari 16+. Il
rendering è su canvas HTML5; il componente funziona anche headless in Node.js 20.19+ per
lavoro sui dati. I comportamenti specifici di piattaforma (scorciatoie Ctrl su Windows, Cmd
su macOS, AltGr delle tastiere italiane, scaling 125/150/175 %) sono verificati
comportamentalmente contro il trial con esecuzioni accoppiate (`?platform=win` / `?mac=1` in
`apps/designer-compare`). Su sistemi senza Office le celle usano un sostituto senza-serif a
metriche Calibri (Carlito, MIT) — vedi [docs/MIGRATION.md](docs/MIGRATION.md) § Windows e
utenti italiani.

## Compilare dal codice sorgente

![Compilare OpenSheets da un clone fresco: install, build, test, lint, copertura API](docs/media/build-from-source.gif)

L'animazione è un'esecuzione reale su un clone fresco di questo repository (Linux, Node.js
20.20, pnpm 10.34): `pnpm install` ha richiesto 7 s con lo store caldo, `pnpm build` 188 s,
`pnpm test` 85 s e `pnpm lint` 31 s.

1. **Prerequisiti** — Node.js 20.19+ (20.x), 22.13+ (22.x) oppure 24+; npm 10.8.2 o più recente. Con `nvm use` si usa Node 20.20.2.
2. **Clone** — `git clone "<repository-url>" opensheets && cd opensheets`
3. **Installazione** — `npm ci` installa i 28 progetti del workspace (pacchetti, app, esempi).
4. **Build** — `npm run build` compila ogni pacchetto con tsup (bundle ESM, CommonJS, UMD/script-tag, `.d.ts`,
   CSS dei temi) e le app/esempi con Vite.
5. **Test** — `npm test` esegue le suite Vitest di ogni pacchetto (circa 3.700 test: 2.982 nel core, 351 nel
   Designer, 255 test di conformità dei tipi in `packages/compat`, ...); `npm run lint` esegue ESLint sull'intero workspace.
6. **Copertura API** — `npm run coverage:api` confronta la nostra superficie pubblica con il `<file-prefix>.sheets.d.ts`
   ufficiale (207/207 classi, 1796/1796 metodi, 252/252 enum).
7. **Esegui** — `npm run dev --workspace opensheets-example-vite-designer` (o `vite-core`, `vite-react`) avvia un'app di esempio.
8. **Opzionale: drop-in check** — `npm run setup:compare` scarica Chromium per Playwright, poi
   `npm run dropin:check -- --pack` impacca i pacchetti in tarball, li installa con i nomi dei pacchetti di riferimento
   in app usa-e-getta e verifica che si compilino e rendano.

## Sviluppo

```sh
npm ci
npm run build && npm run typecheck && npm test && npm run lint
npm run coverage:api      # API surface report
npm run dropin:check -- --pack   # install-from-tarball drop-in verification
npm run compare           # playground/compare apps (see apps/*/README)
```

`apps/compare` e `apps/designer-compare` renderanno il trial ufficiale accanto al nostro
nello stesso browser per il confronto pixel/comportamentale black-box; le spec Playwright
in quelle app sono i gate di parità visiva. Entrambe usano per default la cache
`.playwright-browsers` del repository; impostare `PLAYWRIGHT_BROWSERS_PATH` a un percorso
assoluto per usare una cache condivisa. Per installare Firefox per le spec del Designer,
eseguire dalla radice del repository:

```sh
PLAYWRIGHT_BROWSERS_PATH=.playwright-browsers npm exec -- playwright install firefox
```

Le app in `examples/` sono membri del
workspace, quindi `npm run build` le typecheck-a e compila insieme ai pacchetti.

## Come è stato costruito questo progetto

OpenSheets è stato scritto da agenti di programmazione AI sotto la direzione del titolare
del repository. Nessuno ha scritto il codice a mano; l'umano ha fissato obiettivi, priorità e
regole, e ha testato i risultati.

**Supervisore — Claude (Anthropic), eseguito in [Claude Code](https://claude.com/claude-code).** Il supervisore
(attualmente Claude Opus 5.5) non ha mai scritto la massa del codice. Ha:

- suddiviso la roadmap in task (`.supervisor/task-FNN.md`, non in questo repository) con le regole clean-room, i
  file che ogni coder può toccare, i gate di accettazione e il comportamento ufficiale da riprodurre;
- lanciato e sorvegliato i coder, auditato ogni risultato prima di accettarlo (test cancellati o indeboliti,
  cast `as unknown as` non sicuri, binari, qualsiasi cosa assomigliasse a pixel o codice copiato dal prodotto
  ufficiale), riunito il lavoro in un worktree git separato e ri-eseguito ogni gate da solo (`build`,
  `coverage:api`, `typecheck`, `test`, `lint`, `dropin:check`);
- controllato l'interfaccia con i propri occhi tramite [web-vision](https://github.com/TomP321/web-vision) —
  trial ufficiale e OpenSheets fianco a fianco in `apps/designer-compare` — e trasformato le differenze in nuovi task.

Funzionalità di Claude Code che hanno reso tutto questo possibile: lavori shell in background per le esecuzioni
lunghe dei gate, il tool `Monitor` su uno script watcher (coder fermato, inattivo troppo a lungo, round
terminato, memoria bassa), un `/loop` autofrenato con `ScheduleWakeup` come battito cardiaco perché il lavoro
proseguisse giorno e notte, file di memoria persistenti per le regole del progetto e le lezioni imparate,
worktree git per riunioni pulite e il server MCP web-vision per screenshot e azioni nel browser.

**Coder.**

| Quando | Coder | Modello | Dove ha girato |
|---|---|---|---|
| 2026-11-06 → 11-18, in modo discontinuo | [OpenAI Codex CLI](https://github.com/openai/codex) | modelli OpenAI (gpt-6.1-terra nelle esecuzioni successive) | cloud |
| 2026-11-06, brevemente | dsh (DeepSeek harness), headless | DeepSeek flash | cloud |
| 2026-11-08 → oggi, l'unico coder dal 11-18 | [opencode](https://opencode.ai) **v2.1.4**, `opencode run --auto` | **Strata Qwen3.8-Flash-Next** | **locale**, due macchine |

Le due macchine Strata locali:

| | Macchina 1 | Macchina 2 |
|---|---|---|
| Pesi | UD-IQ4_XS v3.1 (4-bit) | GSQ-RCO IQ3_XXS (circa 3-bit) |
| Hardware | 4 × RTX 4060 Ti 16 GB, 118 GB RAM | 1 × RTX 3060 12 GB, 62 GB RAM |
| Motore | Server di inferenza Strata, API OpenAI-compatibile, una sessione (`parallel 1`) | stesso motore, raggiunto tramite un tunnel SSH |
| Contesto | 512k token (524.288) | 512k token (524.288) |
| Decodifica speculativa | Layer draft MTP, 4 token draft | Layer draft MTP |
| Throughput | circa 38–40 token/s | circa 40 token/s |
| Sforzo di ragionamento | medio | basso (i pesi a 3-bit tendevano a sovrapensare) |

**L'harness attorno a opencode.** Ogni macchina esegue una coda (`feature-queue.sh`):

1. Avvia `opencode run --auto` con il file del task come prompt.
2. Termina il round quando il contesto raggiunge circa 360k token o il coder si ferma prima. Impacca quindi un
   checkpoint e avvia un nuovo round con un breve prompt "continua dal checkpoint".
3. Alla fine esegue i gate e committa.

Poiché un `opencode run` ucciso non ferma la sua sessione dentro il servizio `opencode serve` in background, la
coda cancella anche la vecchia sessione (`opencode session delete`). Altrimenti due sessioni condividerebbero un
solo server GPU. I coder hanno usato web-vision dall'interno di opencode, tramite la sua integrazione MCP più un
piccolo plugin di hooks. Così hanno guardato le proprie modifiche all'interfaccia e misurato il Designer ufficiale
come black box.

**Clean room.** Il contratto sono i file pubblici `.d.ts` e la documentazione pubblica. Il trial ufficiale è
stato usato solo come black box, eseguito fianco a fianco in `apps/compare` e `apps/designer-compare`. Nessuno
(né il supervisore né alcun coder) ha aperto il suo JavaScript o CSS minificato, e nessun pixel, icona o file di
stringhe ufficiale è stato copiato. Vedi [Clean-room](#clean-room).

## Clean-room

L'implementazione è stata scritta a partire solo dalle **dichiarazioni di tipi** ufficiali e dalla
documentazione pubblica. I bundle implementativi e i fogli di stile ufficiali non sono mai stati
letti; il trial ufficiale è stato usato puramente come riferimento black-box (screenshot e output
dell'API pubblica). Tutte le icone e i glifi sono disegni vettoriali nostri. Vedi [AGENTS.md](AGENTS.md).

## Licenza

[MIT](LICENSE) — vedi il `LICENSE.md` distribuito con ogni pacchetto. Progetto indipendente, non affiliato ad alcun fornitore.
