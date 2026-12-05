# Test ledger — docsC

## Ripasso aree 19–21

Decisione del supervisore 2026-12-05 01:55: solo traduzione delle attese letterali di documentazione; selettori, numero di test e tutte le altre asserzioni invariati.

- `packages/spread-sheets/test/pivot-enum-contract-docs.test.ts` — publishes all pivot enum docs in their respective namespaces without changing the contract:
  - `date conditions do not have a dedicated evaluator` → `le condizioni sulle date non hanno un valutatore dedicato` (traduzione della stringa JSDoc attesa).
  - `Ratios do not set a percentage format` → `I rapporti non impostano un formato percentuale` (traduzione della stringa JSDoc attesa).
- `packages/spread-sheets/test/calc-contract-docs.test.ts` — publishes calc API documentation without changing the generated contract syntax:
  - `Async scheduling is not implemented` → `la pianificazione asincrona non è disponibile` (traduzione della stringa JSDoc attesa).
  - `Promise callbacks are not awaited` → `Le callback che restituiscono Promise non vengono attese` (traduzione della stringa JSDoc attesa).
  - `partial currently behaves like auto` → `partial attualmente si comporta come auto` (traduzione della stringa JSDoc attesa).
- `packages/spread-sheets/test/report-scenario-contract-docs.test.ts` — publishes report, template and scenario documentation without changing the contract syntax:
  - `worksheet generated from a reusable template` → `foglio generato da un template riutilizzabile` (traduzione della stringa JSDoc attesa).
  - `Layout settings are preserved but report rendering with them is not implemented` → `le impostazioni del layout sono conservate ma la renderizzazione del report che le usa non è implementata` (traduzione della stringa JSDoc attesa).
  - `ScenarioChanging and ScenarioChanged are not emitted` → `ScenarioChanging e ScenarioChanged non sono emessi` (traduzione della stringa JSDoc attesa).

## Ripasso aree 22–23

Decisione del supervisore 2026-12-05 01:55: solo traduzione delle attese letterali di documentazione; selettori, numero di test e tutte le altre asserzioni invariati.

- `packages/spread-sheets/test/print-contract-docs.test.ts` — includes the original print and PDF font declaration documentation without changing types:
  - `hundredths of an inch` → `centesimi di pollice` (traduzione della stringa JSDoc attesa).
  - `Shared TrueType font registry` → `Registro condiviso dei font TrueType` (traduzione della stringa JSDoc attesa).
  - `auto is equivalent to downThenOver` → `auto equivale a downThenOver` (traduzione della stringa JSDoc attesa).
- `packages/spread-sheets/test/sparkline-contract-docs.test.ts` — publishes the original classic and formula sparkline declaration docs without changing types:
  - `Cell-anchored miniature chart` → `Minigrafico ancorato a una cella` (traduzione della stringa JSDoc attesa).
  - `this constructor does not implement image evaluation or painting` → `questo costruttore non implementa il calcolo né il disegno delle immagini` (traduzione della stringa JSDoc attesa).
  - `Formula charts have no shared group bounds` → `I grafici da formula non hanno limiti di gruppo condivisi` (traduzione della stringa JSDoc attesa).

## Ripasso aree 24–25

Decisione del supervisore 2026-12-05 01:55: solo traduzione delle attese letterali di documentazione; selettori, numero di test e tutte le altre asserzioni invariati.

- `packages/spread-sheets/test/datachart-contract-docs.test.ts` — publishes the table-bound chart documentation without changing the contract:
  - `Floating canvas chart backed by a named GC.Data table` → `Grafico flottante su canvas basato su una tabella GC.Data con nome` (traduzione della stringa JSDoc attesa).
  - `other inspector sections and data binding are placeholders` → `le altre sezioni dell'inspector e il binding dei dati sono segnaposto` (traduzione della stringa JSDoc attesa).
  - `line and area marks join points with straight segments` → `nei grafici a linee e ad area i punti sono uniti da segmenti rettilinei` (traduzione della stringa JSDoc attesa).
- `packages/spread-sheets/test/gantt-contract-docs.test.ts` — publishes the Gantt declarations with original documentation and identical types:
  - `first matching override wins` → `prevale la prima eccezione corrispondente` (traduzione della stringa JSDoc attesa).
  - `Viewport scrolling and automatic/range zoom are not implemented` → `Non implementati lo scorrimento del viewport e lo zoom automatico o per intervallo` (traduzione della stringa JSDoc attesa).
  - `topMiddleBottom uses top and bottom` → `topMiddleBottom usa quella superiore e quella inferiore` (traduzione della stringa JSDoc attesa).
