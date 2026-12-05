# Sheetsmith

Una libreria TypeScript per integrare fogli di calcolo nelle tue applicazioni web.
Espone l'API `GC.Spread.Sheets.*` del componente di riferimento (versione 19.2.6),
con un motore di calcolo e un renderer canvas sviluppati in clean-room, con licenza MIT.
Puoi utilizzarla direttamente in TypeScript, in React oppure tramite script tag.

## Caratteristiche principali

- **Fogli di calcolo virtuali**: fino a 1.000.000 di righe e 16.384 colonne, con
  memoria allocata solo per i dati presenti.
- **Motore di formule**: 494 funzioni integrate e ricalcolo incrementale.
- **Interazione**: selezione, modifica, copia/incolla, riempimento, eventi e undo/redo.
- **Designer**: ribbon, barra della formula, barra di stato, pannelli, dialoghi e menu contestuali.
- **Integrazione React**: componenti dichiarativi che ospitano il canvas senza aggiornare React
  a ogni modifica di una cella.
- **Estensioni opzionali**: grafici, pivot, forme, codici a barre, importazione/esportazione,
  stampa e localizzazione, con i limiti descritti più avanti.

## Installazione

Se ti serve solo il core:

```bash
npm install @sheetsmith/spread-sheets
```

Se stai migrando un'applicazione esistente, puoi mantenere i nomi dei pacchetti che
importi già tramite gli alias npm. Nel tuo `package.json`, sostituisci ogni segnaposto
con il nome completo del pacchetto di riferimento avente lo stesso suffisso.

```json
{
  "dependencies": {
    "<spread-sheets esistente>": "npm:@sheetsmith/spread-sheets@^0.1.0",
    "<spread-sheets-react esistente>": "npm:@sheetsmith/spread-sheets-react@^0.1.0",
    "<spread-sheets-io esistente>": "npm:@sheetsmith/spread-sheets-io@^0.1.0",
    "<spread-sheets-designer esistente>": "npm:@sheetsmith/spread-sheets-designer@^0.1.0",
    "<spread-sheets-designer-react esistente>": "npm:@sheetsmith/spread-sheets-designer-react@^0.1.0",
    "<spread-sheets-designer-resources-en esistente>": "npm:@sheetsmith/spread-sheets-designer-resources-en@^0.1.0"
  }
}
```

Installa solo i moduli che ti servono. La [guida alla migrazione](docs/MIGRATION.md)
contiene il blocco completo degli alias, le note per bundler, CommonJS e script tag,
la gestione della chiave di licenza, i temi CSS e le differenze note.
Gli alias sono verificati a partire dai tarball con `npm run dropin:check -- --pack`.

## Peer dependencies

Il core non dipende da React. Gli add-on e i wrapper che accedono al core utilizzano
l'istanza fornita dal progetto che li installa: installa il core con il nome previsto
dalla peer dependency (l'alias di riferimento) e usa sempre quello stesso nome nei tuoi
import. Il wrapper Designer usa allo stesso modo l'istanza condivisa del Designer.

Per Designer e wrapper React assicurati di avere nel tuo progetto anche:

```bash
npm install "react@>=18.3.1" "react-dom@>=18.3.1" "antd@^6.7.2" "dayjs@^1.11.23"
```

Nei bundle ESM/CommonJS queste dipendenze non sono incluse: il tuo progetto porta
le proprie istanze. I controlli React del Designer ereditano il tema del tuo
`ConfigProvider`. La build standalone del Designer per script tag è autosufficiente;
per gli script tag dei wrapper React usa React e ReactDOM 18.3.1 (React 19 non
distribuisce i bundle UMD).

## Quick start

### Core

Crea un elemento `<div id="sheet" style="height: 400px"></div>` nella pagina e inizializza
il workbook:

```ts
import { GC } from '@sheetsmith/spread-sheets';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.css';
import '@sheetsmith/spread-sheets/styles/gc.spread.sheets.excel2013white.css';

const workbook = new GC.Spread.Sheets.Workbook(
  document.getElementById('sheet')!,
);
const sheet = workbook.getActiveSheet();
sheet.setValue(0, 0, 'Totale');
sheet.setFormula(0, 1, '=1+2');
```

Puoi anche creare un workbook senza host DOM per elaborare i dati in Node.
Quando non ti serve più, libera le risorse con `workbook.destroy()`.

### React

Negli esempi che seguono, sostituisci i segnaposto negli import con i nomi degli
alias effettivamente installati (vedi Installazione).

```tsx
import {
  SpreadSheets,
  Worksheet,
  Column,
} from '<spread-sheets-react esistente>';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';

export function Spreadsheet() {
  return (
    <SpreadSheets hostStyle={{ height: 400 }}>
      <Worksheet name="Data">
        <Column width={120} />
      </Worksheet>
    </SpreadSheets>
  );
}
```

`Worksheet` e `Column` configurano il workbook, non sono controlli DOM autonomi.
Per accedere al workbook usa `workbookInitialized` oppure il provider
`SpreadSheetsProvider` con l'hook `useSpreadSheets`.

### Designer

Predisponi un elemento `<div id="designer-host" style="height: 600px"></div>`:

```ts
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';
import { Designer } from '<spread-sheets-designer esistente>';
import '<spread-sheets-designer-resources-en esistente>';
import '<spread-sheets-designer esistente>/styles/gc.spread.sheets.designer.min.css';

const designer = new Designer(document.getElementById('designer-host')!);
```

In React usa invece il componente esposto dal wrapper:

```tsx
import { Designer } from '<spread-sheets-designer-react esistente>';
import '<spread-sheets esistente>/styles/gc.spread.sheets.css';
import '<spread-sheets esistente>/styles/gc.spread.sheets.excel2013white.css';
import '<spread-sheets-designer esistente>/styles/gc.spread.sheets.designer.min.css';
import '<spread-sheets-designer-resources-en esistente>';

export function DesignerScreen() {
  return <Designer styleInfo={{ height: 600 }} />;
}
```

Il wrapper gestisce il ciclo di vita del controllo; puoi usare `config`, `initData`,
`styleInfo` e `designerInitialized`, oppure condividere l'istanza con
`DesignerProvider` e `useDesigner`. Per il Designer non React, chiama
`designer.destroy()` quando hai terminato. Approfondimenti in
[docs/DESIGNER.md](docs/DESIGNER.md) e nella [guida alla migrazione](docs/MIGRATION.md) (§ 5 e § 7)
per la localizzazione dell'interfaccia.

## Comportamento da conoscere

- **Una sola istanza del core**: non installare contemporaneamente il core sotto il
  suo nome npm e sotto il nome di riferimento nella stessa applicazione.
- **Import nominati**: gli export ESM e CommonJS mantengono il namespace `GC`;
  il bundle UMD espone `window.GC`. I nomi dei CSS rimangono invariati.
- **Wrapper funzionali**: le props JSX restano, ma non puoi più costruire i
  wrapper React con `new` o usare un ref alla classe. Accedi all'istanza sottostante
  con i callback di inizializzazione o con gli hook all'interno dei rispettivi provider.
- **Designer**: struttura di configurazione, identificatori dei comandi, nomi dei
  template e comportamento sul workbook restano il contratto; l'aspetto dei controlli
  Ant Design non coincide con quello del componente di riferimento.

#### SBAGLIATO ❌

```ts
import GC from '@sheetsmith/spread-sheets';
```

#### CORRETTO ✅

```ts
import { GC } from '@sheetsmith/spread-sheets';
// oppure: import * as GC from '@sheetsmith/spread-sheets';
```

### Attivare l'italiano (cultura e formule)

Il componente di riferimento non distribuisce un pacchetto italiano per il core.
Installa `@sheetsmith/spread-sheets-resources-it` direttamente (non richiede un
alias proprio), mantenendo il core condiviso con la sua peer dependency:

```bash
npm install "<spread-sheets esistente>@npm:@sheetsmith/spread-sheets@^0.1.0" @sheetsmith/spread-sheets-resources-it
```

L'import delle risorse registra la cultura `it-it` e seleziona la grammatica
di calcolo italiana; seleziona esplicitamente la cultura dell'interfaccia:

```ts
import { GC } from '<spread-sheets esistente>';
import '@sheetsmith/spread-sheets-resources-it'; // registra la cultura it-it

GC.Spread.Common.CultureManager.culture('it-it');
const wb = new GC.Spread.Sheets.Workbook();
```

Con `it-it` attivo: virgola decimale (`3,5` → 3.5, punto per le migliaia `1.234,5` →
1234.5), valute in `€`, date `dd/MM/yyyy`, barra di stato in italiano (`Somma`, `Conteggio`)
e formule in italiano con `;` come separatore — `=SOMMA(A1;A2)`, `=SE(A1>0;"sì";"no")` —
nella cella, nell'editor e nella barra della formula, mentre la memorizzazione resta in inglese
(`toJSON()` e XLSX contengono `=SUM(A1,A2)`), così i file si aprono in Excel in qualsiasi
lingua. Dettagli: [docs/MIGRATION.md](docs/MIGRATION.md) § 7.

### Stato delle funzionalità

Superficie API (misurata rispetto alle dichiarazioni pubbliche di riferimento, `npm run coverage:api`):
**classi 207/207, metodi/funzioni 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%)**.
La presenza di una dichiarazione non garantisce che il comportamento sia equivalente — la tabella qui sotto indica
cosa è verificato _comportamentalmente_. Dettagli ed evidenze:
[docs/STATUS.md](docs/STATUS.md), [docs/API_COVERAGE.md](docs/API_COVERAGE.md),
[docs/DESIGNER.md](docs/DESIGNER.md), [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

| Modulo                                                          | Stato                   | Note                                                                                                                                                                                 |
| --------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Modello Workbook/Worksheet, memorizzazione sparsa               | fatto                   | celle sparse in blocchi, dimensioni Fenwick, eventi, undo                                                                                                                            |
| Rendering canvas + interazione                                  | fatto                   | disegno solo del viewport, batching rAF, modifica, trascinamento/riempimento, tab                                                                                                    |
| Motore di formule (494 funzioni built-in)                       | fatto                   | grafo delle dipendenze, ricalcolo incrementale; 1373/1373 casi dell'oracle differenziale                                                                                             |
| Stili e formati numerici                                        | fatto                   | stili nominati, tutti gli accessor CellRange; tabella di 64 formati verificata rispetto alla versione di prova                                                                       |
| Tabelle, ordinamento e filtri, formattazione condizionale       | fatto                   | 60 stili di tabella integrati, tutti i 20 set di icone disegnati in vettoriale                                                                                                       |
| Convalida dei dati, tipi di cella, commenti, hyperlink, outline | fatto                   | commenti tradizionali e discussioni: supporto parziale                                                                                                                               |
| Grafici (12 famiglie + DataCharts)                              | fatto                   | JSON chartSpace identico byte per byte alla versione di prova, rendering su canvas                                                                                                   |
| Tabelle pivot (+pannello, slicer, timeline)                     | fatto                   | motore + pannello; GETPIVOTDATA, raggruppamenti, viste                                                                                                                               |
| Sparkline (24 tipi), forme, codici a barre                      | fatto                   | payload EAN/UPC/QR decodificati con lettori standard                                                                                                                                 |
| Stampa / PDF                                                    | parziale                | `savePDF` con sottoinsiemi TrueType incorporati; UI di anteprima di stampa parziale                                                                                                  |
| Plugin IO (XLSX/CSV/SSJSON)                                     | parziale                | lettura/scrittura XLSX per le funzionalità implementate in entrambe le direzioni rispetto alla versione di prova; supporto di base SJS e cifratura XLSX per le varianti implementate |
| GC.Data (`TableView`), TableSheet, Gantt, ReportSheet           | parziale                | vedi le sezioni STATUS.md per modulo                                                                                                                                                 |
| Componente Designer                                             | fatto (differenze note) | controlli Ant Design, struttura di config e comandi mantenuta; i confronti visivi precedenti al refactoring riportavano residui DPR-2 di copertura del testo (STATUS.md, TASK 57)    |
| Wrapper React / Designer React                                  | fatto                   | props mantenute; componenti funzionali, provider e hook                                                                                                                              |

I membri non implementati sono dichiarati per compatibilità dei tipi e nelle build
di sviluppo lanciano un errore o emettono un avviso `NotImplemented`; sono elencati nel report di copertura — nessun metodo è sostituito silenziosamente da una funzione vuota.

## Pacchetti

I 19 pacchetti pubblicabili sono in versione `0.1.1`. Quelli con un corrispettivo di riferimento si possono installare tramite alias uno-a-uno (vedi
[docs/MIGRATION.md](docs/MIGRATION.md) § 1 per il blocco completo di alias):

| Nome npm (`@sheetsmith/…`)            | Suffisso del pacchetto di riferimento | Contenuto                                                                                                       |
| ------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `spread-sheets`                       | `spread-sheets`                       | core: modello, memorizzazione sparsa, renderer canvas, motore di formule (494 funzioni integrate), eventi, undo |
| `spread-sheets-react`                 | `spread-sheets-react`                 | wrapper `<SpreadSheets>`, `<Worksheet>`, `<Column>` (props del wrapper di riferimento) + UMD script-tag         |
| `spread-sheets-io`                    | `spread-sheets-io`                    | plugin di import/export XLSX / CSV / SSJSON                                                                     |
| `spread-sheets-barcode`               | `spread-sheets-barcode`               | formule `BC_*` per codici a barre + tipi di cella (EAN/UPC/QR/…)                                                |
| `spread-sheets-charts`                | `spread-sheets-charts`                | superficie dell'add-in dei grafici (anche il core disegna i grafici)                                            |
| `spread-sheets-shapes`                | `spread-sheets-shapes`                | superficie dell'add-in delle forme (anche il core disegna le forme)                                             |
| `spread-sheets-print`                 | `spread-sheets-print`                 | modello di impaginazione/stampa + anteprima                                                                     |
| `spread-sheets-pdf`                   | `spread-sheets-pdf`                   | `savePDF` con sottoinsiemi TrueType incorporati                                                                 |
| `spread-sheets-languagepackages`      | `spread-sheets-languagepackages`      | risorse di localizzazione/formule                                                                               |
| `spread-sheets-ganttsheet`            | `spread-sheets-ganttsheet`            | add-in del foglio Gantt                                                                                         |
| `spread-sheets-pivot-addon`           | `spread-sheets-pivot-addon`           | motore pivot + superficie dell'add-in del pannello dei campi                                                    |
| `spread-sheets-reportsheet-addon`     | `spread-sheets-reportsheet-addon`     | add-in del foglio report                                                                                        |
| `spread-sheets-slicers`               | `spread-sheets-slicers`               | superficie dell'add-in slicer + timeline                                                                        |
| `spread-sheets-tablesheet`            | `spread-sheets-tablesheet`            | add-in `GC.Data` TableSheet                                                                                     |
| `spread-sheets-designer`              | `spread-sheets-designer`              | componente Designer (ribbon, dialoghi, barra di stato, comandi)                                                 |
| `spread-sheets-designer-react`        | `spread-sheets-designer-react`        | wrapper React `<Designer>` (props del wrapper di riferimento) + UMD script-tag                                  |
| `spread-sheets-designer-resources-en` | `spread-sheets-designer-resources-en` | stringhe UI inglesi (import a effetto collaterale)                                                              |
| `spread-sheets-designer-resources-it` | _(nessun corrispettivo)_              | stringhe italiane dell’interfaccia Designer                                                                     |
| `spread-sheets-resources-it`          | _(nessun corrispettivo)_              | cultura `it-it` + stringhe UI del core italiano (import a effetto collaterale, docs/MIGRATION.md § 7)           |

## Prestazioni

Misure storiche, raccolte prima dell’allineamento ad Ant Design e al nuovo bundler, sulla stessa macchina/browser headless con le build di produzione — tabelle complete in [docs/PERFORMANCE.md](docs/PERFORMANCE.md):

|                                                                 |    @sheetsmith | versione di prova di riferimento 19.2.5 |
| --------------------------------------------------------------- | -------------: | --------------------------------------: |
| Aprire un foglio virtuale 1.000.000 x 16.384                    |     **0.3 ms** |                                1.164 ms |
| `setArray` di 200.000 x 20 valori                               |      **6.9 s** |                             230 s (33x) |
| `setValue` di 100k celle (suspendPaint)                         |     **309 ms** |                                6.633 ms |
| Scrivere + ricalcolare una catena di formule di profondità 100k |      **1.1 s** |                              8.0 s (7x) |
| 100k oggetti `Style` tutti distinti + pittura                   |      **0.6 s** |                             ~15 s (24x) |
| Scorrere 1000 righe (p95 per passo)                             |    **19.0 ms** |                                 34.4 ms |
| Heap JS dopo l'intero benchmark                                 |    **131 MiB** |                                 246 MiB |
| Bundle core completo (min/gzip)                                 | **559 KiB gz** |                             1.86 MiB gz |
| Bundle Designer (min/gzip)                                      | **819 KiB gz** |                             1.96 MiB gz |

Memorizzazione sparsa in blocchi con somme parziali di Fenwick (hit-testing O(log n)), disegno su canvas
solo del viewport raggruppato in `requestAnimationFrame`, e un servizio di calcolo con grafo
delle dipendenze analizzato una sola volta. I cicli di creazione/distruzione di `Workbook` /
`Designer` non hanno mostrato perdite di memoria nei benchmark (WeakRef e snapshot dell’heap).

## Browser e piattaforme supportati

Chrome/Edge (Chromium) e Firefox recenti su Windows 10+, macOS 12+ e Linux; Safari 16+. Il
rendering è su canvas HTML5; il core funziona anche senza interfaccia grafica in Node.js 20.19+ per
lavoro sui dati. I comportamenti specifici di piattaforma (scorciatoie Ctrl su Windows, Cmd
su macOS, AltGr delle tastiere italiane, scaling 125/150/175 %) sono verificati
comportamentalmente rispetto alla versione di prova con esecuzioni accoppiate (`?platform=win` / `?mac=1` in
`apps/designer-compare`). Su sistemi senza Office le celle usano un font sans-serif con
metriche compatibili con Calibri (Carlito, MIT) — vedi [docs/MIGRATION.md](docs/MIGRATION.md) § Windows e
utenti italiani.

## Compilare dai sorgenti

1. **Prerequisiti** — Node.js 20.19+ (20.x), 22.13+ (22.x) oppure 24+; npm 10.8.2 o più recente.
   Con `nvm use` usi la versione fissata in `.nvmrc` (20.20.2).
2. **Clone** — `git clone "<repository-url>" sheetsmith && cd sheetsmith`.
3. **Installazione** — `npm ci` collega e installa i 28 workspace (pacchetti, app ed esempi).
4. **Build** — `npm run build` compila i pacchetti con Vite in modalità libreria e
   `vite-plugin-dts` per i tipi (ESM, CommonJS, bundle script-tag, dichiarazioni e temi);
   compila anche app ed esempi con Vite o con lo script dedicato.
5. **Verifiche** — esegui i comandi della sezione successiva.
6. **Prova un esempio** — `npm run dev -w sheetsmith-example-vite-designer`
   (oppure i workspace `sheetsmith-example-vite-core`, `sheetsmith-example-vite-react`).

Una precedente esecuzione su un clone pulito (Linux, Node 20.20, prima della migrazione
da pnpm 10.34 a npm) aveva impiegato 7 s per installare con cache calda, 188 s per
compilare, 85 s per i test e 31 s per il lint. Sono dati storici, non misure
dell'attuale configurazione.

## Sviluppo e manutenzione della libreria

```bash
npm ci
npm run build
npm run typecheck
npm test --workspaces --if-present -- --maxWorkers=4
npm run lint
npm run coverage:api            # report sulla superficie API
```

- `packages/*/lib/main.ts` (o `main.tsx`) è il barrel pubblico di ciascuna libreria;
  il codice in `lib/` è pubblicato tramite le build, i test sono in `test/`.
- `packages/compat` verifica la conformità dei tipi, mentre le suite Vitest dei singoli
  pacchetti verificano i comportamenti.
- `apps/playground` è il playground comune. In `apps/compare` (`npm run compare`) e
  `apps/designer-compare` puoi confrontare i comportamenti con il componente di
  riferimento in modalità black-box; le spec Playwright contengono i gate visuali.
- In [`examples/`](examples) trovi quattro app eseguibili:
  [Vite core](examples/vite-core), [Vite React](examples/vite-react),
  [Vite Designer](examples/vite-designer) e [script tag UMD](examples/script-tag-umd).
  Sono workspace: build e typecheck di root li includono.
- Ogni variazione visibile al consumer va in `[Unreleased]` del [CHANGELOG.md](CHANGELOG.md)
  con prima/dopo e, se breaking, istruzioni di migrazione.

Per verificare anche l'installazione da tarball (gate opzionale):

```bash
npm run setup:compare
npm run dropin:check -- --pack
```

Il comando installa i pacchetti in app temporanee e verifica compilazione, tipi e
comportamento in browser; vedi [apps/dropin-check/README.md](apps/dropin-check/README.md).
La cache di default per i browser è `.playwright-browsers`; usa
`PLAYWRIGHT_BROWSERS_PATH` con un percorso assoluto se vuoi una cache condivisa.
Per le spec del Designer che usano Firefox:

```bash
PLAYWRIGHT_BROWSERS_PATH=.playwright-browsers npm exec -- playwright install firefox
```

### Per agenti AI

- Per chi **consuma** i pacchetti, consulta il README del singolo pacchetto e,
  dove presenti, le skill pubblicate in `node_modules/@sheetsmith/<pacchetto>/skills/`:
  contengono i contratti d'uso e gli errori frequenti.
- Per chi **modifica** il progetto, consulta [AGENTS.md](AGENTS.md), [CLAUDE.md](CLAUDE.md)
  e le guide locali dei moduli. Le convenzioni Sensei in `.claude/skills/riskapp-*`
  sono generate da `@riskapp-it/frontend-sensei`, non modificarle a mano.

## Come è stato costruito questo progetto

Sheetsmith è stato scritto da agenti di programmazione AI sotto la direzione del titolare
del repository. Nessuno ha scritto il codice a mano; l'umano ha fissato obiettivi, priorità e
regole, e ha testato i risultati.

**Supervisore — Claude (Anthropic), eseguito in [Claude Code](https://claude.com/claude-code).** Il supervisore
(Claude Opus 5.5 durante questa fase) non ha mai scritto la massa del codice. Ha:

- suddiviso la roadmap in task (`.supervisor/task-FNN.md`, non in questo repository) con le regole clean-room, i
  file che ogni coder può toccare, i gate di accettazione e il comportamento di riferimento da riprodurre;
- lanciato e sorvegliato i coder, auditato ogni risultato prima di accettarlo (test cancellati o indeboliti,
  cast `as unknown as` non sicuri, binari, qualsiasi cosa assomigliasse a pixel o codice copiato dal componente
  di riferimento), riunito il lavoro in un worktree git separato e ri-eseguito ogni gate da solo (`build`,
  `coverage:api`, `typecheck`, `test`, `lint`, `dropin:check`);
- controllato l'interfaccia con i propri occhi tramite [web-vision](https://github.com/TomP321/web-vision) —
  versione di prova di riferimento e Sheetsmith fianco a fianco in `apps/designer-compare` — e trasformato le differenze in nuovi task.

Funzionalità di Claude Code che hanno reso tutto questo possibile: lavori shell in background per le esecuzioni
lunghe dei gate, il tool `Monitor` su uno script watcher (coder fermato, inattivo troppo a lungo, round
terminato, memoria bassa), un `/loop` autofrenato con `ScheduleWakeup` come battito cardiaco perché il lavoro
proseguisse giorno e notte, file di memoria persistenti per le regole del progetto e le lezioni imparate,
worktree git per integrazioni pulite e il server MCP web-vision per screenshot e azioni nel browser.

**Coder.** (cronologia della fase iniziale)

| Quando                                                         | Coder                                                             | Modello                                                    | Dove ha girato           |
| -------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------ |
| 2026-11-06 → 11-18, in modo discontinuo                        | [OpenAI Codex CLI](https://github.com/openai/codex)               | modelli OpenAI (gpt-6.1-terra nelle esecuzioni successive) | cloud                    |
| 2026-11-06, brevemente                                         | dsh (DeepSeek harness), headless                                  | DeepSeek flash                                             | cloud                    |
| 2026-11-08 → fine della fase iniziale, l'unico coder dal 11-18 | [opencode](https://opencode.ai) **v2.1.4**, `opencode run --auto` | **Strata Qwen3.8-Flash-Next**                              | **locale**, due macchine |

Le due macchine Strata locali:

|                        | Macchina 1                                                                      | Macchina 2                                      |
| ---------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------- |
| Pesi                   | UD-IQ4_XS v3.1 (4-bit)                                                          | GSQ-RCO IQ3_XXS (circa 3-bit)                   |
| Hardware               | 4 × RTX 4060 Ti 16 GB, 118 GB RAM                                               | 1 × RTX 3060 12 GB, 62 GB RAM                   |
| Motore                 | Server di inferenza Strata, API OpenAI-compatibile, una sessione (`parallel 1`) | stesso motore, raggiunto tramite un tunnel SSH  |
| Contesto               | 512k token (524.288)                                                            | 512k token (524.288)                            |
| Decodifica speculativa | Layer draft MTP, 4 token draft                                                  | Layer draft MTP                                 |
| Throughput             | circa 38–40 token/s                                                             | circa 40 token/s                                |
| Sforzo di ragionamento | medio                                                                           | basso (i pesi a 3-bit tendevano a sovrapensare) |

**L'harness attorno a opencode.** Ogni macchina esegue una coda (`feature-queue.sh`):

1. Avvia `opencode run --auto` con il file del task come prompt.
2. Termina il round quando il contesto raggiunge circa 360k token o il coder si ferma prima. Registra quindi un
   checkpoint e avvia un nuovo round con un breve prompt "continua dal checkpoint".
3. Alla fine esegue i gate e committa.

Poiché un `opencode run` ucciso non ferma la sua sessione dentro il servizio `opencode serve` in background, la
coda cancella anche la vecchia sessione (`opencode session delete`). Altrimenti due sessioni condividerebbero un
solo server GPU. I coder hanno usato web-vision dall'interno di opencode, tramite la sua integrazione MCP più un
piccolo plugin di hooks. Così hanno guardato le proprie modifiche all'interfaccia e misurato il Designer di riferimento
come black box.

**Clean room.** Il contratto sono i file pubblici `.d.ts` e la documentazione pubblica. La versione di prova del componente di riferimento è
stata usata solo come black box, eseguita fianco a fianco in `apps/compare` e `apps/designer-compare`. Nessuno
(né il supervisore né alcun coder) ha aperto il suo JavaScript o CSS minificato, e nessun pixel, icona o file di
stringhe ufficiale è stato copiato. Vedi [Clean-room](#clean-room).

## Clean-room

L'implementazione è stata scritta a partire solo dalle **dichiarazioni di tipi** di riferimento e dalla
documentazione pubblica. I bundle implementativi e i fogli di stile del componente di riferimento non sono mai stati
letti; la versione di prova è stata usata soltanto come riferimento black-box (screenshot e output
dell'API pubblica). Tutte le icone e i glifi sono disegni vettoriali nostri. Vedi [AGENTS.md](AGENTS.md).

## Licenza

[MIT](LICENSE) — vedi il `LICENSE.md` distribuito con ogni pacchetto. Progetto indipendente, non affiliato ad alcun fornitore.
