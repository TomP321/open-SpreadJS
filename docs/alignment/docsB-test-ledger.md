# Traccia docsB — registro dei test documentali

Autorizzazione del supervisore (2026-12-05 01:55): traduzione delle sole attese testuali dei test `*contract-docs.test.ts`, stesso numero di verifiche e stessi significati. Nessun test comportamentale modificato.

## Ripasso aree 12–14

File (in `packages/spread-sheets/test/`) e test:

- `shape-enum-contract-docs.test.ts` — `publishes shape enum docs only in the intended namespace, without changing enum syntax`
  - `floating pictures use contain for center` → `le immagini flottanti usano contain per center`
  - `shape painting uses one dash pattern for any nonzero code` → `il rendering delle forme usa un unico tratteggio per qualsiasi codice diverso da zero`
- `range-operations-contract-docs.test.ts` — `publishes search, fill and auto-merge docs without changing the contract syntax`
  - `blockRange is not implemented` → `blockRange non è implementato`
  - `Selection policy stored with an auto-merge request` → `Criterio di selezione memorizzato con una richiesta di auto-merge`
- `dom-controls-contract-docs.test.ts` — `publishes DOM controls and qualified host lookups without changing contract syntax`
  - `Finds a workbook by its exact registered host` → `Cerca un workbook per l'esatto elemento host registrato`
  - `Finds a FormulaEditor on the exact host` → `Cerca un FormulaEditor sull'esatto elemento host`
  - `/share this registry without type filtering/g` → `/condividono questo registro senza filtro per tipo/g` (solo testo atteso; regex globale e conteggio di 3 occorrenze invariati).

Motivo comune: mantenere le medesime verifiche sul contenuto dei JSDoc pubblicati dopo la traduzione. Invariati namespace, quantità di documenti, confronto AST, selettori e ogni altra riga.

## Ripasso aree 15–17

File (in `packages/spread-sheets/test/`) e test:

- `slicer-contract-docs.test.ts` — `publishes original slicer class and enum documentation in both qualified namespaces without changing signatures`
  - `Partial implementation: it stores settings but does not bind a filtering` → `Parziale: memorizza le impostazioni ma non associa un modello dati`
  - `distinct values are grouped by display text` → `i valori distinti vengono raggruppati per testo visualizzato`
  - `Case-sensitive workbook registry` → `Registro del workbook degli stili slicer personalizzati, con distinzione tra maiuscole e minuscole`
- `data-contract-docs.test.ts` — `publishes the six GC.Data declaration docs without altering types or the Sheets enum of the same name`
  - `Registry of named data tables` → `Registro delle tabelle dati per nome`
  - `Projection of a table` → `Proiezione di una tabella`
  - `TableSheet hasRowState currently recognizes` → `hasRowState di TableSheet riconosce attualmente`
- `tablesheet-contract-docs.test.ts` — `publishes nine qualified TableSheet-area docs without changing the contract`
  - `Data-backed worksheet tab` → `Scheda del foglio basata sui dati`
  - `DOM field panel` → `Pannello DOM dei campi`
  - `Shared row-action descriptors` → `Descrittori condivisi delle azioni di riga`

Motivo comune: traduzione delle attese documentali autorizzata dal supervisore; namespace, conteggi, confronto AST, selettori e tutte le altre verifiche invariati.

## Ripasso area 18

File (in `packages/spread-sheets/test/`) e test:

- `pivot-class-contract-docs.test.ts` — `publishes the report, merged view namespace, registry, panel, themes and slicer docs without changing types`
  - `Summarizes source records` → `Riepiloga i record sorgente`
  - `Named snapshots` → `Snapshot con nome`
  - `Sheet-scoped registry` → `Registro dei report pivot del singolo foglio`

Motivo: traduzione delle attese documentali autorizzata dal supervisore. Invariati namespace, conteggi, confronto AST, selettori e tutte le altre verifiche.
