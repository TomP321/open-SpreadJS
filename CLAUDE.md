# CLAUDE.md

@AGENTS.md

Le regole aziendali sono in AGENTS.md. Le regole specifiche di Sheetsmith, riportate di seguito, restano valide secondo le decisioni di applicazione del supervisore in docs/ALIGNMENT-PLAN.md. Questo file conserva lo stato dell’allineamento aziendale; non autorizza l’esecuzione della fase 5.

# Sheetsmith — clean-room, drop-in compatible reimplementation of SpreadJS

Goal: a spreadsheet component that is a **drop-in replacement** for
`@mescius/spread-sheets` (+ `@mescius/spread-sheets-react`) v19.x:
same public API (`GC.Spread.Sheets.*`), same install/usage, same runtime behaviour
and same look & feel — but our own code, written in TypeScript, very fast.

Apps switch to us via npm aliases (migrating default imports to named imports):

```json
"@mescius/spread-sheets": "npm:@sheetsmith/spread-sheets@^0.1.0",
"@mescius/spread-sheets-react": "npm:@sheetsmith/spread-sheets-react@^0.1.0"
```

## Clean-room rules (MANDATORY)

- The API contract is the **public type definitions** of `@mescius/spread-sheets@19.2.6`
  (installed as devDependency in `packages/compat`, resolved from that workspace; file
  `dist/gc.spread.sheets.d.ts`) and the public online
  documentation (https://developer.mescius.com/spreadjs/api/ and /docs/).
- **NEVER open, read, grep, deobfuscate or copy** `*.min.js` files or the `styles/*.css`
  files of the official packages. Never copy their JSDoc comments verbatim. Write your own.
- Visual/behavioural reference = running the official trial package in the `apps/compare`
  page and comparing screenshots/behaviour (black-box only).
- Never commit any file from the official packages.
- Never grep/cat/read inside build outputs that contain official code: `apps/compare/dist`, any `apps/*/dist`, `node_modules`,
  `.vite` caches. Scope searches to `packages/*/src|test` and `apps/*/src|test` (`--exclude-dir=dist --exclude-dir=node_modules`).
- **Never embed pixels/bitmaps captured from the official rendering** (screenshots, canvas readbacks,
  sprites, base64 images, RGB arrays) in our source. Every glyph/icon/arrow is drawn by our own
  code (paths, shapes, gradients). Observing screenshots to measure positions, sizes and colours is fine;
  copying the raster is not.
- Data obtained through the public API (e.g. theme colours read from `toJSON()`) is fine.

## Test integrity (MANDATORY)

- Never make a gate pass by changing what it measures: no filler content added to scenarios to dilute
  pixel ratios, no masking of regions that differ, no loosening thresholds, no deleting/weakening tests.
  Scenario content must exist only to exercise the feature under test.
- Gate or threshold changes are made only by the supervisor. If a gate cannot be met honestly,
  stop and report the remaining diff with evidence instead.

## Architecture

- `packages/spread-sheets` — core, framework-agnostic TypeScript. Canvas rendering.
  Exposes `GC`, `Spread`, `Data`, `Pivot` as named ESM/CommonJS exports, and UMD
  global `window.GC`. Also `styles/gc.spread.sheets.css` + theme CSS files with the same
  file names as the official ones (our own CSS).
- `packages/spread-sheets-react` — `<SpreadSheets>`, `<Worksheet>`, `<Column>` with the
  exact props of the official wrapper (`gc.spread.sheets.react.d.ts`).
- `packages/compat` — type-level conformance tests (our types vs official .d.ts) and the
  API coverage report.
- `apps/playground` — Vite + React dev app.
- `apps/compare` — side-by-side: official trial vs ours, same script, for visual diffing.

## Performance requirements

- Canvas renderer, only visible viewport drawn; dirty-region repaint batched in rAF.
- Sparse storage (row-major Map/chunked arrays), never O(rows*cols) allocation.
  Default sheet is 200 rows x 20 cols but must handle 1,000,000 x 16,384 virtually.
- Prefix-sum / Fenwick structures for row heights / column widths (O(log n) hit-testing).
- `suspendPaint/resumePaint`, `suspendEvent/resumeEvent`, `suspendCalcService/resumeCalcService`
  must actually batch work.
- Formula engine: parse once to AST, dependency graph, incremental recalculation.
- No React re-renders on cell changes: React only hosts the canvas and DOM overlays.

## Engineering rules

- TypeScript strict. npm workspaces. Vitest for unit tests, Playwright for e2e/visual.
- Every public behaviour gets a unit test. Definition of done: run `npm run build`,
  `npm run typecheck`, `npm run lint` and `npm test --workspaces --if-present -- --maxWorkers=4`
  sequentially; all must pass. During alignment, run tests of touched workspaces before
  committing; the supervisor runs the complete gates after integration.
- Keep `docs/STATUS.md` updated: what's done, what's partial, known gaps.
- Do not stub silently: unimplemented API members must exist (for type compatibility)
  and throw/warn `NotImplemented` in dev, recorded in the coverage report.

## Workflow and releases

- One logical sub-task at a time. For change requests, assess requirements, public
  API, consumers and affected tests before implementation; present the impact and
  obtain developer approval (an already authorized alignment item needs no new approval).
- Record consumer-visible changes in `CHANGELOG.md` under `[Unreleased]` (Added,
  Changed, Deprecated, Removed, Fixed) in the same commit. Show interface before/after
  and migration instructions for breaking changes; update `docs/MIGRATION.md` when needed.
  During parallel alignment, track-specific changelog entries are merged by the supervisor.
- Suggest the semver bump; only the developer changes versions, closes Unreleased,
  creates tags/releases or publishes. Keep the public npm registry and `@sheetsmith/*`
  names; `.github/workflows/ci.yml` verifies, it does not publish.
- Use the Sensei commit convention (English, verb first, no prefix) for ordinary work.
  For this alignment only, use the supervisor's explicit `chore(allineamento): <ID> <titolo>` format.

## Istruzioni agentiche per i moduli

Prima di modificare un modulo, leggi anche il suo AGENTS.md locale:

- `packages/spread-sheets/lib/AGENTS.md` (core) e `packages/spread-sheets/lib/calc/AGENTS.md` (calcolo).
- `packages/spread-sheets-designer/lib/AGENTS.md` (Designer).
- `packages/spread-sheets-io/lib/AGENTS.md` (I/O).

Queste guide sono specifiche del progetto e non generate da Sensei. Mantienile
aggiornate quando cambiano responsabilità o contratti interni. Le nove skill
aziendali e AGENTS.md di radice sono sincronizzati con la copia locale Sensei
0.2.0: dopo ogni sync autorizzato confronta i file con `guidelines/_common` e
`guidelines/lib` della versione in uso e verifica che CLAUDE.md e le guide
locali siano preservati. Accesso al registry ancora in attesa di credenziali
(decisione 4); non tentare installazioni non autorizzate.

## Designer-specific clean-room rules

- Contract: the public d.ts of `@mescius/spread-sheets-designer@19.2.6` and `-designer-react` (devDependencies of apps/designer-compare)
  plus the public docs (https://developer.mescius.com/spreadjs/docs/spreadjs-designer-component/ and the API reference).
- Reading runtime STRUCTURE through the public API is allowed and required for compatibility: config/ribbon ids, nesting, command names,
  template names (users customise the designer through these). Do NOT serialise official dialog templates or the default config wholesale
  into our source: write our own templates/config that reproduce the same structure, ids and visible result.
- Icons: never copy official icon images/SVG/CSS sprites (no screenshots crops either). Use an open-source MIT icon set (e.g. @fluentui/svg-icons)
  or draw our own SVGs, matching size and meaning.
- UI strings: `@mescius/spread-sheets-designer-resources-*` are minified files you must NOT read. Transcribe visible labels from the running UI.
- Runtime DOM of the official designer may be inspected (class names, geometry, computed styles) as black-box observation.

<!-- alignment:start -->

## Allineamento a standard aziendale

Piano completo: `docs/ALIGNMENT-PLAN.md`. Branch di lavoro: `chore/allineamento-standard` (base: main 0.1.1, f4a74b1).
Ultimo aggiornamento: 2026-12-05 – Avanzamento: 35/38 item

Legenda: [ ] da fare, [~] in corso, [x] fatto e verificato, [!] bloccato

### Checklist di audit

- [!] @riskapp-it/frontend-sensei presente e aggiornato
- [!] Dipendenze all’ultima versione
- [x] Nessuna vulnerabilità High/Critical in produzione
- [!] Configurazioni verificate (corrette, aggiornate, ottimizzate)
- [x] Skill aziendali presenti nella libreria (9 skill, copia locale Sensei 0.2.0)
- [!] Skill per i consumatori esposte nell’artefatto di build
- [!] Standard aziendali rispettati

### Item del piano

- [x] SENSEI-01 – Acquisire e sincronizzare Sensei (P0)
- [x] SEC-01 – Aggiornare fflate (P2; retry Designer verde, flake noto)
- [x] DEP-01 – Upgrade patch/minor tooling (P1; drop-in verde con cache Chromium locale)
- [x] DEP-02 – Valutare patch del riferimento ufficiale (P2; riferimento 19.2.6, gate verdi)
- [x] DEP-03 – Major @noble/ciphers (P1; cifratura e round-trip IO verdi)
- [x] DEP-08 – Major @noble/hashes (P1; protezione, IO e formati verificati)
- [x] DEP-09 – Major @types/node (P1; tipi 20.19.43 allineati al runtime minimo)
- [!] DEP-04 – Major jsdom (P1; B13: core verde su Node 24 con shim, 12 regressioni DOM nel Designer; rollback integrale a 26.1.0)
- [x] DEP-05 – Major Vitest (P1; 4.1.12 compatibile con Node 20, tutte le suite verdi)
- [x] DEP-06 – Major React (P1; 19.3.1, peer >=18.3.1, consumer 18/19 e StrictMode verdi)
- [x] DEP-07 – Major React DOM (P1; 19.3.1, nessuna dipendenza React duplicata nei consumer; bundle interno Designer rinviato a STD-04)
- [x] DEP-13 – Major @types/react (P1; 19.3.3, fixture JSX/ref verde)
- [x] DEP-14 – Major @types/react-dom (P1; 19.3.0, fixture mount/portal verde)
- [x] DEP-10 – Major tsup (P1; rimosso con CFG-04, esbuild 0.28.2, audit produzione 0 vulnerabilità)
- [x] DEP-11 – Major TypeScript (P1; 6.0.3, B10/B10 bis, build/typecheck/lint e consumer ESM/CJS verdi; 7.0.2 fuori peer)
- [x] DEP-12 – Major Vite (P1; 8.4.1, peer esbuild deduplicato e fixture oracle offline verdi)
- [x] SEC-02 – Bonificare advisory tooling (P1; ws 8.23.1, esbuild Low eliminato da CFG-04, 0 High/Critical; 2 Moderate solo dev documentati in DEP-10)
- [x] STD-01 – Migrare a npm workspaces (P1; npm 10.8.2, lock v3, 28 workspace, gate e pack/consumer verdi)
- [x] CFG-01 – Normalizzare runtime e script (P1; Node 20.19+/22.13+/24+, .nvmrc 20.20.2, cache Firefox configurabile, gate e pack invariati)
- [x] CFG-02 – Correggere baseline e copertura dei controlli (P1; typecheck spec e risorse, test wrapper, teardown Designer e gate verdi)
- [x] CFG-03 – Rendere configurazioni TS e lint condivisibili (P1; base TS e regole ESLint riusabili, fixture indipendenti e 19 pack identici)
- [x] CFG-07 – Integrare tooling e CI standard (P1; CI verifiche npm sequenziali, 19 pack identici, nessuna pubblicazione)
- [x] STD-02 – Riorganizzare lib/main.ts e import locali (P1; 19 pacchetti, export invariati, conteggi test identici)
- [x] STD-03 – Eliminare default export pubblico (P1; 6 default rimossi, ESM/CJS named, namespace e script-tag preservati; suite verdi)
- [x] STD-04 – Allineare stack React, Ant Design e peer (P1; Designer su antd (290 file), peer esterni in ESM/CJS, tipi pubblici senza dipendenza da antd; integrato, gate completi verdi)
- [x] CFG-04 – Migrare bundler a Vite library mode + vite-plugin-dts (P1; 19/19, pack/export invariati salvo chunk interni, build/typecheck/lint e suite verdi)
- [x] CFG-05 – Ottimizzare output, sideEffects e tree shaking (P2; fix gate: ESM non pre-minificato, 19 pack -9,44%, drop-in 5/5 verdi)
- [x] CFG-06 – Ripulire confezionamento e build stale (P2; clean Vite al primo passaggio, 19/19 pack riproducibili, gate verdi)
- [x] STD-05 – Tema e layout da ConfigProvider (P1; palette CSS legacy dismesse, 2527 → 1642 righe; precedenza consumer → setConfigProviderTheme → default antd, API ITheme conservata; gate verdi, eccezioni documentate)
- [x] STD-06 – Rimuovere useEffect (P1; zero effetti nel Designer; 2 useLayoutEffect motivati nei wrapper; integrato, gate verdi)
- [x] STD-07 – Suddividere file monolitici (P1; 3751 file sorgente, 86 sopra ~100 righe: dati/generati e classi pubbliche motivate nei file docs/alignment/*-exceptions.md; integrato, gate verdi)
- [x] STD-08 – Adottare context + hook + componenti (P1; zero classi React, provider/context/hook esportati per wrapper e Designer; integrato, gate verdi)
- [x] STD-09 – Adeguare stile TypeScript e naming (P1; any residui: 4 imposti dal contratto in props.ts + 4 motivati; integrato, gate verdi)
- [x] STD-10 – Allineare date e formattazione (P1; dayjs/Intl nella UI del Designer; motore, seriali e I/O invariati; integrato, gate verdi)
- [~] STD-11 – Documentare e testare export pubblici (P1; criteri in B11; pacchetti non-Designer in corso su align/docs)
- [x] STD-12 – Adeguare workflow/release (P1; Unreleased, migrazioni e DoD documentati, gate verdi)
- [x] AGT-01 – Predisporre istruzioni agentiche (P1; 9 skill Sensei 0.2.0 verificate, 4 AGENTS locali, gate verdi)
- [~] AGT-02 – Pubblicare skill dei consumatori (P1; dopo STD-11, stessa traccia align/docs)

### Come riprendere

Leggi `docs/ALIGNMENT-PLAN.md`, verifica branch e stato reale, parti dal primo item non [x] seguendo l’ordine consigliato **solo dopo autorizzazione alla fase 5**; aggiorna questo blocco e il piano a ogni item chiuso.
<!-- alignment:end -->
