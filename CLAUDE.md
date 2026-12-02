# CLAUDE.md

@AGENTS.md

Le regole tecniche e clean-room del progetto sono in AGENTS.md. Questo file conserva lo stato dell’allineamento aziendale; non autorizza l’esecuzione della fase 5.

<!-- alignment:start -->
## Allineamento a standard aziendale

Piano completo: `docs/ALIGNMENT-PLAN.md`. Branch di lavoro: `chore/allineamento-standard` (base: main 0.1.1, f4a74b1).
Ultimo aggiornamento: 2026-12-02 – Avanzamento: 0/38 item

Legenda: [ ] da fare, [~] in corso, [x] fatto e verificato, [!] bloccato

### Checklist di audit
- [!] @riskapp-it/frontend-sensei presente e aggiornato
- [!] Dipendenze all’ultima versione
- [x] Nessuna vulnerabilità High/Critical in produzione
- [!] Configurazioni verificate (corrette, aggiornate, ottimizzate)
- [!] Skill aziendali presenti nella libreria
- [!] Skill per i consumatori esposte nell’artefatto di build
- [!] Standard aziendali rispettati

### Item del piano
- [ ] SENSEI-01 – Acquisire e sincronizzare Sensei (P0)
- [ ] SEC-01 – Aggiornare fflate (P2)
- [ ] DEP-01 – Upgrade patch/minor tooling (P1)
- [ ] DEP-02 – Valutare patch del riferimento ufficiale (P2)
- [ ] DEP-03 – Major @noble/ciphers (P1)
- [ ] DEP-08 – Major @noble/hashes (P1)
- [ ] DEP-09 – Major @types/node (P1)
- [ ] DEP-04 – Major jsdom (P1)
- [ ] DEP-05 – Major Vitest (P1)
- [ ] DEP-06 – Major React (P1)
- [ ] DEP-07 – Major React DOM (P1)
- [ ] DEP-13 – Major @types/react (P1)
- [ ] DEP-14 – Major @types/react-dom (P1)
- [ ] DEP-10 – Major tsup (P1)
- [ ] DEP-11 – Major TypeScript (P1)
- [ ] DEP-12 – Major Vite (P1)
- [ ] SEC-02 – Bonificare advisory tooling (P1)
- [ ] STD-01 – Migrare a npm workspaces (P1)
- [ ] CFG-01 – Normalizzare runtime e script (P1)
- [ ] CFG-02 – Correggere baseline e copertura dei controlli (P1)
- [ ] CFG-03 – Rendere configurazioni TS e lint condivisibili (P1)
- [ ] CFG-07 – Integrare tooling e CI standard (P1)
- [ ] STD-02 – Riorganizzare lib/main.ts e import locali (P1)
- [ ] STD-03 – Eliminare default export pubblico (P1)
- [ ] STD-04 – Allineare stack React, Ant Design e peer (P1)
- [ ] CFG-04 – Migrare bundler a Vite library mode + vite-plugin-dts (P1)
- [ ] CFG-05 – Ottimizzare output, sideEffects e tree shaking (P2)
- [ ] CFG-06 – Ripulire confezionamento e build stale (P2)
- [ ] STD-05 – Tema e layout da ConfigProvider (P1)
- [ ] STD-06 – Rimuovere useEffect (P1)
- [ ] STD-07 – Suddividere file monolitici (P1)
- [ ] STD-08 – Adottare context + hook + componenti (P1)
- [ ] STD-09 – Adeguare stile TypeScript e naming (P1)
- [ ] STD-10 – Allineare date e formattazione (P1)
- [ ] STD-11 – Documentare e testare export pubblici (P1)
- [ ] STD-12 – Adeguare workflow/release (P1)
- [ ] AGT-01 – Predisporre istruzioni agentiche (P1)
- [ ] AGT-02 – Pubblicare skill dei consumatori (P1)

### Come riprendere
Leggi `docs/ALIGNMENT-PLAN.md`, verifica branch e stato reale, parti dal primo item non [x] seguendo l’ordine consigliato **solo dopo autorizzazione alla fase 5**; aggiorna questo blocco e il piano a ogni item chiuso.
<!-- alignment:end -->
