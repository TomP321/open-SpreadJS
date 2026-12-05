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
