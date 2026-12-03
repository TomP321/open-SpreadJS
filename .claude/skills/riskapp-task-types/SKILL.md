---
name: riskapp-task-types
description: Use at the START of any non-trivial task in this library, after riskapp-workflow — picks the workflow by task type (new public export, change to an existing export, refactor, bug fix/other) and adds the verification and test expectations of each.
---

# Tipi di task (libreria)

Una libreria non ha fase esplorativa UX: costruisce tooling **affidabile** che più
progetti installano. I workflow cambiano in base a cosa fai al contratto pubblico. In più
vale la definizione di fatto comune di `riskapp-workflow`.

## Test (vitest)

Logica pura (validatori, formatter, parsing) e hook testabili: **scrivi il test nello
stesso task**, un test che fallisce se la logica si rompe. Se il progetto non ha ancora
`vitest`, proponilo allo sviluppatore prima di aggiungerlo. Componenti visivi: verifica
manuale nel playground `src/`. Se un umano modifica codice senza aggiornare i test,
segnalalo: serve un passaggio successivo per riallinearli.

## 1. Nuovo export pubblico

Il contratto deve essere stabile dalla prima pubblicazione: cambiarlo dopo rompe chi
installa. Preferisci la soluzione più semplice (niente generics speculativi né
configurabilità non richiesta); guarda tutti gli export coinvolti prima di condividere
logica interna.

- Itera in `src/` prima di aggiungerlo a `lib/main.ts`: l'API è ergonomica? funziona in
  `StrictMode`? renderizza correttamente?
- Segui `riskapp-structure` e `riskapp-lib-docs` (JSDoc completo, Failure Mode se il
  contratto non è ovvio).
- Voce in `[Unreleased]` → `### Added` (`riskapp-lib-release`).
- Fatto = comune + JSDoc su ogni nuovo export + test della logica pura + nessuna
  astrazione interna senza 2-3 usi reali + verifica nel playground.

## 2. Modifica di un export esistente

Il contratto è **già installato da altri progetti**: il rischio è rompere chi consuma, non
la complessità.

- Cambi non breaking (nuova prop opzionale, nuovo campo di ritorno): estendi senza
  cambiare il comportamento esistente.
- Breaking change (prop rinominata, shape cambiata, export rimosso): dichiaralo, e nel
  CHANGELOG scrivi come adeguare il codice consumer (`riskapp-lib-release`).
- Se l'export è usato da altre librerie interne (composizione), verifica anche quei
  consumer prima di considerare finito.
- Aggiorna JSDoc e `SKILL.md`/Failure Mode toccati.
- Nel messaggio finale e nel CHANGELOG mostra l'interfaccia **prima/dopo** (`riskapp-lib-docs`).
- Fatto = comune + JSDoc aggiornato + breaking dichiarato nel diff e nel CHANGELOG con
  migrazione + verifica nel playground.

## 3. Refactor (nessun cambio di contratto pubblico)

Comportamento pubblico identico; il codice più semplice, non solo diverso.

- `lib/main.ts` invariato (salvo che il task sia cambiare l'API).
- Estrai un componente/hook quando ha più di una responsabilità (`riskapp-components`);
  stile del codice: `riskapp-code-style`. Qui `useCallback`/`useMemo` pesano di più che in
  un'app: ogni re-render inutile lo pagano tutti i progetti che installano la libreria.
- Prima di refactorizzare funzioni pure senza test, aggiungi i test: è la rete di
  sicurezza più economica.
- Non allargare lo scope.
- Di norma nessuna voce in CHANGELOG; sì se c'è un effetto percepibile dal consumer
  (performance misurabile, bundle ridotto) → `### Changed`.
- Fatto = comune + test esistenti verdi + comportamento pubblico identico.

## 4. Bug fix, chore

- Bug su un export pubblico: cerca la causa radice (fix nella funzione condivisa, non nel
  punto del sintomo). Se il bug è documentato come Failure Mode in uno `SKILL.md`,
  aggiornalo insieme al fix.
- Logica pura: scrivi prima il test che riproduce il bug (fallisce prima, passa dopo).
- Bug visibile al consumer → `### Fixed` in `[Unreleased]`.
- Fatto = comune + JSDoc aggiornato se cambia il comportamento.
