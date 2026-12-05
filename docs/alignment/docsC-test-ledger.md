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
