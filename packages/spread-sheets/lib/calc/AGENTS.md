# Motore di calcolo — istruzioni locali

Segui anche [la guida core](../AGENTS.md) e le regole di progetto in
[CLAUDE.md](../../../../CLAUDE.md).

## Mappa del codice

- `lexer.ts`, `parser.ts`, `ast.ts`: grammatica, AST, riferimenti e
  traduzione delle formule. `language-packages.ts`: grammatica localizzata.
- `values.ts`, `errors.ts`, `evaluate.ts`: valori, errori Excel,
  coercizioni e valutazione.
- `engine.ts`, `engine-ast.ts`, `engine-deps.ts`, `engine-eval.ts`,
  `engine-structured.ts`: dipendenze, ricalcolo, nomi, riferimenti
  strutturati e spill. `engine-introspect.ts`: informazioni sulle formule
  e sulle dipendenze.
- `functions/`: built-in per famiglia, registrati da `functions/index.ts`.
  `functions-api.ts`, `api.ts`, `function-catalog.ts`: API, funzioni
  personalizzate e metadati usati anche dai suggerimenti del Designer.
- `../calc.ts` e `../sheet-cells.ts`: integrazione con il modello.

## Playbook

1. Per una nuova funzione, scegli la famiglia esistente, riusa le utility
   di valutazione e inserisci l'implementazione nell'elenco dei built-in
   della famiglia, aggregato da `functions/index.ts`; aggiorna i
   metadati/alias pertinenti.
2. Preserva la semantica Excel (riferimento vs valore, celle vuote, errori,
   array/spill, riferimenti relativi/assoluti e A1/R1C1). Le date seriali
   appartengono al motore e non alla formattazione UI con dayjs (B6).
3. Per cambi a formule o riferimenti aggiorna insieme AST, indici di
   dipendenza e invalidazione; riusa l'AST compilato. Evita scansioni
   globali o ricalcolo completo per modifiche che possono essere incrementali.
4. Verifica casi nominali e limite, modifiche delle celle sorgente,
   ricalcolo sospeso/ripreso e pulizia degli spill se pertinenti.
   Test in `../../test/calc/`, `../../test/calc-oracle-*.test.ts`,
   `../../test/formula-api.test.ts` e `../../test/function-catalog.test.ts`.

Esegui dalla radice i gate core, incluso `test/calc/performance.test.ts`
per modifiche prestazionali. Non modificare oracle, risultati attesi o
soglie per far passare una regressione.
