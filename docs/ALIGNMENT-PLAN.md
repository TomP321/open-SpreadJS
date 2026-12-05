# Piano di rientro – Sheetsmith

- Data audit: 2026-12-02
- Branch base: main, rilascio 0.1.1 pubblicato (commit f4a74b1cfc79edc91bea5aa04fa3e8575e806d76)
- Branch di lavoro: chore/allineamento-standard (già attivo; working tree iniziale pulito; niente fetch/push/nuovi branch).
- Versione Sensei: non installata / ultima non verificabile sul registry aziendale; copia locale 0.2.0.

## Sintesi

Audit fasi 1–4, non esecuzione. 38 item: AGT 2, CFG 7, DEP 14, SEC 2, SENSEI 1, STD 12; P0 1, P1 33, P2 4. Il rischio principale è il cambio del contratto: **vince Sensei** rispetto alla compatibilità col componente di riferimento, con breaking e bump major esplicitamente accettati. Nomi @sheetsmith/* invariati, nessun GitHub Packages. Migrazione pnpm → npm workspaces obbligatoria. Nessuna modifica ai gate o al codice nella presente fase. Tutti gli item sono da fare (incluso SENSEI-01, oggi bloccato dal registry).

## Baseline

Ambiente: Node 20.20.2, pnpm 10.34.7, npm 10.8.2. Comandi consecutivi: pnpm run build, pnpm run lint, pnpm run typecheck, pnpm -r --no-bail test -- --maxWorkers=4, pnpm coverage:api. Nessun visual server avviato.

- build=0 (exit code)
- lint=0 (exit code)
- typecheck=0 (exit code)
- test=1 (exit code)
- coverage=0 (exit code)
- designer-retry=0 (exit code)

**Esito consolidato:** build, lint, typecheck e coverage API verdi. Test ricorsivo: 8.377 test passati su 416 file, 1 test/file saltato, 22 workspace riusciti e uno fallito per il flake noto; retry del solo Designer riuscito (125 file, 1.106 test), quindi tutte le suite effettive verificate senza modifiche. Non si considera verde il primo comando ricorsivo in sé. I test visuali Playwright non sono stati avviati (porte riservate).

**build** – estratto finale:

```text
apps/designer-compare build: dist/assets/index-26Ygcdh5.js                             6,427.81 kB │ gzip: 1,957.91 kB
apps/designer-compare build: dist/assets/index-BUcPiJv-.js                             6,778.70 kB │ gzip: 1,950.22 kB
apps/designer-compare build: ✓ built in 1m 47s
apps/designer-compare build: (!) Some chunks are larger than 500 kB after minification. Consider:
apps/designer-compare build: - Using dynamic import() to code-split the application
apps/designer-compare build: - Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
apps/designer-compare build: - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
apps/designer-compare build: Done
```

**lint** – estratto finale:

```text

> sheetsmith@0.1.1 lint /home/ubuntu/HDD/<refactor-clone>
> eslint .

```

**typecheck** – estratto finale:

```text
.../spread-sheets-designer-resources-en typecheck: Done
packages/compat typecheck: Done
.../spread-sheets-designer-resources-it typecheck: Done
apps/compare typecheck: Done
apps/designer-compare typecheck$ tsc -p tsconfig.json
examples/vite-designer typecheck$ tsc --noEmit
examples/vite-designer typecheck: Done
apps/designer-compare typecheck: Done
```

**test** – estratto finale:

```text
packages/compat test:    Duration  5.78s (transform 762ms, setup 0ms, collect 4.35s, tests 5.50s, environment 1ms, prepare 877ms)
apps/compare test:  Test Files  2 passed (2)
apps/compare test:       Tests  4 passed (4)
apps/compare test:    Duration  6.03s (transform 4.56s, setup 0ms, collect 5.36s, tests 876ms, environment 1ms, prepare 369ms)
.../spread-sheets-designer-resources-en test:  Test Files  1 passed (1)
.../spread-sheets-designer-resources-en test:       Tests  2 passed (2)
.../spread-sheets-designer-resources-en test:    Duration  8.19s (transform 5.86s, setup 0ms, collect 7.49s, tests 4ms, environment 0ms, prepare 329ms)
.../spread-sheets-designer-resources-it test:  ✓ test/task122-coverage.test.ts (112 tests) 48ms
.../spread-sheets-designer-resources-it test:  Test Files  3 passed (3)
.../spread-sheets-designer-resources-it test:       Tests  125 passed (125)
.../spread-sheets-designer-resources-it test:    Duration  8.75s (transform 6.41s, setup 0ms, collect 23.28s, tests 378ms, environment 1ms, prepare 621ms)
apps/designer-compare test$ vitest run --passWithNoTests -- --maxWorkers=4
apps/designer-compare test: No test files found, exiting with code 0
 ERR_PNPM_RECURSIVE_FAIL 
 ERROR  @sheetsmith/spread-sheets-designer@0.1.1 test: `vitest run -- --maxWorkers=4`
Summary: 1 fails, 22 passes

/home/ubuntu/HDD/<refactor-clone>/packages/spread-sheets-designer:
 ERROR  @sheetsmith/spread-sheets-designer@0.1.1 test: `vitest run -- --maxWorkers=4`
Exit status 1
```

**coverage** – estratto finale:

```text
> sheetsmith@0.1.1 coverage:api /home/ubuntu/HDD/<refactor-clone>
> pnpm --filter @sheetsmith/compat coverage:api
> @sheetsmith/compat@0.1.1 coverage:api /home/ubuntu/HDD/<refactor-clone>/packages/compat
> tsx scripts/coverage.ts

> @sheetsmith/compat@0.1.1 coverage:api /home/ubuntu/HDD/<refactor-clone>/packages/compat
> tsx scripts/coverage.ts

Classes 207/207 (100.0%); methods 1796/1796 (100.0%); enums 252/252 (100.0%); declarations 1369/1369 (100.0%).
```

**designer-retry** – estratto finale:

```text
 ✓ test/task120-vfs-subtotals.test.ts (2 tests) 4ms
 Test Files  125 passed (125)
      Tests  1106 passed (1106)
   Duration  63.52s (transform 16.10s, setup 0ms, collect 166.20s, tests 14.81s, environment 33.38s, prepare 11.44s)
 Test Files  125 passed (125)
      Tests  1106 passed (1106)
   Start at  22:53:43
   Duration  63.52s (transform 16.10s, setup 0ms, collect 166.20s, tests 14.81s, environment 33.38s, prepare 11.44s)

```

### Esito test per workspace

```text
packages/spread-sheets test:  Test Files  256 passed | 1 skipped (257)
packages/spread-sheets test:       Tests  6768 passed | 1 skipped (6769)
packages/spread-sheets-barcode test:  Test Files  2 passed (2)
packages/spread-sheets-barcode test:       Tests  6 passed (6)
packages/spread-sheets-charts test:  Test Files  1 passed (1)
packages/spread-sheets-charts test:       Tests  4 passed (4)
packages/spread-sheets-ganttsheet test:  Test Files  1 passed (1)
packages/spread-sheets-ganttsheet test:       Tests  4 passed (4)
packages/spread-sheets-pdf test:  Test Files  1 passed (1)
packages/spread-sheets-pdf test:       Tests  4 passed (4)
packages/spread-sheets-languagepackages test:  Test Files  1 passed (1)
packages/spread-sheets-languagepackages test:       Tests  4 passed (4)
packages/spread-sheets-pivot-addon test:  Test Files  1 passed (1)
packages/spread-sheets-pivot-addon test:       Tests  4 passed (4)
packages/spread-sheets-print test:  Test Files  1 passed (1)
packages/spread-sheets-print test:       Tests  4 passed (4)
packages/spread-sheets-io test:  Test Files  10 passed (10)
packages/spread-sheets-io test:       Tests  55 passed (55)
packages/spread-sheets-designer test:  Test Files  125 passed (125)
packages/spread-sheets-designer test:       Tests  1106 passed (1106)
packages/spread-sheets-react test:  Test Files  2 passed (2)
packages/spread-sheets-react test:       Tests  10 passed (10)
packages/spread-sheets-reportsheet-addon test:  Test Files  1 passed (1)
packages/spread-sheets-reportsheet-addon test:       Tests  4 passed (4)
packages/spread-sheets-resources-it test:  Test Files  1 passed (1)
packages/spread-sheets-resources-it test:       Tests  6 passed (6)
packages/spread-sheets-shapes test:  Test Files  1 passed (1)
packages/spread-sheets-shapes test:       Tests  4 passed (4)
packages/spread-sheets-slicers test:  Test Files  1 passed (1)
packages/spread-sheets-slicers test:       Tests  4 passed (4)
packages/spread-sheets-tablesheet test:  Test Files  1 passed (1)
packages/spread-sheets-tablesheet test:       Tests  4 passed (4)
apps/playground test: No test files found, exiting with code 0
packages/spread-sheets-designer-react test: No test files found, exiting with code 0
packages/compat test:  Test Files  4 passed (4)
packages/compat test:       Tests  255 passed (255)
apps/compare test:  Test Files  2 passed (2)
apps/compare test:       Tests  4 passed (4)
.../spread-sheets-designer-resources-en test:  Test Files  1 passed (1)
.../spread-sheets-designer-resources-en test:       Tests  2 passed (2)
.../spread-sheets-designer-resources-it test:  Test Files  3 passed (3)
.../spread-sheets-designer-resources-it test:       Tests  125 passed (125)
apps/designer-compare test: No test files found, exiting with code 0
Summary: 1 fails, 22 passes
```

Prima esecuzione: tutti i test effettivamente eseguiti passano (core 6768, designer 1106). Il ricorsivo esce 1 per il flake noto del Designer: ReferenceError: window is not defined dopo teardown in test/task157-sheet-tabs.test.ts. Core calc/performance.test.ts passato (3/3), nessun retry necessario. Retry isolato del designer con pnpm --filter @sheetsmith/spread-sheets-designer test --maxWorkers=4: exit 0, 125 file e 1.106 test passati. Nessuna modifica ai test. Coverage API misura presenza delle dichiarazioni, non completezza comportamentale.

### Artefatti pubblicabili (byte)

Solo metadati da pack, nessuna lettura di bundle. Per evitare che prepack/postpack modifichino temporaneamente package.json, usare npm pack --dry-run --json --ignore-scripts con cache in /tmp. Il pack misura file, non valida riscrittura workspace dei manifesti. Nessuna app dist ispezionata. 19 pacchetti pubblicabili; compat è private, build di inventario non produce dist.

| Pacchetto                                       | dist byte | tarball byte | unpacked byte | file | skills | target export mancanti |
| ----------------------------------------------- | --------: | -----------: | ------------: | ---: | ------ | ---------------------- |
| @sheetsmith/spread-sheets-barcode               |      5256 |         3482 |         10060 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-charts                |      5042 |         3554 |         10775 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-designer-react        |     11609 |         4646 |         16548 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-designer-resources-en |    371844 |        79496 |        374896 |    8 | no     | —                      |
| @sheetsmith/spread-sheets-designer-resources-it |   1255088 |       291270 |       1259422 |    8 | no     | —                      |
| @sheetsmith/spread-sheets-designer              |  12173243 |      3040176 |      13641123 |   11 | no     | —                      |
| @sheetsmith/spread-sheets-ganttsheet            |      5102 |         3519 |         10872 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-io                    |    846829 |       238550 |        852932 |   10 | no     | —                      |
| @sheetsmith/spread-sheets-languagepackages      |      5234 |         3542 |         11381 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-pdf                   |      5036 |         3531 |         10671 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-pivot-addon           |      5120 |         3573 |         10955 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-print                 |      5044 |         3529 |         10764 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-react                 |     48068 |        10968 |         52733 |    8 | no     | —                      |
| @sheetsmith/spread-sheets-reportsheet-addon     |      5212 |         3528 |         11045 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-resources-it          |     70676 |        18041 |         76223 |    8 | no     | —                      |
| @sheetsmith/spread-sheets-shapes                |      5062 |         3559 |         10803 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-slicers               |      5092 |         3551 |         10843 |    9 | no     | —                      |
| @sheetsmith/spread-sheets-tablesheet            |      5102 |         3534 |         10928 |    9 | no     | —                      |
| @sheetsmith/spread-sheets                       |  12927938 |      3124225 |      12990001 |   23 | no     | —                      |

#### Elenco completo file e byte (pack)

**@sheetsmith/spread-sheets-barcode**: `LICENSE.md` (1080); `README.md` (2160); `dist/<file-prefix>.sheets.barcode.cjs` (1955); `dist/<file-prefix>.sheets.barcode.d.cts` (44); `dist/<file-prefix>.sheets.barcode.d.ts` (44); `dist/<file-prefix>.sheets.barcode.esm.js` (565); `dist/<file-prefix>.sheets.barcode.min.js` (1324); `dist/<file-prefix>.sheets.barcode.umd.js` (1324); `package.json` (1564).

**@sheetsmith/spread-sheets-charts**: `LICENSE.md` (1080); `README.md` (3118); `dist/<file-prefix>.sheets.charts.cjs` (1903); `dist/<file-prefix>.sheets.charts.d.cts` (44); `dist/<file-prefix>.sheets.charts.d.ts` (44); `dist/<file-prefix>.sheets.charts.esm.js` (513); `dist/<file-prefix>.sheets.charts.min.js` (1269); `dist/<file-prefix>.sheets.charts.umd.js` (1269); `package.json` (1535).

**@sheetsmith/spread-sheets-designer-react**: `LICENSE.md` (1080); `README.md` (2008); `dist/<file-prefix>.sheets.designer.react.cjs` (2668); `dist/<file-prefix>.sheets.designer.react.d.cts` (695); `dist/<file-prefix>.sheets.designer.react.d.ts` (695); `dist/<file-prefix>.sheets.designer.react.esm.js` (1003); `dist/<file-prefix>.sheets.designer.react.js` (4253); `dist/<file-prefix>.sheets.designer.react.min.js` (2295); `package.json` (1851).

**@sheetsmith/spread-sheets-designer-resources-en**: `LICENSE.md` (1080); `README.md` (534); `dist/<file-prefix>.sheets.designer.resource.en.min.js` (145); `dist/index.cjs` (1525); `dist/index.d.cts` (184859); `dist/index.d.ts` (184859); `dist/index.js` (456); `package.json` (1438).

**@sheetsmith/spread-sheets-designer-resources-it**: `LICENSE.md` (1080); `README.md` (1816); `dist/<file-prefix>.sheets.designer.resource.it.min.js` (130717); `dist/index.cjs` (159611); `dist/index.d.cts` (403125); `dist/index.d.ts` (403125); `dist/index.js` (158510); `package.json` (1438).

**@sheetsmith/spread-sheets-designer**: `LICENSE.md` (1080); `README.md` (1456); `dist/<file-prefix>.sheets.designer.all.min.js` (4429794); `dist/<file-prefix>.sheets.designer.cjs` (3553815); `dist/<file-prefix>.sheets.designer.d.cts` (318947); `dist/<file-prefix>.sheets.designer.d.ts` (318947); `dist/<file-prefix>.sheets.designer.esm.js` (3551740); `package.json` (1812); `styles/<file-prefix>.sheets.designer.dark.min.css` (487844); `styles/<file-prefix>.sheets.designer.light.min.css` (487844); `styles/<file-prefix>.sheets.designer.min.css` (487844).

**@sheetsmith/spread-sheets-ganttsheet**: `LICENSE.md` (1080); `README.md` (3105); `dist/<file-prefix>.sheets.ganttsheet.cjs` (1916); `dist/<file-prefix>.sheets.ganttsheet.d.cts` (44); `dist/<file-prefix>.sheets.ganttsheet.d.ts` (44); `dist/<file-prefix>.sheets.ganttsheet.esm.js` (526); `dist/<file-prefix>.sheets.ganttsheet.min.js` (1286); `dist/<file-prefix>.sheets.ganttsheet.umd.js` (1286); `package.json` (1585).

**@sheetsmith/spread-sheets-io**: `LICENSE.md` (1080); `README.md` (2156); `THIRD_PARTY_NOTICES.md` (1134); `dist/<file-prefix>.sheets.io.cjs` (176885); `dist/<file-prefix>.sheets.io.d.cts` (44); `dist/<file-prefix>.sheets.io.d.ts` (44); `dist/<file-prefix>.sheets.io.esm.js` (175140); `dist/<file-prefix>.sheets.io.min.js` (247358); `dist/<file-prefix>.sheets.io.umd.js` (247358); `package.json` (1733).

**@sheetsmith/spread-sheets-languagepackages**: `LICENSE.md` (1080); `README.md` (3344); `dist/<file-prefix>.calcengine.languagepackages.cjs` (1946); `dist/<file-prefix>.calcengine.languagepackages.d.cts` (44); `dist/<file-prefix>.calcengine.languagepackages.d.ts` (44); `dist/<file-prefix>.calcengine.languagepackages.esm.js` (556); `dist/<file-prefix>.calcengine.languagepackages.min.js` (1322); `dist/<file-prefix>.calcengine.languagepackages.umd.js` (1322); `package.json` (1723).

**@sheetsmith/spread-sheets-pdf**: `LICENSE.md` (1080); `README.md` (3051); `dist/<file-prefix>.sheets.pdf.cjs` (1903); `dist/<file-prefix>.sheets.pdf.d.cts` (44); `dist/<file-prefix>.sheets.pdf.d.ts` (44); `dist/<file-prefix>.sheets.pdf.esm.js` (513); `dist/<file-prefix>.sheets.pdf.min.js` (1266); `dist/<file-prefix>.sheets.pdf.umd.js` (1266); `package.json` (1504).

**@sheetsmith/spread-sheets-pivot-addon**: `LICENSE.md` (1080); `README.md` (3161); `dist/<file-prefix>.pivot.pivottables.cjs` (1920); `dist/<file-prefix>.pivot.pivottables.d.cts` (44); `dist/<file-prefix>.pivot.pivottables.d.ts` (44); `dist/<file-prefix>.pivot.pivottables.esm.js` (530); `dist/<file-prefix>.pivot.pivottables.min.js` (1291); `dist/<file-prefix>.pivot.pivottables.umd.js` (1291); `package.json` (1594).

**@sheetsmith/spread-sheets-print**: `LICENSE.md` (1080); `README.md` (3117); `dist/<file-prefix>.sheets.print.cjs` (1904); `dist/<file-prefix>.sheets.print.d.cts` (44); `dist/<file-prefix>.sheets.print.d.ts` (44); `dist/<file-prefix>.sheets.print.esm.js` (514); `dist/<file-prefix>.sheets.print.min.js` (1269); `dist/<file-prefix>.sheets.print.umd.js` (1269); `package.json` (1523).

**@sheetsmith/spread-sheets-react**: `LICENSE.md` (1080); `README.md` (2080); `dist/<file-prefix>.sheets.react.min.js` (7216); `dist/index.cjs` (10630); `dist/index.d.cts` (10721); `dist/index.d.ts` (10721); `dist/index.js` (8780); `package.json` (1505).

**@sheetsmith/spread-sheets-reportsheet-addon**: `LICENSE.md` (1080); `README.md` (3127); `dist/<file-prefix>.report.reportsheet.cjs` (1940); `dist/<file-prefix>.report.reportsheet.d.cts` (44); `dist/<file-prefix>.report.reportsheet.d.ts` (44); `dist/<file-prefix>.report.reportsheet.esm.js` (550); `dist/<file-prefix>.report.reportsheet.min.js` (1317); `dist/<file-prefix>.report.reportsheet.umd.js` (1317); `package.json` (1626).

**@sheetsmith/spread-sheets-resources-it**: `LICENSE.md` (1080); `README.md` (2956); `dist/<file-prefix>.sheets.resources.it.min.js` (19618); `dist/index.cjs` (25597); `dist/index.d.cts` (836); `dist/index.d.ts` (836); `dist/index.js` (23789); `package.json` (1511).

**@sheetsmith/spread-sheets-shapes**: `LICENSE.md` (1080); `README.md` (3116); `dist/<file-prefix>.sheets.shapes.cjs` (1908); `dist/<file-prefix>.sheets.shapes.d.cts` (44); `dist/<file-prefix>.sheets.shapes.d.ts` (44); `dist/<file-prefix>.sheets.shapes.esm.js` (518); `dist/<file-prefix>.sheets.shapes.min.js` (1274); `dist/<file-prefix>.sheets.shapes.umd.js` (1274); `package.json` (1545).

**@sheetsmith/spread-sheets-slicers**: `LICENSE.md` (1080); `README.md` (3120); `dist/<file-prefix>.sheets.slicers.cjs` (1915); `dist/<file-prefix>.sheets.slicers.d.cts` (44); `dist/<file-prefix>.sheets.slicers.d.ts` (44); `dist/<file-prefix>.sheets.slicers.esm.js` (525); `dist/<file-prefix>.sheets.slicers.min.js` (1282); `dist/<file-prefix>.sheets.slicers.umd.js` (1282); `package.json` (1551).

**@sheetsmith/spread-sheets-tablesheet**: `LICENSE.md` (1080); `README.md` (3154); `dist/<file-prefix>.sheets.tablesheet.cjs` (1916); `dist/<file-prefix>.sheets.tablesheet.d.cts` (44); `dist/<file-prefix>.sheets.tablesheet.d.ts` (44); `dist/<file-prefix>.sheets.tablesheet.esm.js` (526); `dist/<file-prefix>.sheets.tablesheet.min.js` (1286); `dist/<file-prefix>.sheets.tablesheet.umd.js` (1286); `package.json` (1592).

**@sheetsmith/spread-sheets**: `CARLITO-OFL.txt` (4424); `LICENSE.md` (1080); `README.md` (1525); `THIRD_PARTY_NOTICES.md` (2643); `dist/chunk-BKJ7CGTG.esm.js` (191); `dist/<file-prefix>.sheets.all.min.js` (2617530); `dist/<file-prefix>.sheets.cjs` (4464125); `dist/<file-prefix>.sheets.d.cts` (548970); `dist/<file-prefix>.sheets.d.ts` (549079); `dist/<file-prefix>.sheets.esm.js` (4238309); `dist/<file-prefix>.sheets.internals.cjs` (137923); `dist/<file-prefix>.sheets.internals.d.cts` (5775); `dist/<file-prefix>.sheets.internals.d.ts` (5775); `dist/<file-prefix>.sheets.internals.js` (136917); `dist/web-fonts-data-OXRH74Q3.esm.js` (223344); `package.json` (2076); `styles/<file-prefix>.sheets.css` (49793); `styles/<file-prefix>.sheets.excel2013darkGray.css` (87); `styles/<file-prefix>.sheets.excel2013lightGray.css` (87); `styles/<file-prefix>.sheets.excel2013white.css` (87); `styles/<file-prefix>.sheets.excel2016black.css` (87); `styles/<file-prefix>.sheets.excel2016colorful.css` (87); `styles/<file-prefix>.sheets.excel2016darkGray.css` (87).

## Esito audit

| Area               | Esito    | Nota                                                                        |
| ------------------ | -------- | --------------------------------------------------------------------------- |
| 2.1 Sensei         | KO       | Non installato, fonte locale 0.2.0, latest privato non verificato           |
| 2.2 dipendenze     | KO       | Tabelle sotto; upgrade major separati                                       |
| 2.2 sicurezza prod | OK       | Zero High/Critical; un moderate                                             |
| 2.3 agentico       | KO       | AGENTS presente, CLAUDE creato in fase 4, skill aziendali/consumer mancanti |
| 2.4 standard       | KO       | Conflitti strutturali e contrattuali, vedi matrice                          |
| 2.5 config         | parziale | Tooling proprio, baseline e inventario; template aziendale non disponibile  |

### Fonte effettiva degli standard

Letti README, AGENTS del repo, guidelines/_common e guidelines/lib (nove skill: workflow, commits, code-style, components, structure, theme, lib-docs, lib-release, task-types; quattro comuni più cinque lib). CLI copia _common poi lib, sovrascrive AGENTS e .claude/skills; CLAUDE non toccato, importa @AGENTS.md. Il package.json esporta bin e files bin/guidelines/CHANGELOG, nessun preset tsconfig/eslint/vite: tooling appartiene a create-riskapp-app. Non inventare extends. Scope aziendale e pubblicazione GitHub Packages sono eccezioni esplicitamente decise.

### Dipendenze – evidenza registry

pnpm outdated -r --format json (exit 1: aggiornamenti disponibili); npm view <pkg> version con cache /tmp per ogni voce. Dopo migrazione: npm outdated --json e npm audit --omit=dev --json.

| Pacchetto                                         | Current | Wanted  | Latest  | Salto       |
| ------------------------------------------------- | ------- | ------- | ------- | ----------- |
| riferimento `spread-sheets`                       | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-barcode`               | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-charts`                | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-datacharts-addon`      | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-designer`              | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-designer-react`        | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-designer-resources-en` | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-ganttsheet`            | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-io`                    | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-languagepackages`      | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-pdf`                   | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-pivot-addon`           | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-print`                 | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-react`                 | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-reportsheet-addon`     | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-shapes`                | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-slicers`               | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| riferimento `spread-sheets-tablesheet`            | 19.2.5  | 19.2.5  | 19.2.6  | patch/minor |
| @noble/ciphers                                    | 1.3.0   | 1.3.0   | 2.4.0   | major       |
| @noble/hashes                                     | 1.8.0   | 1.8.0   | 2.4.0   | major       |
| @playwright/test                                  | 1.65.0  | 1.65.0  | 1.65.2  | patch/minor |
| @types/node                                       | 22.20.5 | 22.20.5 | 26.6.11 | major       |
| @types/react                                      | 18.3.31 | 18.3.31 | 19.3.3  | major       |
| @types/react-dom                                  | 18.3.7  | 18.3.7  | 19.3.0  | major       |
| eslint                                            | 10.14.0 | 10.14.0 | 10.16.0 | patch/minor |
| fflate                                            | 0.8.2   | 0.8.2   | 0.8.3   | patch/minor |
| jsdom                                             | 26.1.0  | 26.1.0  | 31.0.1  | major       |
| react                                             | 18.3.1  | 18.3.1  | 19.3.1  | major       |
| react-dom                                         | 18.3.1  | 18.3.1  | 19.3.1  | major       |
| tsup                                              | 8.5.1   | 8.5.1   | 9.0.0   | major       |
| typescript                                        | 5.9.3   | 5.9.3   | 7.0.2   | major       |
| typescript-eslint                                 | 8.72.1  | 8.72.1  | 8.74.0  | patch/minor |
| vite                                              | 6.4.5   | 6.4.5   | 8.4.1   | major       |
| vitest                                            | 3.2.7   | 3.2.7   | 5.1.2   | major       |

Peer: pacchetti di riferimento = * nei plugin (troppo permissivo, da restringere a range testato); React/DOM >=16.8 nei wrapper ma dev 18.3.1, designer e designer-react dependencies ^18.3.1 (duplicazione); antd/dayjs mancanti. Compat e compare pin 19.2.5 intenzionale.

### Sicurezza

pnpm audit --prod --json exit 1: 50 dipendenze, 1 moderate, 0 high, 0 critical, 0 low. pnpm audit --json: 408, 1 low, 6 moderate, 1 high, 3 critical. Catene in JSON e pnpm why -r; fflate e vitest diretti, gli altri advisory sono transitivi (il primo nodo dopo il workspace identifica la dipendenza diretta); advisories dev non bloccanti; nessun test di exploit.

| Pacchetto      | Severità | Advisory            | Catena                            | Fix indicato |
| -------------- | -------- | ------------------- | --------------------------------- | ------------ |
| esbuild        | low      | GHSA-g7r4-m6w7-qqqr | .>tsup>esbuild                    | >=0.28.1     |
| fflate         | moderate | GHSA-px8p-9vwx-vf98 | packages__spread-sheets-io>fflate | >=0.8.3      |
| vitest         | moderate | GHSA-82fw-gwwq-j7x9 | .>vitest                          | >=4.1.11     |
| @vitest/mocker | moderate | GHSA-82fw-gwwq-j7x9 | .>vitest>@vitest/mocker           | >=4.1.11     |
| tinypool       | critical | GHSA-5gmw-xhrv-c9v3 | .>vitest>tinypool                 | >=2.1.1      |
| tinypool       | critical | GHSA-85c8-ppgw-ccpr | .>vitest>tinypool                 | >=2.1.2      |
| @vitest/mocker | moderate | GHSA-qxg6-89mg-rqv8 | .>vitest>@vitest/mocker           | >=4.1.12     |
| minimatch      | moderate | GHSA-g3hv-75wg-m249 | .>eslint>minimatch                | >=11.0.1     |
| cross-spawn    | critical | GHSA-ghv9-86vm-4v8m | .>eslint>cross-spawn              | >=7.1.0      |
| ws             | high     | GHSA-37g9-w4hg-h9qr | .>jsdom>ws                        | >=8.23.0     |
| minimatch      | moderate | GHSA-c859-jr93-m5j4 | .>eslint>minimatch                | >=11.0.8     |

### Matrice standard (guide lib + common)

| Regola                                                                                                   | Esito                           | Evidenza / item                                                                                   |
| -------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------- |
| Stack Vite/React/TS/vite-plugin-dts e peer                                                               | violata in parte                | TS presente; tsup e peer mancanti: CFG-04, STD-04                                                 |
| lib / src, barrel, named export, estensioni, export type                                                 | violata                         | src/index, default GC, STD-02/03                                                                  |
| Tema ereditato, token, slot/render                                                                       | violata                         | designer theme-default.ts, STD-05                                                                 |
| FC e props, Ant Design, responsabilità singola, map, composizione, prop drilling, compound per necessità | violata                         | wrapper classi e designer app.tsx:25/33 funzioni con props inline, markup div a :51/54, STD-04/08 |
| Layout scalabile, tabelle useXxxTableColumns, modali/drawer destroyOnHidden                              | parziale / da verificare per UI | STD-05/08; canvas non è tabella antd equivalente                                                  |
| Context + hook + provider, hook pubblico ristretto, privato completo, generics e IoC ove applicabile     | violata in parte                | API imperativa GC, Designer store.ts già parzialmente conforme ma interno, STD-08                 |
| any/as, interface/type, 100 righe, ternari, switch, naming, memo                                         | violata in parte                | props.ts, file monolitici; resto review per modulo STD-07/09                                      |
| useEffect                                                                                                | violata                         | Designer ribbon e app STD-06                                                                      |
| Date/valute dayjs/Intl/antd/taco                                                                         | parziale / conflitto            | motore Excel calc/values.ts:231 serialToDate(): Date; STD-10                                      |
| Vitest logica pura, hook, playground/StrictMode                                                          | parziale                        | test diffusi, wrapper designer passWithNoTests, CFG-02/STD-11                                     |
| JSDoc ogni export, README esempi, Failure Modes, AGENTS locali                                           | parziale                        | README e AGENTS root presenti, AGT-01/02, STD-11                                                  |
| CHANGELOG Unreleased, prima/dopo, semver e release developer                                             | parziale                        | changelog presente senza Unreleased, STD-12                                                       |
| Workflow un task, impact prima CR, DoD lint/build, CLAUDE; commit inglesi                                | parziale                        | AGENTS test/typecheck, CLAUDE mancante prima audit; STD-12                                        |
| Scope @riskapp-it e GitHub packages                                                                      | non applicabile per decisione   | @sheetsmith/* invariato                                                                           |
| Peer altre lib @riskapp-it                                                                               | non applicabile attualmente     | nessuna dipendenza runtime RiskApp                                                                |
| Flat vs feature-based                                                                                    | convenzione                     | preservare sotto-domini complessi, STD-02                                                         |

## Inventario configurazioni

| File                                                                                                         | Stato                              | Item              |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------- | ----------------- |
| `.editorconfig`                                                                                              | OK                                 | —                 |
| `.gitignore`                                                                                                 | OK                                 | —                 |
| `.npmrc`                                                                                                     | da migrare                         | STD-01            |
| `apps/compare/package.json`                                                                                  | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/compare/playwright.config.ts`                                                                          | ottimizzabile                      | CFG-01            |
| `apps/compare/tsconfig.json`                                                                                 | ottimizzabile                      | CFG-03            |
| `apps/compare/vite.config.ts`                                                                                | OK / alias intenzionali            | DEP-12            |
| `apps/compare/vitest.config.ts`                                                                              | OK / aggiornare major              | DEP-05            |
| `apps/designer-compare/package.json`                                                                         | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/designer-compare/playwright.config.ts`                                                                 | ottimizzabile                      | CFG-01            |
| `apps/designer-compare/tsconfig.json`                                                                        | ottimizzabile                      | CFG-03            |
| `apps/designer-compare/vite.config.ts`                                                                       | OK / alias intenzionali            | DEP-12            |
| `apps/designer-compare/vitest.config.ts`                                                                     | OK / aggiornare major              | DEP-05            |
| `apps/dropin-check/package.json`                                                                             | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/a-vite-core/package.json`                                                       | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/a-vite-core/tsconfig.json`                                                      | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/b-vite-react/package.json`                                                      | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/b-vite-react/tsconfig.json`                                                     | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/c-vite-designer/package.json`                                                   | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/c-vite-designer/tsconfig.json`                                                  | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/d-cjs-node/package.json`                                                        | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/d-cjs-node/tsconfig.json`                                                       | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/e-umd-script/package.json`                                                      | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/f-umd-react/package.json`                                                       | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/g-vite-barcode/package.json`                                                    | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/g-vite-barcode/tsconfig.json`                                                   | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/h-vite-addons/package.json`                                                     | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/h-vite-addons/tsconfig.json`                                                    | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/z-official-addons/package.json`                                                 | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/z-official-addons/tsconfig.json`                                                | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/z-official-barcode/package.json`                                                | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/z-official-barcode/tsconfig.json`                                               | ottimizzabile                      | CFG-03            |
| `apps/dropin-check/templates/z-official-designer/package.json`                                               | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/z-official-react-umd/package.json`                                              | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/dropin-check/templates/z-official-react/package.json`                                                  | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/playground/package.json`                                                                               | ottimizzabile                      | STD-01, CFG-05/06 |
| `apps/playground/tsconfig.json`                                                                              | ottimizzabile                      | CFG-03            |
| `eslint.config.mjs`                                                                                          | flat OK, esclusioni da riesaminare | CFG-02/03         |
| `examples/script-tag-umd/package.json`                                                                       | ottimizzabile                      | STD-01, CFG-05/06 |
| `examples/vite-core/package.json`                                                                            | ottimizzabile                      | STD-01, CFG-05/06 |
| `examples/vite-core/tsconfig.json`                                                                           | ottimizzabile                      | CFG-03            |
| `examples/vite-designer/package.json`                                                                        | ottimizzabile                      | STD-01, CFG-05/06 |
| `examples/vite-designer/tsconfig.json`                                                                       | ottimizzabile                      | CFG-03            |
| `examples/vite-react/package.json`                                                                           | ottimizzabile                      | STD-01, CFG-05/06 |
| `examples/vite-react/tsconfig.json`                                                                          | ottimizzabile                      | CFG-03            |
| `package.json`                                                                                               | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/compat/package.json`                                                                               | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/compat/tsconfig.json`                                                                              | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-barcode/package.json`                                                                | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-barcode/tsconfig.json`                                                               | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-barcode/tsup.config.ts`                                                              | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-charts/package.json`                                                                 | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-charts/tsconfig.json`                                                                | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-charts/tsup.config.ts`                                                               | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-designer-react/package.json`                                                         | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-designer-react/tsconfig.json`                                                        | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-designer-react/tsup.config.ts`                                                       | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-designer-resources-en/package.json`                                                  | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-designer-resources-en/tsconfig.json`                                                 | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-designer-resources-en/tsup.config.ts`                                                | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-designer-resources-en/vitest.config.ts`                                              | OK / aggiornare major              | DEP-05            |
| `packages/spread-sheets-designer-resources-it/package.json`                                                  | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-designer-resources-it/tsconfig.json`                                                 | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-designer-resources-it/tsup.config.ts`                                                | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-designer-resources-it/vitest.config.ts`                                              | OK / aggiornare major              | DEP-05            |
| `packages/spread-sheets-designer/package.json`                                                               | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-designer/tsconfig.json`                                                              | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-designer/tsup.config.ts`                                                             | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-designer/vitest.config.ts`                                                           | OK / aggiornare major              | DEP-05            |
| `packages/spread-sheets-ganttsheet/package.json`                                                             | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-ganttsheet/tsconfig.json`                                                            | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-ganttsheet/tsup.config.ts`                                                           | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-io/package.json`                                                                     | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-io/tsconfig.json`                                                                    | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-io/tsup.config.ts`                                                                   | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-languagepackages/package.json`                                                       | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-languagepackages/tsconfig.json`                                                      | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-languagepackages/tsup.config.ts`                                                     | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-pdf/package.json`                                                                    | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-pdf/tsconfig.json`                                                                   | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-pdf/tsup.config.ts`                                                                  | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-pivot-addon/package.json`                                                            | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-pivot-addon/tsconfig.json`                                                           | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-pivot-addon/tsup.config.ts`                                                          | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-print/package.json`                                                                  | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-print/tsconfig.json`                                                                 | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-print/tsup.config.ts`                                                                | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-react/package.json`                                                                  | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-react/tsconfig.json`                                                                 | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-react/tsup.config.ts`                                                                | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-reportsheet-addon/package.json`                                                      | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-reportsheet-addon/tsconfig.json`                                                     | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-reportsheet-addon/tsup.config.ts`                                                    | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-resources-it/package.json`                                                           | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-resources-it/tsconfig.json`                                                          | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-resources-it/tsup.config.ts`                                                         | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-resources-it/vitest.config.ts`                                                       | OK / aggiornare major              | DEP-05            |
| `packages/spread-sheets-shapes/package.json`                                                                 | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-shapes/tsconfig.json`                                                                | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-shapes/tsup.config.ts`                                                               | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-slicers/package.json`                                                                | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-slicers/tsconfig.json`                                                               | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-slicers/tsup.config.ts`                                                              | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets-tablesheet/package.json`                                                             | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets-tablesheet/tsconfig.json`                                                            | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets-tablesheet/tsup.config.ts`                                                           | obsoleta rispetto stack            | CFG-04            |
| `packages/spread-sheets/package.json`                                                                        | ottimizzabile                      | STD-01, CFG-05/06 |
| `packages/spread-sheets/tsconfig.json`                                                                       | ottimizzabile                      | CFG-03            |
| `packages/spread-sheets/tsup.config.ts`                                                                      | obsoleta rispetto stack            | CFG-04            |
| `pnpm-lock.yaml`                                                                                             | da migrare                         | STD-01            |
| `pnpm-workspace.yaml`                                                                                        | da migrare                         | STD-01            |
| `tsconfig.base.json`                                                                                         | ottimizzabile                      | CFG-03            |
| package-lock.json                                                                                            | manca                              | STD-01            |
| .nvmrc / engines                                                                                             | manca                              | CFG-01            |
| CI/CD, publish workflow                                                                                      | manca                              | CFG-07            |
| Prettier, stylelint, babel, postcss/tailwind, browserslist, storybook, hook, renovate/dependabot, .npmignore | manca / applicabilità da valutare  | CFG-07            |

Controlli effettivi: tsc --showConfig -p packages/spread-sheets/tsconfig.json ed eslint --print-config packages/spread-sheets/src/index.ts; build eseguita con config correnti. TypeScript strict e ES2022 moderni; CJS/UMD motivati dal drop-in originario, no clean per race documentata; CSS/font e entry internals nel core. Ostacoli monorepo: risoluzione alias, dipendenze fissate, bundling React, wildcard export, registrazione globale e finalize specifici. Non assumere che ogni sideEffects:true sia errore.

## Item

### SENSEI-01 – Acquisire e sincronizzare Sensei

- Categoria: SENSEI
- Priorità: P0 (bloccante)
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-03)
- Evidenza: Assente nei manifesti e nel lock; copia locale 0.2.0; npm view @riskapp-it/frontend-sensei version sul registry pubblico restituisce E404, CLI bin/index.js e guide _common/lib; registry privato non configurato.
- Azione: Ottenere accesso autorizzato; verificare latest, installare come devDependency nel root; salvaguardare le regole clean-room e gate in CLAUDE.md/AGENTS locali prima di npx frontend-sensei lib; rivedere diff.
- Criterio di accettazione (decisione 4 del supervisore): nove skill riskapp-* e AGENTS.md identici alle guide locali 0.2.0, vincoli Sheetsmith preservati in CLAUDE.md; verifica registry e aggiornamento del lock rinviati in attesa di credenziali.
- Dipende da: —
- Rischi/note: Non sovrascrivere alla cieca AGENTS.md; coordinare il bootstrap con STD-01.
- Esecuzione: copiate `guidelines/_common` e poi `guidelines/lib` nella radice, come nel CLI. Regole Sheetsmith precedenti spostate integralmente in CLAUDE.md sopra il blocco alignment. DevDependency dal registry: in attesa di credenziali; nessun tentativo di installazione, nessuna modifica ai manifesti o al lock. Audit Sensei resta [!], presenza skill aziendali [x].
- Verifiche: `cmp` su tutti i 10 file sincronizzati (AGENTS.md + 9 skill), conteggio skill = 9, confronto con `git show HEAD:AGENTS.md` per verificare la conservazione integrale in CLAUDE.md: OK. `pnpm run build`, `pnpm run typecheck`, `pnpm run lint`: exit 0. Nessun pacchetto toccato (solo documentazione e istruzioni agentiche); test completi, coverage API e drop-in demandati al supervisore dopo il commit.

### SEC-01 – Aggiornare fflate

- Categoria: SEC
- Priorità: P2
- Sforzo: S
- Stato: [x] fatto e verificato
- Evidenza: Audit prod: moderate GHSA-px8p-9vwx-vf98, IO → fflate 0.8.2, fix >=0.8.3; pnpm why conferma diretto.
- Azione: Aggiornare a 0.8.3 o successiva compatibile e testare import/export ZIP/XLSX.
- Criterio di accettazione: Audit prod senza advisory fflate; test IO verdi.
- Dipende da: SENSEI-01
- Rischi/note: Nessuna modifica contrattuale prevista.
- Esito (2026-12-03): aggiornato `fflate` da 0.8.2 a 0.8.3 (versione esatta, solo manifest IO e lockfile); API invariata, voce in [Unreleased].
- Verifiche: `pnpm --filter @sheetsmith/spread-sheets-io list fflate --depth 0` conferma 0.8.3; `pnpm audit --prod --json` exit 0, 50 dipendenze e 0 vulnerabilità (nessun advisory); `pnpm run build`, `pnpm run typecheck`, `pnpm run lint` tutti exit 0; `pnpm --filter @sheetsmith/spread-sheets-io test` exit 0 (10 file, 55 test passati, inclusi ZIP/XLSX). Nessuna modifica ai test o alle soglie.
- Ripresa gate (2026-12-03, dopo `6b34365`): il supervisore ha riportato `test=1`, `designer-retry=1` per due errori non gestiti dopo il teardown di `test/task157-sheet-tabs.test.ts` (`window is not defined`, `Should not already be working`); install/build/coverage/typecheck/lint/drop-in e 9 gate verdi. Il problema era già presente nella baseline, indipendentemente dall'aggiornamento IO. Applicato il retry isolato previsto per il flake noto: `pnpm --filter @sheetsmith/spread-sheets-designer test --maxWorkers=4` exit 0 (125 file, 1106 test, inclusi i 9 di `task157-sheet-tabs.test.ts`, nessun errore non gestito). Nessuna modifica al codice, ai test o ai gate; confermato `fflate` 0.8.3.
- Verifiche ripetute in sequenza: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint`, `pnpm --filter @sheetsmith/spread-sheets-io test` (10 file, 55 test), `pnpm audit --prod --json` (0 vulnerabilità, 50 dipendenze): tutti exit 0. Il gate ricorsivo originale resta registrato come fallito; la nuova verifica isolata è verde.

### SEC-02 – Bonificare advisory tooling

- Categoria: SEC
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: Audit completo: 3 critical (due tinypool, uno cross-spawn), 1 high ws; vedi tabella sicurezza.
- Azione: Aggiornare i diretti Vitest, ESLint, jsdom/tsup; usare override solo se compatibile e motivato, ricontrollare catene.
- Criterio di accettazione: Audit completo ripetuto; critical/high dev risolti oppure eccezione documentata.
- Dipende da: DEP-01, DEP-04, DEP-05, DEP-10
- Rischi/note: Non sono P0 produzione.
- Decisione di applicazione (2026-12-03): gli aggiornamenti DEP-01/05/12 hanno già eliminato gli advisory critical di cross-spawn e tinypool; jsdom resta a 26.1.0 per la regressione documentata in DEP-04, tsup 9 è assorbito da CFG-04 (decisione 5). Il nuovo audit iniziale (`pnpm audit --json`, exit 1) rileva 1 high (`ws@8.22.1`, GHSA-37g9-w4hg-h9qr, catena jsdom) e 1 low (esbuild via tsup), 0 critical. Il registry conferma che jsdom richiede ws ^8.18.0 e che ws 8.23.1 (ultimo della major 8, Node >=10) è nel range compatibile e oltre il minimo corretto 8.23.0. `pnpm --store-dir .pnpm-store update -w --depth 100 ws` exit 0 ma senza aggiornamento del lockfile; applicato quindi override circoscritto `jsdom@26.1.0>ws: ^8.23.1` in package.json. Da preservare nella migrazione STD-01 finché jsdom resta a 26.1.0. Nessun cambio alle dipendenze dirette, API, test, configurazioni o soglie.
- Verifica risoluzione: `pnpm --store-dir .pnpm-store install --no-frozen-lockfile --config.strict-peer-dependencies=true` e reinstallazione con `--frozen-lockfile` exit 0; lockfile modificato solo per ws e override; `pnpm why -r ws` conferma unica versione 8.23.1, `pnpm why -r tinypool` nessuna occorrenza, `pnpm why -r cross-spawn` unica versione 7.1.2, tutti exit 0. Audit completo finale (`pnpm audit --json`) exit 1 esclusivamente per 1 low; **0 high, 0 critical, 0 moderate**. Audit produzione (`pnpm audit --prod --json`) exit 0, 48 dipendenze, 0 vulnerabilità.
- Eccezione residua motivata: esbuild 0.27.7 via tsup 8.5.1 (GHSA-g7r4-m6w7-qqqr, low, fix >=0.28.1). Il registry conferma che tsup 8.5.1 è l'ultima release della major 8 e richiede esbuild ^0.27.0: nessun override fuori range autorizzato. La versione diretta esbuild 0.28.2 è già corretta; rimuovere la catena tsup durante DEP-10/CFG-04 e ripetere audit. Il residuo esclusivamente dev non supera la soglia di accettazione; nessun advisory ignorato nel comando di audit.
- Verifiche consecutive su Node 20.20.2: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint` exit 0; `pnpm --filter <pkg> test --maxWorkers=4` sui 23 workspace con script test, uno alla volta: tutti exit 0 (416 file, 8.377 test passati, 1 file/test saltato, 3 workspace senza test come da baseline; core 256/6.768, Designer 125/1.106, compat 4/255, IO 10/55, React 2/10). Nessun retry necessario. Coverage API e drop-in demandati al supervisore; nessun server avviato.

### DEP-01 – Upgrade patch/minor tooling

- Categoria: DEP
- Priorità: P1
- Sforzo: S
- Stato: [x] fatto e verificato
- Evidenza: Outdated: Playwright, ESLint, typescript-eslint; tabella sotto.
- Azione: Aggiornare singolarmente o in gruppo compatibile; mantenere fixture e soglie.
- Criterio di accettazione: Build/lint/typecheck/test e raccolta test Playwright verdi. Audit cross-spawn/minimatch dopo upgrade.
- Dipende da: SENSEI-01
- Rischi/note: Nessuna modifica contrattuale prevista.
- Esito (2026-12-03): verificate tramite `pnpm view` le ultime versioni compatibili con Node 20.20.2 e TypeScript 5.9.3. Aggiornati in gruppo `@playwright/test` 1.65.0 → 1.65.2 (root e designer-compare), `eslint` 10.14.0 → 10.16.0, `typescript-eslint` 8.72.1 → 8.74.0 con `pnpm --store-dir .pnpm-store update -r @playwright/test@1.65.2 eslint@10.16.0 typescript-eslint@8.74.0` (exit 0). Solo manifest dev e lockfile; nessun cambio API, config, test o soglie.
- Verifiche consecutive: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint` tutti exit 0; `pnpm --filter @sheetsmith/compare test` exit 0 (2 file, 4 test); `pnpm --filter @sheetsmith/designer-compare test` exit 0 (nessun test unitario, come da baseline). `pnpm --filter @sheetsmith/compare exec playwright test --list` exit 0 (246 test, 14 file) e `pnpm --filter @sheetsmith/designer-compare exec playwright test --list` exit 0 (371 test, 59 file); nessun server o browser avviato. Gate completi demandati al supervisore.
- Audit: `pnpm why -r cross-spawn` conferma 7.1.2 e `pnpm why -r minimatch` 11.0.10 (una versione ciascuno). `pnpm audit --json` exit 1 per 7 advisory residui dev (1 low, 3 moderate, 1 high, 2 critical), nessun advisory cross-spawn/minimatch; bonifica residua in SEC-02. `pnpm audit --prod --json` exit 0 (50 dipendenze, 0 vulnerabilità).
- Fix gate (2026-12-03): dopo `79c7073` il supervisore ha riportato install/build/coverage/typecheck/test/lint exit 0 e drop-in exit 1 nella chiamata a `chromium.launch()`: Playwright 1.65.2 richiede Chromium/headless shell revisione 1255, mentre `PLAYWRIGHT_BROWSERS_PATH` punta alla cache esterna del clone Designer, che contiene la 1254. Eseguito `pnpm run setup:compare` (exit 0), installando Chromium/headless shell 1255 e FFmpeg nella cache ignorata dal git `.playwright-browsers/` del clone corrente. Nessuna modifica fuori dal clone, a dipendenze, test, soglie o gate.
- Verifica del fix: `PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright-browsers" pnpm run dropin:check -- --pack` exit 0: 9 gated runs green, 0 gated failures, 0 gap, 7 reference runs (timeout non bloccante della reference `c-umd-official`). Per i prossimi rilanci del supervisore impostare `PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright-browsers"` oppure rimuovere la variabile ereditata (il runner usa già la cache locale di default); su un clone pulito eseguire prima `pnpm run setup:compare`. Gli altri gate sono già verdi sullo stesso codice.

### DEP-02 – Valutare patch del riferimento ufficiale

- Categoria: DEP
- Priorità: P2
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 18 pacchetti di riferimento 19.2.5 → 19.2.6; pin contrattuale.
- Azione: Con supervisore decidere se aggiornare insieme oracle e d.ts; altrimenti mantenere pin motivato.
- Criterio di accettazione: Inventario API e confronto black-box coerenti, nessuna modifica ai gate.
- Dipende da: SENSEI-01
- Rischi/note: Il riferimento attuale è deliberatamente fisso: non aggiornare automaticamente.
- Esito (2026-12-03): come da decisione 5, aggiornati insieme i 18 pacchetti ufficiali da 19.2.5 a 19.2.6 nei manifest di compat, compare e designer-compare e nel lockfile, con pin esatti. `pnpm install --store-dir .pnpm-store --no-frozen-lockfile` exit 0. Aggiornati i riferimenti hardcoded agli asset del laboratorio e i metadati di versione del contratto; nessuna modifica alle API Sheetsmith, ai test, alle fixture, alle asserzioni o alle soglie. Le misure storiche restano attribuite alla 19.2.5.
- Verifiche consecutive: `pnpm inventory` exit 0 (1.369 dichiarazioni; inventario identico salvo il metadato versione dopo la build); `pnpm run build`, `pnpm run typecheck`, `pnpm run lint` tutti exit 0. `pnpm --filter @sheetsmith/compat test` exit 0 (4 file, 255 test); `pnpm --filter @sheetsmith/compare test` exit 0 (2 file, 4 test); `pnpm --filter @sheetsmith/designer-compare test` exit 0 (nessun test unitario, come da baseline). `pnpm coverage:api` exit 0: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369, tutti 100%.
- Drop-in: `PLAYWRIGHT_BROWSERS_PATH="$PWD/.playwright-browsers" pnpm run dropin:check -- --pack` exit 0: 9 gated runs green, 0 gated failures, 0 gap, 7 reference runs (timeout non bloccante di 90 s su `c-umd-official`, già presente in DEP-01). Nessun server di sviluppo avviato.
- Nota per il rilancio: il selettore preesistente del drop-in usa il primo nome di cartella nel virtual store pnpm. L'installazione incrementale conserva anche le vecchie 18 cartelle 19.2.5; per verificare davvero la 19.2.6, sono state spostate (senza leggerne i contenuti) nella directory ignorata `.pnpm-store/dep02-old-virtual/`. Sul clone corrente restano solo le 18 cartelle 19.2.6 nel virtual store; su altri cloni usare un'installazione pulita o rimuovere prima le sole cartelle obsolete. Nessuna modifica al runner o ai gate.

### DEP-03 – Major @noble/ciphers

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 1.3.0 → 2.4.0 (IO)
- Azione: Verificare API e runtime ESM/crypto, aggiornare isolatamente.
- Criterio di accettazione: Test cifratura e round-trip IO, confronto artefatti.
- Dipende da: SENSEI-01
- Rischi/note: Potenziale breaking, bump major se cambia API.
- Esito (2026-12-03): `pnpm view @noble/ciphers version engines exports --json` conferma 2.4.0 come latest; aggiornamento isolato da 1.3.0 con `pnpm --store-dir .pnpm-store --filter @sheetsmith/spread-sheets-io update @noble/ciphers@2.4.0` (exit 0). Il README di noble v2 documenta ESM-only e subpath con estensione `.js`: adeguati solo gli import `aes.js` e `utils.js` in `encryption.ts`. Node >=20.19.0 è già il requisito dichiarato nel README del progetto; verifica su Node 20.20.2. API IO e opzioni di cifratura invariate, nessuna migrazione consumer (patch per Sheetsmith); voce in [Unreleased]. Nessun aggiornamento di hashes e nessuna modifica a configurazioni, test o soglie.
- Verifiche consecutive: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint`, `pnpm --filter @sheetsmith/spread-sheets-io test` tutti exit 0 (10 file, 55 test; compresi cifratura OOXML, password errata/mancante, integrità, ZIP/XLSX e plugin CJS/browser). Smoke runtime con entry point pubblici CJS (`require`) ed ESM (`import`): export XLSX con password e import con stessa password recuperano il valore della cella in entrambi i formati (exit 0). `pnpm --filter @sheetsmith/spread-sheets-io list @noble/ciphers --depth 0` conferma 2.4.0; `pnpm audit --prod --json` exit 0, 50 dipendenze e 0 vulnerabilità.
- Confronto artefatti IO prima/dopo con `npm pack --dry-run --json --ignore-scripts` (solo metadati): stessi 10 file; dist 847.693 → 852.207 byte (+0,53%), tarball 238.725 → 239.733 byte (+0,42%), unpacked 853.796 → 858.310 byte; dichiarazioni .d.ts/.d.cts entrambe 44 byte invariate, manifest export invariato. Aumento limitato ai bundle, principalmente UMD/script-tag (+2.251 byte ciascuno). Gate completi demandati al supervisore.

### DEP-04 – Major jsdom

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [!] bloccato (ripresa B13: 12 regressioni DOM nel Designer con jsdom 31.0.1; rollback integrale)
- Evidenza: 26.1.0 → 31.0.1
- Azione: Verificare requisiti Node e teardown, aggiornare ambienti test.
- Criterio di accettazione: Test DOM/Designer verdi e audit.
- Dipende da: SENSEI-01
- Rischi/note: Solo dev; attenzione flake.
- Decisione di applicazione: la latest 31.0.1 (come tutta la major 30) richiede Node `^22.22.2 || ^24.15.0 || >=26.0.0`, incompatibile con la matrice Node 20.19+ (decisione 6). Provata la più recente linea compatibile, jsdom 29.1.1 (Node `^20.19.0 || ^22.13.0 || >=24.0.0`, confermato da `npm view jsdom@29.1.1 engines`); Vitest 3.2.7 dichiara peer jsdom `*`. `pnpm --store-dir .pnpm-store update -w jsdom@^29.1.1` exit 0, solo devDependency di root e lockfile.
- Verifiche (2026-12-03, Node 20.20.2): `pnpm --filter @sheetsmith/spread-sheets-designer test` exit 0 (125 file, 1.106 test); `pnpm --filter @sheetsmith/spread-sheets test` exit 1 (255 file passati, 1 fallito, 1 saltato; 6.767 test passati, 1 fallito, 1 saltato).
- Evidenza bloccante: `test/task136-clipboard.test.ts:395`, test «an external HTML paste carries the AutoFormatter slot and the browser default font (ui-excel-paste)»: `style.fontFamily` atteso `"'Times New Roman'"`, ottenuto `"'depends on user agent'"`. Il diverso valore di default dell'ambiente DOM altera un'asserzione del contratto; nessuna modifica alle asserzioni, alla logica consumer o alle soglie autorizzata.
- Audit sulla 29.1.1: `pnpm audit --prod --json` exit 0 (50 dipendenze, 0 vulnerabilità); `pnpm audit --json` exit 1 (6 advisory tooling residui: 1 low, 3 moderate, 2 critical; esbuild, Vitest, @vitest/mocker, tinypool; SEC-02). Nessun advisory jsdom.
- Rollback: ripristinati integralmente package.json e pnpm-lock.yaml; `pnpm install --store-dir .pnpm-store --frozen-lockfile` exit 0, jsdom 26.1.0; `pnpm --filter @sheetsmith/spread-sheets test test/task136-clipboard.test.ts` exit 0 (40/40 test), confermando la regressione. Build, typecheck, lint e altre suite non eseguiti sulla versione candidata: interrotto l'item per il gate fallito, come da regole di integrità. Nessun cambio di codice o test; resta necessaria una decisione del supervisore sulla compatibilità dell'ambiente DOM.

- Ripresa B13 (2026-12-05, Node 24.23.0 / npm 11.21.3): `npm view jsdom@latest version engines` conferma 31.0.1, Node `^22.22.2 || ^24.15.0 || >=26.0.0`. Provate `.nvmrc` 24.23.0 e `engines.node` root `^24.15.0`, README «Compilare dai sorgenti» coerente; la CI legge già `.nvmrc`, resta il pin npm 10.8.2. I pacchetti pubblicati e le API non cambiano. Eliminato l'override jsdom/ws (31.0.1 non dipende più da ws). Installazione e successivo `npm ci --ignore-scripts --no-audit` con npm 10.8.2 su Node 24 exit 0; lockfile rigenerato con npm 10.8.2 per non perdere i peer opzionali di Rollup potati da npm 11.
- Clipboard: `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/task136-clipboard.test.ts` exit 1 (39/40), stesso test alla riga 395, atteso `"'Times New Roman'"`, ottenuto ora `"monospace"`. Aggiunto esclusivamente uno shim in `test/setup-env.ts` del core con `vitest.config.ts`: corregge `getComputedStyle().fontFamily` e `getPropertyValue('font-family')` per un reset a `initial` risolto da jsdom al valore predefinito errato, senza alterare font espliciti o altre proprietà. Con shim, `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/task136-clipboard.test.ts test/task142-firefox.test.ts` exit 0 (43/43).
- Confronto completo `npm test --workspaces --if-present -- --maxWorkers=4` su Node 24, sequenziale, prima (jsdom 26.1.0) → dopo (31.0.1 + shim), exit 0 → 1: 514 file (513 passati + 1 saltato → 505 passati + 8 falliti + 1 saltato); 8.771 test (8.770 passati + 1 saltato → 8.758 passati + 12 falliti + 1 saltato). Core 6.768 passati + 1 saltato invariato; Designer 1.451 passati → 1.439 passati + 12 falliti. Tutti gli altri workspace verdi e conteggi invariati (due app senza test).
- Evidenza bloccante nel Designer (test e asserzioni intatti; non è il flake noto del teardown): oltre a differenze di serializzazione CSS, la formula bar perde il valore computato di `visibility`. B13 non autorizza altri shim o adattamenti delle asserzioni. Dettaglio dei 12 fallimenti (sotto `packages/spread-sheets-designer/test/`):

  | File / test                                                                                      | Atteso                                              | Ottenuto                                                                          |
  | ------------------------------------------------------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------- |
  | `backstage-theme.test.ts:55` – inherits live consumer tokens throughout the backstage            | `1px solid #345678`                                 | `1px solid rgb(52, 86, 120)`                                                      |
  | `conditional-layout-theme.test.ts:48` – reflows the three scale columns                          | `linear-gradient(90deg, #123456, #abcdef, #fedcba)` | `linear-gradient(90deg, rgb(18, 52, 86), rgb(171, 205, 239), rgb(254, 220, 186))` |
  | `dialog-theme.test.ts:63` – standard / modeless / sheet uses local consumer tokens (3 test)      | `calc(100vw - 40px)`                                | `calc(-40px + 100vw)`                                                             |
  | `dock-theme.test.ts:67` – themes the selection pane / threaded pane (2 test)                     | `1px solid #112233`                                 | `1px solid rgb(17, 34, 51)`                                                       |
  | `formula-bar-text.test.ts:71` – shows a formula cell with the `=` prefix and coloured references | `visible`                                           | stringa vuota                                                                     |
  | `formula-bar-text.test.ts:79` – shows array formulas with the braces, painted plain              | `hidden`                                            | stringa vuota                                                                     |
  | `formula-theme.test.ts:58` – inherits live consumer tokens without losing the formula            | `#123456`                                           | `rgb(18, 52, 86)`                                                                 |
  | `insert-pivot-theme.test.ts:78` – updates the shape panel and insert gallery                     | `1px solid #667788`                                 | `1px solid rgb(102, 119, 136)`                                                    |
  | `status-bar-consumer-theme.test.ts:51` – updates status bar tokens in place                      | `1.4444444444444444`                                | `1.44444`                                                                         |

- Audit candidato: `npm audit --json` exit 1 (2 Moderate già registrati in DEP-10: `@microsoft/api-extractor`, `minimatch`; 0 High/Critical), `npm audit --omit=dev --json` exit 0 (0 vulnerabilità). Nessun nuovo advisory jsdom.
- Rollback B13: ripristinati `.nvmrc`, README, package.json e package-lock.json; rimossi setup e config Vitest introdotti; `npm ci --ignore-scripts --no-audit` con npm 10.8.2 exit 0, `npm ls jsdom --all` conferma 26.1.0 deduplicato. Nessuna modifica a codice, test, gate o versioni; decisione del supervisore necessaria per le regressioni DOM del Designer.
- Dopo rollback, su Node 24.23.0: `npm run build`, `npm run typecheck`, `npm run lint` exit 0 in sequenza. Ripetuti i test mirati con `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4` (gli otto file sopra, 21/21) e `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/task136-clipboard.test.ts test/task142-firefox.test.ts` (43/43): entrambi exit 0. Build/typecheck/lint non eseguiti sul candidato già respinto dal gate dei test.

### DEP-05 – Major Vitest

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 3.2.7 → 5.1.2
- Azione: Leggere migrazione major, aggiornare config/worker.
- Criterio di accettazione: Tutte le suite e performance verdi; audit tinypool.
- Dipende da: SENSEI-01
- Rischi/note: Solo dev; non toccare gate.
- Decisione di applicazione (2026-12-03): `pnpm view vitest version engines peerDependencies --json` conferma latest 5.1.2 con Node `^22.12.0 || ^24.0.0 || >=26.0.0` e tipi Node 22/24+, incompatibili con la matrice (decisione 6). Scelta la più recente major compatibile, 4.1.12, verificata con `pnpm view vitest@4 version engines peerDependencies --json`: Node `^20.0.0 || ^22.0.0 || >=24.0.0`, tipi Node 20 e Vite 6 compatibili. Consultate le [note di migrazione v4](https://v4.vitest.dev/guide/migration.html) e [v5](https://vitest.dev/guide/migration/): la v4 sostituisce tinypool con un pool interno e rimuove poolOptions/minWorkers; nessuna config o script del workspace li usa. La discovery v4 modifica gli exclude di default, ma le suite effettive conservano esattamente i conteggi della baseline. Nessuna modifica necessaria a test, config, worker o soglie.
- Esito: `pnpm --store-dir .pnpm-store update -r vitest@^4.1.12` exit 0; solo devDependency di root e designer-compare e lockfile. `pnpm list -r vitest vite --depth 1` conferma un'unica versione Vitest 4.1.12, Vite invariato 6.4.5; jsdom 26.1.0 e tipi Node 20.19.43 invariati. Nessun cambio al contratto consumer, nessuna migrazione o voce CHANGELOG necessaria.
- Verifiche consecutive su Node 20.20.2: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint` tutti exit 0; `pnpm --filter <pkg> test` su tutti i 23 workspace dotati di script test, uno alla volta, tutti exit 0 (416 file, 8.377 test passati, 1 file/test saltato, 3 workspace senza test come in baseline). Core 256 file/6.768 test, designer 125/1.106, compat 4/255, IO 10/55, wrapper React 2/10. `pnpm --filter @sheetsmith/spread-sheets test test/calc/performance.test.ts` exit 0 (3/3 test, soglie invariate). Nessun retry necessario; coverage API e drop-in demandati al supervisore.
- Audit: `pnpm why -r tinypool` exit 0, nessuna occorrenza; `pnpm audit --prod --json` exit 0 (50 dipendenze, 0 vulnerabilità). `pnpm audit --json` exit 1, 2 advisory tooling residui (esbuild low, ws high via jsdom 26.1.0); nessun advisory Vitest, @vitest/mocker o tinypool, 0 critical. I residui restano in SEC-02.

### DEP-06 – Major React

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 18.3.1 → 19.3.1
- Azione: Migrare React e tipi in modo coordinato con React DOM.
- Criterio di accettazione: Test StrictMode, wrapper, cleanup e pack consumer.
- Dipende da: SENSEI-01
- Rischi/note: breaking, bump major
- Decisione di applicazione (2026-12-03): `npm view react version` conferma 19.3.1. Aggiornati i riferimenti di tutti i workspace React, senza cambiare i template drop-in (React 18.3.1 resta la baseline UMD). I due wrapper dichiarano peer `>=18.3.1` come da decisione 6; prima `>=16.8`. Nessuna modifica a props, classi o JSX necessaria. React 19 non distribuisce i file UMD del README: documentato l’uso di React 18.3.1 per script-tag. Breaking per il minimo peer, migrazione in CHANGELOG [Unreleased].
- Esito consumer: creati i tarball reali con `npm pack --json --pack-destination` per core, wrapper React, Designer e wrapper Designer, installati in due consumer isolati con alias locali. Fixture TSX strict e prova jsdom su entrambi (React 18.3.1 e 19.3.1): mount StrictMode, inizializzazione, nome foglio/colonna, DOM Designer presente, workbook precedenti distrutti, unmount e cleanup senza errori; exit 0. Probe di verifica in `.probe/dep-react-consumer-final` (ignorato da git). Nessun server avviato.
- Verifiche finali comuni (Node 20.20.2, pnpm 10.34.7): `pnpm run build`, `pnpm run lint`, `pnpm run typecheck` exit 0. Test sequenziali `pnpm --filter @sheetsmith/<pkg> test --maxWorkers=4`: spread-sheets-react 2 file/10 test, spread-sheets-designer 125/1.106, compat 4/255, tutti exit 0; spread-sheets-designer-react, playground e designer-compare senza test con exit 0 come da baseline. Esempio vite-react senza script test, build e typecheck verdi. Totale 131 file/1.371 test passati, nessun retry necessario. Gate completi demandati al supervisore.

### DEP-07 – Major React DOM

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 18.3.1 → 19.3.1
- Azione: Migrare createRoot, mount/unmount e tipi insieme alla coppia React.
- Criterio di accettazione: Test mount/unmount e assenza runtime duplicati.
- Dipende da: SENSEI-01
- Rischi/note: breaking, bump major
- Decisione di applicazione (2026-12-03): `npm view react-dom version` conferma 19.3.1. Prima prova pack con consumer 18.3.1: `npm ls react react-dom --all` mostrava 19.3.1 annidato nei due pacchetti Designer, errore runtime in <Designer> «Objects are not valid as a React child». Atteso: mount corretto con il peer minimo. Risolto senza adattare il test spostando React/DOM nelle devDependencies del Designer e del wrapper Designer; il wrapper usa i peer del consumer, il Designer standalone conserva l’isolamento del bundle preesistente. Esternalizzazione del bundle Designer (non confondere copia interna deliberata con dipendenze installate duplicate) rimane a STD-04/CFG-05; nessuna modifica al tooling.
- Esito: `pnpm install --no-frozen-lockfile` exit 0; `pnpm list -r react react-dom @types/react @types/react-dom --depth=0` conferma una sola versione per ciascuna dipendenza nel workspace. Dopo repack, `npm ls react react-dom --all` nei due consumer mostra una sola coppia deduplicata (18.3.1 o 19.3.1 rispettivamente); smoke `node smoke.mjs` exit 0 su entrambi. Nessun cambio ai gate.

### DEP-08 – Major @noble/hashes

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 1.8.0 → 2.4.0 (core e IO)
- Azione: Migrare import e requisiti ESM/Node, isolare aggiornamento.
- Criterio di accettazione: Test hash e IO, verifica formati pubblicati.
- Dipende da: SENSEI-01
- Rischi/note: Potenziale breaking, bump major se cambia contratto.
- Esito (2026-12-03): `pnpm view @noble/hashes version engines exports --json` conferma 2.4.0 come latest; `pnpm --store-dir .pnpm-store --filter @sheetsmith/spread-sheets --filter @sheetsmith/spread-sheets-io update @noble/hashes@2.4.0` exit 0. Aggiornati soltanto i due manifesti, il lockfile e gli import in `protection.ts` e `encryption.ts`: secondo il README di noble v2, ESM-only con subpath `.js`, SHA-2 in `sha2.js`, SHA-1 in `legacy.js`; gli input sono già Uint8Array. Nessun cambio degli algoritmi, API o opzioni consumer; Node >=20.19.0 già dichiarato nel README (verificato su 20.20.2). Patch per Sheetsmith, voce in [Unreleased]; nessuna migrazione consumer.
- Verifiche consecutive: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint`, `pnpm --filter @sheetsmith/spread-sheets test` (256 file e 6.768 test passati, 1 file/test saltato come in baseline; test protezione e performance verdi), `pnpm --filter @sheetsmith/spread-sheets-io test` (10 file, 55 test, incluse cifratura, integrità, round-trip XLSX e plugin CJS/browser): tutti exit 0. Smoke su entry pubblici CJS (`require`) ed ESM (`import`): hash PBKDF2-SHA512 di un foglio protetto uguale a quello di `node:crypto`, sblocco con la stessa password e round-trip XLSX cifrato; entrambi exit 0. `pnpm list` filtrato sui due pacchetti conferma 2.4.0; `pnpm audit --prod --json` exit 0 (50 dipendenze, 0 vulnerabilità).
- Confronto artefatti prima/dopo con `npm pack --dry-run --json --ignore-scripts` (solo metadati): core stessi 23 file, dist 12.927.938 → 12.929.165 byte (+0,01%), tarball 3.124.225 → 3.124.595 byte; IO stessi 10 file, dist 852.207 → 856.087 byte (+0,46%), tarball 239.733 → 240.803 byte. Dichiarazioni .d.ts/.d.cts, nomi dei file e mappe export invariati; output ESM, CJS e script-tag mantenuti. Nessuna modifica a configurazioni, test o soglie; gate completi demandati al supervisore.

### DEP-09 – Major @types/node

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 22.20.5 → 26.6.11
- Azione: Allineare ai runtime deliberati, verificare API delle versioni supportate.
- Criterio di accettazione: Typecheck su runtime supportato.
- Dipende da: SENSEI-01
- Rischi/note: Solo dev; latest non implica runtime supportato.
- Decisione di applicazione: usare la major dei tipi corrispondente al runtime minimo (Node 20.19+ nel README), non la latest assoluta 26.6.11. La versione più recente della linea 20 è 20.19.43; compilare contro questa baseline evita di accettare per errore API esclusive di Node 22/24/26. Le fixture drop-in conservano i propri manifesti indipendenti e invariati.
- Esito (2026-12-03): `npm view @types/node@20 version --json` e `npm view @types/node version` confermano rispettivamente 20.19.43 e 26.6.11. `pnpm --store-dir .pnpm-store update -w @types/node@^20.19.43` exit 0: pnpm ha inizialmente risolto la 26.6.11 per i peer di Vite/Vitest e per @types/pngjs. Aggiunto nel solo manifest root un override mirato a @types/node, riferito alla devDependency root (da preservare nella migrazione STD-01); `pnpm install --store-dir .pnpm-store --no-frozen-lockfile` e `pnpm why -r @types/node` exit 0, una sola versione 20.19.43 nel workspace, accettata dai range peer precedenti (Vite/Vitest: ^18.0.0 || ^20.0.0 || >=22.0.0; @types/pngjs: *). Nessun cambio API, runtime, dipendenza di produzione, configurazione TS, fixture o test; nessuna migrazione consumer.
- Verifiche consecutive su Node 20.20.2: `pnpm run typecheck`, `pnpm run build`, `pnpm run lint` tutti exit 0. `pnpm --filter @sheetsmith/compare test` exit 0 (2 file, 4 test); `pnpm --filter @sheetsmith/designer-compare test` exit 0 (nessun test unitario, come da baseline); `pnpm --filter @sheetsmith/compat test` exit 0 (4 file, 255 test); `pnpm --filter @sheetsmith/spread-sheets test` exit 0 (256 file, 6.768 test, 1 file/test saltato come da baseline); `pnpm --filter @sheetsmith/spread-sheets-io test` exit 0 (10 file, 55 test); `pnpm --filter @sheetsmith/spread-sheets-designer test` exit 0 (125 file, 1.106 test). Gate completi demandati al supervisore.

### DEP-10 – Major tsup

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (chiuso insieme a CFG-04)
- Evidenza: 8.5.1 → 9.0.0
- Azione: Valutare transizione diretta a Vite con CFG-04 invece di doppia migrazione; verificare audit esbuild.
- Criterio di accettazione: Build e pack equivalenti oppure differenze deliberate.
- Dipende da: SENSEI-01
- Rischi/note: Potenziale breaking, bump major per output incompatibile.
- Avanzamento tranche 1 (2026-12-03): Vite 8.4.1 e vite-plugin-dts 5.1.2 ora sono devDependency di radice; 12 pacchetti su 19 usano Vite. tsup rimane necessario per i 7 pacchetti ancora da migrare. Rimuoverlo e ripetere audit completo e produzione nella tranche conclusiva, come da B4.
- Tranche 2 (2026-12-03): tutti i 19 pacchetti migrati, tsup rimosso da package.json e lockfile, nessuna config residua; unica esbuild 0.28.2 e advisory Low di SEC-02 eliminato. Audit completo e produzione rifatti (2 Moderate solo dev per api-extractor/minimatch, 0 vulnerabilità prod, nessun High/Critical). Pack ed export map verificati, gate verdi: dettagli in CFG-04.

### DEP-11 – Major TypeScript

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (TypeScript 6.0.3, decisioni B8/B10/B10 bis; 7.0.2 fuori peer)
- Evidenza: 5.9.3 → 7.0.2
- Azione: Verificare compatibilità ESLint, generazione d.ts e opzioni rimosse.
- Criterio di accettazione: Typecheck e test consumer ESM/CJS.
- Dipende da: SENSEI-01
- Rischi/note: Potenziale breaking, bump major per tipi incompatibili.
- Decisione di applicazione (2026-12-03): `pnpm view typescript version engines --json` conferma latest 7.0.2 (Node >=16.20.0); `pnpm view typescript-eslint version peerDependencies --json` conferma latest 8.74.0 con peer TypeScript `>=4.8.4 <6.1.0`, incompatibile con la major 7. In applicazione della decisione 5 del supervisore non si forza il peer, non si modifica il lint e non si avvia una migrazione a un'altra major in questo item.
- Evidenza: `pnpm --store-dir .pnpm-store update -r typescript@~7.0.2 --lockfile-only --config.strict-peer-dependencies=true` exit 0, ma segnala 8 peer incompatibili (atteso `>=4.8.4 <6.1.0`, trovato 7.0.2), tra cui parser, plugin e typescript-estree. La risoluzione ha modificato solo i cinque manifest con TypeScript diretto e pnpm-lock.yaml. Inoltre `pnpm view typescript@7.0.2 main exports bin --json` mostra che l'export radice ora punta a `./lib/version.cjs`, con API separate unstable: gli script `packages/compat/scripts/inventory.ts`, `packages/compat/scripts/generate.ts`, `packages/spread-sheets/scripts/contract.ts` e il test consumer ESM/CJS `packages/compat/test/resolution.test.ts` usano invece la Compiler API classica (createProgram/createSourceFile). Questa è un'ulteriore incompatibilità da valutare prima dell'upgrade, senza alterare i gate.
- Rollback: ripristinati tutti i manifest e il lockfile; `pnpm exec tsc --version` exit 0, Version 5.9.3. Il tentativo era solo lockfile, quindi l'installazione locale è rimasta invariata. Build, typecheck, lint, test e consumer ESM/CJS sulla candidata non eseguiti: l'item è interrotto per incompatibilità peer esterna prima dell'installazione, come previsto dalla decisione 5. Nessuna modifica di codice, configurazioni, gate o contratto consumer. Avanzamento invariato (12/38 verificati).

- Ripresa B8 (2026-12-04): `npm view 'typescript@6.0.x' version engines --json` conferma 6.0.3 (Node >=14.17); `npm view typescript-eslint@8.74.0 peerDependencies --json` conferma il range `>=4.8.4 <6.1.0`. Aggiornati temporaneamente i cinque manifest diretti a ~6.0.3 e npm lockfile; `npm install --strict-peer-deps --prefer-offline --fetch-retries=0 --no-audit --no-fund` exit 0, `npm exec -- tsc --version` 6.0.3, `npm ls typescript --all --depth=2` conferma una sola versione deduplicata anche per api-extractor, typescript-eslint e vite-plugin-dts.
- Verifiche consecutive sulla candidata: `npm run build` exit 0 (tutti i workspace, generazione e bundling d.ts con TS 6.0.3); `npm run typecheck` exit 2 (2 workspace con errori, gli altri verdi); `npm run lint` exit 0; `npm test -w @sheetsmith/compat -- --maxWorkers=4` exit 0 (4 file, 255 test, incluso consumer ESM/CJS NodeNext in `resolution.test.ts`); `npm test -w @sheetsmith/designer-compare -- --maxWorkers=4` exit 0 (nessun test unitario, passWithNoTests preesistente). I tre esempi toccati non dichiarano test, build e typecheck verdi.
- Evidenza del blocco: in compat 23 TS2591, ad esempio `scripts/coverage-report.ts(1,16)` e `test/resolution.test.ts(1,16)`: atteso riconoscimento di `node:fs` con @types/node già installato, ottenuto Cannot find name 'node:fs' (TS 6 non include più automaticamente i tipi ambientali). In playground 2 TS2882, `src/main.tsx(5,8)` e `(6,8)`: attesi import CSS per side effect validi, ottenuto Cannot find module or type declarations for side-effect import (nuovo default TS 6). Diagnostiche aggiuntive, non sostitutive del gate: `npm exec -- tsc -p packages/compat/tsconfig.json --types node` e `npm exec -- tsc -p apps/playground/tsconfig.json --types vite/client` entrambe exit 0. La correzione minima individuata è esplicitare rispettivamente `types: ["node"]` e `types: ["vite/client"]` nei due tsconfig, mantenendo strict e tutti i controlli; richiede autorizzazione mirata del supervisore perché AGENTS.md pone le configurazioni di tooling fuori perimetro e B8 non autorizza tale modifica. Nessun test/gate alterato.
- Rollback B8: ripristinati i cinque manifest e package-lock.json con git checkout mirato; reinstallazione con npm e strict peer exit 0, `npm exec -- tsc --version` conferma 5.9.3. Nessuna modifica residua al codice o alle configurazioni; solo piano e checklist. Avanzamento invariato (27/38 verificati).

- Seconda ripresa B10 (2026-12-04): aggiornati i cinque manifest diretti (`~6.0.3`) e `package-lock.json`; `npm install --strict-peer-deps --prefer-offline --fetch-retries=0 --no-audit --no-fund` exit 0, `npm exec -- tsc --version` = 6.0.3, `npm ls typescript --all --depth=2` exit 0 (unica versione deduplicata, inclusi api-extractor, typescript-eslint e vite-plugin-dts). Il lockfile cambia solo TypeScript e rimuove la copia annidata già alla 6.0.3.
- Migrazione autorizzata B10: `packages/compat/tsconfig.json` dichiara `types: ["node"]` per gli script/test Node; `apps/playground/tsconfig.json` dichiara `types: ["vite/client"]` per gli import CSS. Nessun cambio a strict, skipLibCheck, include/exclude, sorgenti pubblici o gate. Non sono servite altre correzioni.
- Verifiche in sequenza: `npm run build` exit 0 (tutti i workspace, generazione e bundling d.ts); `npm run typecheck` exit 0 (tutti i workspace, inclusi compat e playground, nessun TS2591/TS2882); `npm run lint` exit 0. `npm test -w @sheetsmith/compat -- --maxWorkers=4` exit 0 (4 file, 255 test, incluso il controllo dei consumer ESM/CJS con risoluzione NodeNext in `resolution.test.ts`). `npm test -w @sheetsmith/playground -- --maxWorkers=4` e `npm test -w @sheetsmith/designer-compare -- --maxWorkers=4` exit 0 (nessun file unitario, passWithNoTests preesistente); i tre esempi non dichiarano test e hanno build/typecheck verdi. Nessun test o asserzione modificato.
- Criterio di accettazione preliminare soddisfatto per TS 6.0.3 (B8/B10), prima del gate completo; 7.0.2 resta esclusa dal peer `>=4.8.4 <6.1.0`, quindi la checklist audit delle dipendenze resta [!]. Nessun breaking rilevato: aggiornamento del tooling interno (patch, nessuna modifica a version o contratto pubblico). Gate completi demandati al supervisore. Avanzamento: 28/38 verificati.

- Esito del gate supervisore dopo `a57c434a` (2026-12-04): install, build, coverage, typecheck, test e lint exit 0, drop-in exit 1 (8 scenari gated verdi, 1 fallito). Scenario `d-cjs-node`: atteso `tsc -p tsconfig.json` exit 0, ottenuto exit 2. Evidenza nel report `.probe/t52/dropin-report.json` e riprodotta con `../../../../node_modules/.bin/tsc -p tsconfig.json` dalla fixture materializzata: `tsconfig.json(5,25): error TS5107: Option 'moduleResolution=node10' is deprecated and will stop functioning in TypeScript 7.0.` Il report locale conferma build esbuild e runtime Node/browser verdi (formula e round-trip 2100, 1 grafico, findControl true nel browser, 155221 pixel dipinti); i timeout delle reference black-box non sono il motivo del blocco.
- Decisione: il problema riguarda la configurazione del consumer CommonJS nel gate, non i tipi o il runtime della libreria. Migrare la risoluzione dal valore `node10` o introdurre `ignoreDeprecations` richiederebbe una modifica al gate non autorizzata da B10. Nessun test, template, soglia, script o opzione del gate modificato. La 7.0.2 resta esclusa dal peer del lint.
- Rollback del commit precedente: cinque manifest, lockfile e due tsconfig B10 ripristinati esattamente a `a57c434a^`; `npm install --strict-peer-deps --prefer-offline --fetch-retries=0 --no-audit --no-fund` exit 0; `npm exec -- tsc --version` = 5.9.3; `npm ls typescript --all --depth=2` exit 0 (API Extractor mantiene la propria 6.0.3 preesistente). Stesso comando del gate CommonJS sulla fixture installata, senza modifiche, ora exit 0. Avanzamento: 27/38 verificati.
- Verifiche consecutive dopo il rollback: `npm run build`, `npm run typecheck`, `npm run lint` exit 0; `npm test -w @sheetsmith/compat -- --maxWorkers=4` exit 0 (4 file, 255 test), `npm test -w @sheetsmith/playground -- --maxWorkers=4` e `npm test -w @sheetsmith/designer-compare -- --maxWorkers=4` exit 0 (nessun file unitario, passWithNoTests preesistente). I tre esempi non dichiarano test; build/typecheck verdi. Il diff rispetto a `a57c434a^` contiene solo piano e checklist; gate completo demandato al supervisore.

- Terza ripresa B10 bis (2026-12-04): ripristinata la migrazione a `~6.0.3` nei cinque manifest e nel lockfile, con i soli tipi ambientali `node` in compat e `vite/client` in playground. `npm install --strict-peer-deps --prefer-offline --fetch-retries=0 --no-audit --no-fund` exit 0; `npm exec -- tsc --version` = 6.0.3; `npm ls typescript --all --depth=2` exit 0, unica versione deduplicata rispettando il peer del lint.
- B10 bis: aggiunta esclusivamente la riga `"ignoreDeprecations": "6.0"` a `apps/dropin-check/templates/d-cjs-node/tsconfig.json`. Restano invariati `module: CommonJS`, `moduleResolution: node10`, strict, skipLibCheck, sorgenti e asserzioni. Nessun'altra modifica a test, gate, sorgenti pubblici o opzioni di controllo.
- Verifiche consecutive sulla candidata: `npm run build`, `npm run typecheck`, `npm run lint` exit 0; `npm test -w @sheetsmith/compat -- --maxWorkers=4` exit 0 (4 file, 255 test, incluso consumer ESM/CJS NodeNext); `npm test -w @sheetsmith/playground -- --maxWorkers=4` e `npm test -w @sheetsmith/designer-compare -- --maxWorkers=4` exit 0 (nessun test unitario, passWithNoTests preesistente). I tre esempi non dichiarano test, build e typecheck verdi.
- Verifica mirata del blocco precedente, senza server: `npm pack -w @sheetsmith/spread-sheets --pack-destination .probe/dep11-b10bis/tarballs --ignore-scripts --json` exit 0; scenario `d-cjs-node` materializzato dalla fixture aggiornata in `.probe/dep11-b10bis/d-cjs-node`, alias installato dal tarball appena prodotto. Installazione offline iniziale ENOTCACHED per esbuild 0.25.12; retry con `npm install --prefer-offline --fetch-retries=0 --strict-peer-deps --no-audit --no-fund --no-package-lock` exit 0. Stesso comando typecheck del gate (`../../../node_modules/.bin/tsc -p tsconfig.json` dalla fixture) exit 0: TS5107 risolto, nessun errore nei tipi installati. Log in `.probe/dep11-b10bis/`.
- Criterio di accettazione soddisfatto per TypeScript 6.0.3, senza cambi di contratto pubblico o versione (tooling interno, patch). La 7.0.2 resta esclusa dal peer `>=4.8.4 <6.1.0`, quindi l'audit dipendenze resta [!]. Gate completi demandati al supervisore. Avanzamento: 28/38 verificati.

### DEP-12 – Major Vite

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 6.4.5 → 8.4.1
- Azione: Verificare runtime, plugin alias e migrazione bundler.
- Criterio di accettazione: Build app e librerie, confronto oracle senza cambiare soglie.
- Dipende da: SENSEI-01
- Rischi/note: Solo dev oggi, attenzione output futuro.
- Decisione di applicazione (2026-12-03): `npm view vite@latest version engines peerDependencies --json` conferma 8.4.1, runtime `^20.19.0 || >=22.12.0` compatibile con Node 20.20.2; Vitest 4.1.12 accetta Vite 8 e i tipi Node 20.19.43 soddisfano il peer. Il minimo di Node della toolchain sarà formalizzato in CFG-01. Aggiornati i sei manifest workspace (compare, designer-compare, playground, tre esempi Vite) e lockfile. I template indipendenti del gate drop-in restano invariati, per preservare la matrice consumer di riferimento; la migrazione delle librerie al bundler Rolldown/Vite resta in CFG-04.
- Risoluzione peer: primo `pnpm run typecheck` exit 2 in apps/compare (TS2320/TS2416: `PluginContextExtension.environment` incompatibile tra due istanze Vite, con esbuild 0.27.7 e 0.28.2). Esplicitato esbuild ^0.28.2 come devDependency di radice (già transitivo di tsx e compatibile con Vite), ottenendo una sola risoluzione Vite 8.4.1 anche per Vitest; tsup mantiene la propria esbuild 0.27.7. Nessun override forzato, modifica alle configurazioni o skipLibCheck. PostCSS 8.5.34 è richiesto dal nuovo Vite. `pnpm --store-dir .pnpm-store install --frozen-lockfile --config.strict-peer-dependencies=true` e typecheck mirato di compare exit 0.
- Verifiche finali consecutive: `pnpm run build`, `pnpm run typecheck`, `pnpm run lint` exit 0; le build di app, esempi e librerie passano (warning chunk size già noti, nessuna modifica ai plugin alias). `pnpm --filter @sheetsmith/compare test` exit 0 (2 file, 4 test); `pnpm --filter @sheetsmith/designer-compare test` e `pnpm --filter @sheetsmith/playground test` exit 0 (nessun file unitario, passWithNoTests preesistente); i tre esempi non dichiarano test, verificati con build e typecheck. Confronto oracle registrato offline: `pnpm --filter @sheetsmith/spread-sheets test calc-oracle --maxWorkers=4` exit 0 (10 file, 515 test), senza modificare fixture, soglie o asserzioni. Oracle live non eseguito perché lo script avvia un dev server, vietato in questa sessione; gate completi a carico del supervisore. Nessuna modifica API, versione o dipendenza di produzione.

### DEP-13 – Major @types/react

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 18.3.31 → 19.3.3
- Azione: Migrare tipi JSX e ref, coordinare con runtime React; verificare regressioni isolatamente.
- Criterio di accettazione: Typecheck e fixture React consumer.
- Dipende da: DEP-06
- Rischi/note: breaking, bump major se cambiano props/ref pubblici
- Esito: `npm view @types/react version` conferma 19.3.3; aggiornati tutti i manifesti workspace che lo dichiarano e lockfile. Fixture consumer dai tarball con JSX, StrictMode, ref tipizzate per SpreadSheets/Designer e inizializzatori dei workbook: `tsc --target ES2022 --lib ES2022,DOM,DOM.Iterable --module ESNext --moduleResolution bundler --jsx react-jsx --strict --esModuleInterop --noEmit fixture.tsx` exit 0 sia con tipi 19.3.3 sia con 18.3.31. Nessun cambio a dichiarazioni pubbliche.

### DEP-14 – Major @types/react-dom

- Categoria: DEP
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato
- Evidenza: 18.3.7 → 19.3.0
- Azione: Migrare tipi mount/portal e allinearli con runtime.
- Criterio di accettazione: Typecheck e fixture React DOM.
- Dipende da: DEP-07, DEP-13
- Rischi/note: breaking, bump major se cambiano tipi pubblici
- Esito: `npm view @types/react-dom version` conferma 19.3.0; aggiornati manifesti e lockfile, accoppiati a @types/react 19.3.3. Stessa fixture consumer DEP-13 verifica createRoot, createPortal e root.unmount con i tipi 19.3.0 e 18.3.7, exit 0. Mount/unmount effettivi verificati in DEP-06/07.

### STD-01 – Migrare a npm workspaces

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (2026-12-03)
- Tipo: errore (anche configurazione)
- Evidenza: Root packageManager pnpm@10.34.7; pnpm-lock.yaml, pnpm-workspace.yaml, .npmrc store-dir; manca package-lock.json; workspace:* e workspace alias, link: negli esempi nei manifesti.
- Azione: Migrare workspace, lock e script; risolvere alias locali e ordine topologico senza confondere riferimento ufficiale e nostro; coordinare installazione Sensei; eliminare hook riscrittura quando non necessario.
- Criterio di accettazione: npm ci, npm run build/lint/typecheck/test e baseline prima/dopo, npm pack e consumer smoke; npm outdated e npm audit --omit=dev.
- Dipende da: SENSEI-01
- Rischi/note: Nomi @sheetsmith/* invariati, niente GitHub Packages; potenziale breaking per risoluzione peer.

- Decisioni di esecuzione (2026-12-03): npm 10.8.2, 28 workspace dichiarati in ordine topologico per la build seriale. Le dipendenze interne per nome reale usano il range `^0.1.1`; gli alias locali mantengono le chiavi con i nomi dei pacchetti di riferimento con specifiche `file:` relative (solo devDependency nei pacchetti pubblicabili). Le app di confronto e compat mantengono il riferimento ufficiale 19.2.6. Il lock npm v3 sostituisce il lock pnpm; override Node e ws preservati; prepack/postpack non più necessari perché nessuna dipendenza runtime/peer usa protocolli locali. I percorsi dei riferimenti ufficiali si risolvono dal workspace che li dichiara, senza dipendere dal layout del package manager. Nel drop-in cambia solo la risoluzione del percorso d'installazione, non scenari, asserzioni o soglie. Sensei resta sincronizzato localmente come da decisione 4.
- Evidenza di esecuzione: `npm ci --prefer-offline --fetch-retries=0` exit 0 (305 pacchetti installati, 1 Low dev); 72 verifiche tramite `createRequire().resolve(.../package.json)` confermano tutti i link locali e i riferimenti ufficiali distinti; `npm run build` exit 0 (tutti i workspace, inclusi gli esempi). `npm pack --json` per ciascuno dei 19 pacchetti pubblicabili: stessa lista di file prima/dopo; tarball aggregati 6.955.085 → 6.953.881 byte, unpacked 29.763.996 → 29.758.468 byte; nomi/versioni/export map/peer invariati. Consumer isolato: `npm install --offline --no-audit --no-fund` dai 6 tarball (core, React, IO, Designer, wrapper e risorse EN) + React 19.3.1, `npm ls --all` e smoke Node ESM/CJS con registrazione IO e risoluzione di un solo core/React: exit 0. `npm audit --omit=dev --json` exit 0, zero vulnerabilità; `npm outdated --json --workspaces --include-workspace-root` exit 1 per il solo TypeScript 5.9.3 (latest 7.0.2, DEP-11 bloccato).
- Gate finali: `npm run typecheck` exit 0, `npm run lint` exit 0, `npm test --workspaces --if-present -- --maxWorkers=4` exit 0 (23 workspace con script test, 416 file e 8.377 test passati, 1 file/test saltato; core 6.768, Designer 1.106, compat 255). Nessun test modificato o retry necessario. Coverage API e drop-in completi demandati al supervisore, come richiesto.

### CFG-01 – Normalizzare runtime e script

- Categoria: CFG
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-03)
- Tipo: errore
- Evidenza: Node 20.20.2, npm 10.8.2; engines e .nvmrc assenti; app Playwright usa pnpm dev, Firefox path assoluto.
- Azione: Dichiarare runtime comune compatibile con major finali; rendere path configurabile, sostituire comandi pnpm e verificare script dichiarati.
- Criterio di accettazione: npm ci e script su ambiente pulito; playwright --list senza avviare porte.
- Dipende da: STD-01, DEP-09, DEP-12
- Rischi/note: Nessun cambio API; possibile cambio Node minimo.

- Decisione di esecuzione: runtime della toolchain dichiarato nel manifest privato di radice e nel lock (`node: ^20.19.0 || ^22.13.0 || >=24.0.0`, intersezione dei requisiti dei tool Vite, Vitest ed ESLint; `npm: >=10.8.2`), `.nvmrc` a 20.20.2 e packageManager npm@10.8.2 invariato. Non si cambia il runtime dei pacchetti distribuiti; i manifest pubblicabili e i template drop-in restano invariati. STD-01 aveva già convertito i comandi eseguibili dei due webServer Playwright in npm: aggiornati i soli riferimenti d'uso pnpm residui nei probe/oracle e nell'intestazione del report API. Rimossi il path Firefox assoluto e il selettore locale PW_FIREFOX; entrambi i browser usano il percorso repo-local risolto rispetto al file di configurazione, sovrascrivibile con PLAYWRIGHT_BROWSERS_PATH (documentato in README EN/IT con comando di installazione Firefox). Progetti, spec, porte, soglie e asserzioni invariati.
- Evidenza: `npm ci --prefer-offline --fetch-retries=0` exit 0 (305 pacchetti, 1 Low dev già noto); controllo dei binari richiesti dagli script in tutti i 28 workspace e radice: nessun mancante. `npm run test:visual --workspace @sheetsmith/compare -- --list` exit 0 (246 test, 14 file); equivalente per @sheetsmith/designer-compare exit 0 (371 test, 59 file, progetti Chromium e Firefox). Nessun server o browser avviato.
- Gate consecutivi: `npm run build`, `npm run typecheck`, `npm run lint` exit 0; `npm test --workspace @sheetsmith/compat -- --maxWorkers=4` exit 0 (255 test, 4 file), equivalente per @sheetsmith/compare exit 0 (4 test, 2 file) e @sheetsmith/designer-compare exit 0 (nessuna suite unitaria, passWithNoTests preesistente). Nessun test modificato; gate completi demandati al supervisore.
- Artefatti: `npm pack --dry-run --json --ignore-scripts` prima/dopo build, confronto sui 19 pacchetti pubblicabili: stessi file, dimensioni, SHA dei tarball (19/19) e manifest/export map; 6.953.881 byte tarball e 29.758.468 byte unpacked aggregati, entrambi invariati rispetto a STD-01. Nessuna modifica API o versione.

### CFG-02 – Correggere baseline e copertura dei controlli

- Categoria: CFG
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-03)
- Tipo: errore
- Evidenza: Lint esclude props.ts/generated/oracle; designer-compare tsconfig include src e vite.config ma non test; wrapper designer e risorse usano passWithNoTests; test ricorsivo: flake noto dopo teardown Designer, tutte le asserzioni passano.
- Azione: Verificare esclusioni motivate e cleanup asincrono nei test Designer; aggiungere controlli dove mancanti senza toccare oracle supervisor-authored né indebolire gate; correggere errori preesistenti verificati.
- Criterio di accettazione: Lint/typecheck/test completi, nessuna esclusione nuova per mascherare errori.
- Dipende da: STD-01
- Rischi/note: Solo controlli; non modificare gate.

- Decisione di esecuzione: typecheck esteso alle 59 specifiche Playwright/helper e alle configurazioni di designer-compare, nonché a test e script di wrapper Designer React e risorse EN/IT. L'inclusione ha evidenziato 168 diagnostiche TS in designer-compare e una per ciascuna lingua; corrette le tipizzazioni dei probe (DOM, snapshot, forme delle API condivise) senza modificare misure o asserzioni. Verifica di equivalenza: per tutte le 16 spec modificate, JavaScript emesso da TypeScript senza commenti e normalizzato con esbuild (minifySyntax/minifyWhitespace, non identificatori) identico prima/dopo. La suite EN mantiene il fallback tra le due chiavi; nella IT `task122-coverage.test.ts` il controllo soft hyphen ora visita davvero `itTree` invece della funzione Vitest `it`, senza cambiare l'asserzione. Rimosso `--passWithNoTests` nei tre pacchetti, aggiunto un test lifecycle del wrapper (inizializzazione, update config, distruzione e DOM svuotato); resta motivato in designer-compare, che ha soltanto spec Playwright. In `task157-sheet-tabs.test.ts` mount/teardown React racchiusi in `act` asincrono, attesa dell'inizializzazione e ripristino della flag di test tramite Vitest; tutte le asserzioni originali mantenute.
- Esclusioni lint: rimosso il glob generated (enums.ts passa il lint), ristretto il glob props.ts al solo file di firma pubblica generata del wrapper React. `eslint --no-ignore` su tale file evidenzia quattro `no-explicit-any` (righe 85, 143, 150, 151): preservare il contratto fino a STD-09; oracle del supervisore e template drop-in esclusi come prima, quest'ultimo controllato dal gate dedicato. Nessuna nuova esclusione o modifica di codice di libreria, API, soglia o oracle.
- Gate: `npm run build` exit 0; `npm run typecheck` exit 0 (prima esecuzione con un residuo TS2352 nel probe TableManager, corretto il cast per il confronto a due implementazioni; ripetuto typecheck completo); `npm run lint` exit 0. Test consecutivi `npm test --workspace <pkg> -- --maxWorkers=4`: @sheetsmith/spread-sheets-designer (125 file, 1106 test, nessun unhandled error; prima anche retry isolato task157-sheet-tabs 9/9), @sheetsmith/spread-sheets-designer-react (1/1), @sheetsmith/spread-sheets-designer-resources-en (2/2), @sheetsmith/spread-sheets-designer-resources-it (125/125), @sheetsmith/designer-compare (exit 0, nessuna unit suite). `npm run test:visual --workspace @sheetsmith/designer-compare -- --list` exit 0 (371 test, 59 file, invariati da CFG-01); nessun server/browser avviato. Gate completi demandati al supervisore.
- Artefatti: `npm pack --dry-run --json --ignore-scripts` prima/dopo sullo stesso inventario di 19 pacchetti. File, conteggi e export map invariati; SHA tarball invariati 16/19, per i restanti tre la sola differenza nelle dimensioni dei file è package.json (-18 byte ciascuno, rimozione flag test). Totali tarball 6.953.881 → 6.953.838 byte, unpacked 29.758.468 → 29.758.414 byte. Nessuna variazione delle dimensioni dei bundle/dichiarazioni o della versione.

### CFG-03 – Rendere configurazioni TS e lint condivisibili

- Categoria: CFG
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-03)
- Tipo: obsolescenza
- Evidenza: tsconfig.base strict ES2022 Bundler skipLibCheck false; esempi duplicano opzioni, CJS fixture node10, resources-it usa baseUrl e paths al core; flat ESLint già presente; nessun preset sensei esportato.
- Azione: Dopo upgrade consolidare base compatibili, mantenere fixture indipendenti, rivalutare node10/baseUrl e import estesi; allineare regole lint e tooling approvato.
- Criterio di accettazione: tsc --showConfig e eslint --print-config; typecheck su tutti i workspace e fixture.
- Dipende da: DEP-11, STD-01
- Rischi/note: Possibile modifica dei tipi pubblicati; bump major se incompatibili.

- Decisione di esecuzione: i tre esempi Vite, già membri del workspace, estendono `tsconfig.base.json` come gli altri workspace TS, mantenendo `skipLibCheck: true`, `isolatedModules: true` e il perimetro `src` preesistenti. Rimosso `noEmit` ridondante in designer-compare; mantenuto il suo `skipLibCheck` per le dichiarazioni ufficiali. La base strict ES2022/Bundler con `noEmit` abilita `allowImportingTsExtensions` per gli import espliciti richiesti da Sensei; la migrazione degli import resta in STD-02. In resources-it eliminato `baseUrl` (non necessario con `paths` relativi), mantenendo invariato l'alias al sorgente core. Nessun preset aziendale inventato; TS 5.9.3 resta la versione approvata dopo DEP-11.
- ESLint: sostituito l'helper deprecato `tseslint.config` con `defineConfig` di ESLint e separata la configurazione riusabile con named export in `eslint.shared.mjs`; le esclusioni specifiche del repository restano nell'entry `eslint.config.mjs` e tutte le regole sono invariate. L'adeguamento del codice e delle regole di stile più restrittive resta negli item STD previsti.
- Fixture: mantenuti tutti gli 8 tsconfig drop-in autonomi e intatti perché vengono materializzati fuori dal workspace; in particolare `node10` della fixture CommonJS continua a verificare la risoluzione legacy del consumer. Nessuna modifica a test o gate.
- Verifiche: `tsc -p <config> --showConfig` prima/dopo sulla base e sui 26 workspace TS, exit 0, stessi file/include; differenze effettive limitate alle estensioni TS, alla rimozione di baseUrl e all'eredità di esModuleInterop, casing e JSX negli esempi. `eslint --print-config` prima/dopo su 5 file rappresentativi TS/TSX/MJS: configurazioni JSON identiche. `npm run build`, `npm run typecheck`, `npm run lint`: exit 0. `tsc -p <fixture>/tsconfig.json --showConfig` e `tsc -p <fixture>/tsconfig.json` sugli 8 consumer già materializzati e installati dal supervisore in .probe/t52/apps (a-vite-core, b-vite-react, c-vite-designer, d-cjs-node, g-vite-barcode e official, h-vite-addons e official): tutti exit 0, tsconfig identici ai template. `npm test --workspace @sheetsmith/spread-sheets-resources-it -- --maxWorkers=4`: 6/6, exit 0; `npm test --workspace @sheetsmith/designer-compare -- --maxWorkers=4`: exit 0 (nessuna unit suite, solo spec Playwright); esempi senza script test. Gate completi demandati al supervisore, nessun server avviato.
- Artefatti: `npm pack --dry-run --json --ignore-scripts` prima/dopo sui 19 pacchetti pubblicabili; file, dimensioni, SHA e metadati dei tarball identici 19/19, export map e entry main/module/types/files/sideEffects invariate. Totali identici: 6.953.838 byte tarball e 29.758.414 byte unpacked, come a fine CFG-02. Nessuna modifica all'API o agli artefatti, nessun bump.

### CFG-04 – Migrare bundler a Vite library mode + vite-plugin-dts

- Categoria: CFG
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (19/19 pacchetti, DEP-10 chiuso insieme)
- Tipo: obsolescenza
- Evidenza: 19 tsup.config.ts e finalize custom; Sensei lib prescrive Vite + vite-plugin-dts.
- Azione: Con tooling owner migrare un pacchetto pilota poi gli altri; gestire entry lib/main.ts, externals, generazione tipi e output versionati; non copiare configurazioni inesistenti.
- Criterio di accettazione: Build/lint/test/typecheck; pack ed export map confrontati per ogni pacchetto.
- Dipende da: DEP-10, DEP-12, STD-02
- Rischi/note: breaking, bump major; formati, tipi e script-tag possono cambiare.

- Tranche 1 (2026-12-03): pilota IO, poi barcode, charts, ganttsheet, languagepackages, pdf, pivot-addon, print, reportsheet-addon, shapes, slicers e tablesheet. Config condivisa `vite.addon.mts` e config locale esplicita di ciascun pacchetto. Vite library mode con entry `lib/main.ts` per ES/CJS e `lib/browser.ts` per IIFE (mantiene il wrapper AMD/CJS/globale esistente); peer core esterno, target ES2022. vite-plugin-dts genera la dichiarazione del barrel, conservandone l'import side-effect; finalize duplica solo la dichiarazione per CJS e il nome script-tag `.min.js` (alias dell'UMD). Due build sequenziali senza pulizia intermedia; pulizia degli output stale resta a CFG-06. Nessuna modifica alle sorgenti lib, ai test o ai gate.
- Tooling: npm 10.8.2 ha restituito `Unable to resolve reference $@types/node` durante due tentativi di installazione; sostituito il riferimento nell'override con lo stesso identico range della devDependency (^20.19.43). `npm install --ignore-scripts --no-audit --no-fund --prefer-offline --fetch-retries=0` e `npm ls vite vite-plugin-dts @types/node --all` exit 0; Vite unica 8.4.1, plugin 5.1.2, tipi Node unica 20.19.43. Nulla cambia nelle dipendenze pubblicate.
- Confronto pack (byte, prima = HEAD post STD-02, subito prima della migrazione; dopo = build della tranche): `npm pack --dry-run --json --ignore-scripts -w <workspace>` per ciascuno dei 12 pacchetti. Identici elenco file, main/module/types, mappa exports, peer e dichiarazioni (.d.ts e .d.cts confrontate con il contenuto atteso di finalize precedente); verificata esistenza di ciascun target. La differenza di byte deriva dall'emissione Rolldown in luogo di esbuild/tsup: mantenuta build non minificata come prima; ottimizzazione dimensioni rinviata a CFG-05, nessuna soglia alterata.

| Pacchetto                       | File (prima = dopo) | Tarball prima → dopo | Unpacked prima → dopo |
| ------------------------------- | ------------------: | -------------------: | --------------------: |
| spread-sheets-barcode           |                   9 |          3433 → 3801 |          9886 → 12703 |
| spread-sheets-charts            |                   9 |          3506 → 3927 |         10601 → 13618 |
| spread-sheets-ganttsheet        |                   9 |          3466 → 3826 |         10698 → 13425 |
| spread-sheets-io                |                  10 |      240672 → 307013 |      861322 → 1043935 |
| spread-sheets-languagepackages  |                   9 |          3502 → 4066 |         11207 → 15146 |
| spread-sheets-pdf               |                   9 |          3484 → 3840 |         10497 → 13124 |
| spread-sheets-pivot-addon       |                   9 |          3523 → 3880 |         10781 → 13490 |
| spread-sheets-print             |                   9 |          3479 → 3862 |         10590 → 13379 |
| spread-sheets-reportsheet-addon |                   9 |          3478 → 3838 |         10871 → 13674 |
| spread-sheets-shapes            |                   9 |          3508 → 3912 |         10629 → 13514 |
| spread-sheets-slicers           |                   9 |          3505 → 3860 |         10669 → 13372 |
| spread-sheets-tablesheet        |                   9 |          3490 → 3842 |         10754 → 13443 |

- Gate tranche 1 (sequenziali): `npm run build` exit 0 (tutti i workspace); `npm run typecheck` exit 0; `npm run lint` exit 0. Prima build della config condivisa interrotta dopo l'errore Vite (`build.lib.name` obbligatorio per IIFE); ripetuta integralmente verde dopo aver ripristinato il nome richiesto e usato `.mts` per il modulo ESM della config. `npm test -w @sheetsmith/spread-sheets-<suffix> -- --maxWorkers=4` exit 0 per ciascuno dei 12 pacchetti: IO 10 file/55 test, barcode 2 file/6 test, gli altri dieci 1 file/4 test ciascuno. Totale 22 file, 101 test, stessi conteggi della baseline; incluse registrazioni CJS, ESM e script-tag. Tutti i controlli pack sopra exit 0. Gate completi e drop-in dal supervisore come da B1.
- Resto dopo tranche 1 (completato sotto): migrare core (entry principale e internals, mantenere le dichiarazioni contrattuali e la conversione CJS; browser globale GC), React e Designer React (preservare shims/globali e script-tag), Designer (mantenere core esterno in ESM/CJS e build script-tag autonoma; peer React rinviati a STD-04), risorse IT core e risorse Designer EN/IT (mantenere registrazione e tipi). Verificare l'emissione d.ts con vite-plugin-dts per ciascuno, senza alterare il contratto; pack/export map prima/dopo e gate dei 7 rimanenti. Rimuovere tsup e ripetere npm audit, chiudere insieme CFG-04 e DEP-10 soltanto dopo i gate verdi. Non anticipare STD-03, CFG-06 o CFG-05.

- Tranche 2 (2026-12-03): completati core, Designer, entrambi i wrapper React, risorse IT core e risorse Designer EN/IT. `vite.library.mts` con configurazioni locali, peer esterni, entry IIFE separate, shims e footer invariati. Modalità debug e minificata del wrapper Designer preservate. Il Designer conserva React/React DOM interni fino a STD-04 (development in ES/CJS, production in script-tag) e include il core soltanto nello script-tag autonomo. Core: entry principale e internals indipendenti, dipendenze runtime esterne in ES/CJS, IIFE autonoma; conservata l'interoperabilità CJS del finalize. Vite genera il chunk lazy dei font in entrambi i formati (prima CJS inlined), sostituendo il chunk esbuild e il chunk ESM interni: nessuna destinazione esplicita della mappa exports cambia.
- Dichiarazioni: `vite-plugin-dts` con `bundleTypes` e peer opzionale `@microsoft/api-extractor@7.60.2` (solo dev, necessario per mantenere una dichiarazione aggregata per entry); emissione ESM .d.ts e CJS .d.cts. Il core continua a usare il contratto pubblico già generato per l'entry principale (identico byte per byte); il plugin genera le dichiarazioni di internals, spostate da finalize sul subpath esistente prima di scrivere il contratto. Per le risorse IT core si mantengono le dichiarazioni intenzionalmente ampie del finalize (identiche byte per byte); il plugin risolve il peer pubblico anziché il path sorgente usato dal typecheck. Nessun cambio ai sorgenti lib, alle asserzioni, ai gate o alle soglie.
- Tooling: rimosso `tsup` (7 config obsolete eliminate) dal manifest e lock. `npm ls vite vite-plugin-dts @microsoft/api-extractor esbuild --all` exit 0: Vite 8.4.1, plugin 5.1.2, extractor 7.60.2, unica esbuild 0.28.2; nessuna versione di una dipendenza già presente cambia. `npm audit --json` exit 1: advisory esbuild Low eliminato (DEP-10/SEC-02), 2 Moderate esclusivamente dev (api-extractor tramite minimatch 10.2.3, dipendenza esatta dell'extractor; GHSA-g3hv-75wg-m249 e GHSA-c859-jr93-m5j4). Nessun High/Critical. Il fix automatico suggerisce downgrade dell'extractor a 7.52.9; niente override fuori range o downgrade non autorizzato. `npm audit --omit=dev --json` exit 0, 0 vulnerabilità.
- Pack tranche 2: `npm pack --dry-run --json --ignore-scripts -w @sheetsmith/<pacchetto>` prima/dopo, dopo build integrale. Identici conteggi file, main/module/types, mappa exports e dipendenze di produzione/peer; esistono tutti i target espliciti. Confronto dei nomi degli export delle .d.ts tramite TypeScript checker e diagnostiche semantiche delle nuove dichiarazioni: exit 0; .d.cts identiche alle rispettive .d.ts tranne l'entry core, già distinta. Cambiano solo nomi dei chunk interni del core. Byte (prima → dopo):

| Pacchetto                           | File prima = dopo | Tarball prima → dopo | Unpacked prima → dopo |
| ----------------------------------- | ----------------: | -------------------: | --------------------: |
| spread-sheets                       |                23 |    3124569 → 3268109 |   12991105 → 13109144 |
| spread-sheets-react                 |                 8 |        10997 → 10878 |         52729 → 53225 |
| spread-sheets-designer              |                11 |    3145993 → 3133550 |   14009643 → 13576313 |
| spread-sheets-designer-react        |                 9 |          4651 → 4687 |         16558 → 15967 |
| spread-sheets-resources-it          |                 8 |        17986 → 21154 |         76054 → 80177 |
| spread-sheets-designer-resources-en |                 8 |        79438 → 79302 |       374711 → 380783 |
| spread-sheets-designer-resources-it |                 8 |      291210 → 287712 |     1259235 → 1249182 |

- Gate tranche 2: `npm run build`, `npm run typecheck`, `npm run lint` exit 0; build e typecheck app ed esempi inclusi, warning bundle-size preesistenti, nessun server avviato.
- `npm test -w @sheetsmith/<pacchetto> -- --maxWorkers=4` exit 0 in sequenza per tutti i 7 workspace: core 256 file/6768 test + 1 skip già in baseline, Designer 125/1106, React 2/10, Designer React 1/1, risorse IT core 1/6, Designer EN 1/2, Designer IT 3/125 (totale 389 file, 8018 test, +1 skip; conteggi invariati). Nessun retry per flake necessario. Gate completi, coverage API e drop-in riservati al supervisore.
- Controllo supplementare Node/jsdom sui soli artefatti propri: default ESM e namespace CJS del core/Designer, import ESM dei wrapper e risorse, script-tag core + Designer oppure Designer standalone, entrambi i wrapper (incl. Designer non minificato) e registrazione risorse: exit 0. Primo probe CJS diretto delle risorse Designer EN segnala `TypeError: ...setResources is not a function`: limite preesistente, già il finalize tsup in HEAD sostituiva `module.exports` con `module.exports.default` (GC), mentre le risorse importano il named export `setResources`, presente sotto `GC.Spread.Sheets.Designer` e non alla radice. Il finalize Designer e gli import non sono stati modificati; non si estende la correzione a CFG-04 né si modifica un test/gate. Il probe successivo verifica le forme di accesso esistenti e i percorsi ESM/script-tag.
- Non anticipati STD-03, CFG-06, CFG-05 o STD-04. [Unreleased] aggiornato (interfaccia consumer invariata; variazioni byte e chunk interni).

### CFG-05 – Ottimizzare output, sideEffects e tree shaking

- Categoria: CFG
- Priorità: P2
- Sforzo: M
- Stato: [x] fatto e verificato (fix gate drop-in, 2026-12-04)
- Tipo: ottimizzazione
- Evidenza: Quasi tutti sideEffects:true, wrapper React false; designer noExternal React/scheduler; ESM+CJS+IIFE; wildcard dist.
- Azione: Misurare tree shaking con consumer minimo; distinguere registrazioni globali da moduli puri; minificare coerentemente, valutare entry modulari e sourcemap; non rimuovere side effect necessari.
- Criterio di accettazione: Misure prima/dopo e test registrazioni, import/require e script-tag; nessun aumento non motivato.
- Dipende da: CFG-04, STD-03, STD-04
- Rischi/note: breaking, bump major se elimina formati/subpath; non impostare false indiscriminatamente.

- Decisione di esecuzione (2026-12-04): secondo B1/B4, completare CFG-05 prima di STD-04; l'esternalizzazione di React/DOM/scheduler del Designer e i nuovi peer restano di competenza di STD-04 (non anticiparli). Attivata la minificazione Oxc Vite per ESM/CJS e per gli IIFE degli add-on; nei moduli disabilitato il mangling degli identificatori per conservare i nomi delle classi/funzioni e la diagnostica. Le build script-tag già minificate e il file di debug esplicitamente non minificato del wrapper Designer rimangono invariati. La modalità library ESM conserva le annotazioni pure; nessuna modifica a entry, d.ts, target ES2022, sourcemap (restano disabilitate per non ampliare il pack con sorgenti), external, peer o lock. L'entry modulare `internals` isola già il catalogo e i disegni dal namespace GC; ulteriori entry non giustificate (GC è un namespace runtime aggregato, con registrazioni necessarie). Nessuna rimozione di formato o subpath.
- Classificazione sideEffects: il core preserva tutto `lib/**` durante la build, entry ESM/CJS, script-tag globale, chunk font e CSS; i due moduli `internals` sono puri. Il wrapper React è puro nelle entry modulo come prima, mentre lo script-tag registra `GC.Spread.Sheets.React` e non deve essere eliminato dal bundler. Conservato `true` per Designer (installazione/callback/serializzazione/barcode), Designer React (import del Designer installa il namespace), risorse (registrazioni), barcode/IO (registrazioni) e altri add-on (handshake con il core e diagnostica se manca). Non dichiarati puri moduli di cui non è dimostrata la purezza.
- Prima prova scartata: la allowlist del core limitata a `dist/` marcava erroneamente puri anche i sorgenti durante la build; il bare import `lib/calc/functions/index.ts` veniva eliminato. Suite Designer 7 fallimenti, 1099/1106 passati: ad es. `test/data-engine.test.ts` «supports summary-above groups and the Product function labels», atteso 6000, ottenuto CalcError #NAME?; `test/table-actions.test.ts` «inserts the footer row, writes the trial defaults and evaluates the structured subtotal», atteso 390, ottenuto #NAME?. Corretto esclusivamente `sideEffects` includendo `./lib/**`; ricostruzione e misure ripetute. Probe diretto ESM: registry built-in 583, formule SUM/AVERAGE/SUBTOTAL/MAX/COS/COUNT corrette; verificati anche SUM e AVERAGE in ESM, CJS e script-tag (con risorse IT). Nessun test adattato.
- Baseline immediata HEAD `ec36e81` e confronto dopo: `npm run build` prima/dopo exit 0 (in sequenza, inclusa la ripetizione dopo la correzione sopra); `npm pack --dry-run --json --ignore-scripts -w <workspace>` su 19/19 per stato. 184 file in entrambi, identici percorsi (salvo hash dei due chunk interni font), tutti i target espliciti main/module/types/exports presenti; hash SHA-256 delle dichiarazioni identici 19/19, manifest invariati eccetto i due campi sideEffects. Tarball aggregati 7.154.642 → 6.450.373 byte (-9,84%); unpacked 29.655.526 → 26.377.941 byte (-11,05%). Core 3.268.140 → 2.844.406 byte pack; Designer 3.133.493 → 2.937.078; IO 307.013 → 238.095. Due piccoli aumenti motivati: wrapper React 10.823 → 11.448 e Designer React 4.580 → 4.737 nel tarball compresso (minore ridondanza condivisa tra vari formati), ma unpacked 51.944 → 49.616 e 15.599 → 15.217; anche le singole entry ESM/CJS hanno gzip e raw ridotti (React ESM 2,62→2,56 kB gzip, CJS 3,06→2,68; Designer React ESM 0,44→0,43, CJS 0,89→0,77). Il download e il bundle effettivamente usato dal consumer beneficiano della minificazione; debug, CSS e script-tag esistenti invariati.
- Misura consumer minima: esbuild 0.28.2, `bundle:true, format:'iife', platform:'browser', target:'es2022'`, alias dei soli peer verso i nostri workspace, stesso snippet per stato, con/senza minify consumer, output in memoria e gzip (byte). Nessun server o accesso a build ufficiali. Risultati raw/gzip prima → dopo:
  | Consumer (stesso sorgente e asserzioni)                | Raw (non minificato) | gzip (non minificato) |    Raw (minificato) |   gzip (minificato) |
  | ------------------------------------------------------ | -------------------: | --------------------: | ------------------: | ------------------: |
  | `import { GC }` e accesso a Workbook                   |  4.874.690→4.416.333 |     1.072.894→992.090 | 2.646.412→2.630.602 |     814.026→812.610 |
  | `import { functionCatalog } from '…/internals'`        |      104.737→103.269 |         16.083→15.865 |       72.121→72.121 |       14.492→14.492 |
  | Solo bare import inutilizzato di internals o React ESM |                54→54 |                 74→74 |               33→33 |               53→53 |
  | Core + bare import barcode, IO, risorse IT             |  5.174.232→4.698.221 |   1.150.839→1.068.452 | 2.812.238→2.795.432 |     876.181→874.500 |
  | Core + bare import Designer e risorse IT/EN            |  9.039.146→8.438.428 |   1.833.928→1.736.704 | 4.869.885→4.845.888 | 1.401.535→1.399.333 |
  | Bare import esplicito script-tag wrapper React         |             54→9.692 |              74→3.155 |            33→7.065 |            53→2.703 |
- Il metafile esbuild conferma zero byte di moduli della libreria per i due import puri inutilizzati in entrambi gli stati; `internals` usato non trascina il core. Il solo incremento consumer è la correzione intenzionale dello script-tag React: prima il bundler lo eliminava, ora lo conserva e in jsdom registra `GC.Spread.Sheets.React.SpreadSheets`. Verificati tutti i 10 import CSS core/Designer con output CSS non vuoto. In VM i bundle consumer (minificati e non) preservano l'effettiva valutazione di BC_QRCODE, i metodi IO import/export, la voce italiana «Copia», l'installazione Designer e risorse inglesi («Bold»).
- Probe runtime sugli artefatti propri, Node ESM e CommonJS (alias espliciti ai workspace): chiavi degli export runtime identiche per ciascuno dei 19, nomi Workbook/Worksheet/Designer/SpreadSheets invariati, stessa GC, add-on barcode, IO e risorse IT registrati, Designer e risorse IT («Grassetto») presenti. Probe jsdom script-tag: core + Designer e Designer standalone, tutti gli add-on, risorse e entrambi i wrapper React, inclusa la variante debug: exit 0 prima/dopo. Probe e report locali non tracciati in `.probe/cfg05` (`pack.mjs`, `consumer.mjs`, `runtime.mjs`, `compare.mjs`, `css.mjs`); nessuna asserzione dei test o gate esistenti cambiata.
- Gate finali sequenziali: `npm run build`, `npm run typecheck`, `npm run lint` exit 0. `npm test -w @sheetsmith/<pacchetto> -- --maxWorkers=4` exit 0 per tutti i 19 pacchetti pubblicabili: 411 file/8.119 test passati + 1 file/test saltato già in baseline (core 256/6768, Designer 125/1106, React 2/10, Designer React 1/1, risorse core IT 1/6, Designer EN 1/2 e IT 3/125, IO 10/55, barcode 2/6, altri 10 add-on 1/4 ciascuno). Conteggi invariati, nessun retry per flake. Gate integrali, coverage API e drop-in demandati al supervisore. [Unreleased] aggiornato: nessun nuovo breaking change (patch per la sola ottimizzazione); nessun server avviato, nessuna modifica ai test o gate.

- Correzione gate (2026-12-04, dopo `eca65e2`): il supervisore ha ottenuto install/build/coverage/typecheck/test/lint exit 0, drop-in exit 1 (4 verdi, 5 fallimenti negli scenari a/b/c/g/h). I consumer Vite terminavano con `ReferenceError: l is not defined` (Designer: `i is not defined`). I risultati e le misure precedenti sono conservati come storico del primo tentativo, non come stato finale.
- Riproduzione indipendente con Vite 6.4.6, sorgente originale dello scenario a, alias ai soli workspace propri, build in memoria (`write:false`) e Chromium con intercettazione delle richieste: stesso `ReferenceError: l is not defined`, nessun `__RESULT__`. Disattivando esclusivamente la minificazione ESM nel core, stesso probe verde (`formulaValue: 2100`, `chartCount: 1`, `findControlIsWorkbook: true`, nessun errore pagina). La regressione è quindi legata alla ricompilazione dell'ESM precompresso Oxc da parte di Vite 6/Rollup. Decisione: mantenere l'ESM non pre-minificato coerentemente per tutti i pacchetti, lasciando la minificazione al bundler consumer; configurare distintamente gli output ES e CJS in `packages/spread-sheets/vite.config.ts`, `vite.library.mts`, `vite.addon.mts`. Restano minificati CJS (senza mangling dei nomi) e script-tag di produzione; debug non minificato, sideEffects, CSS, external e peer invariati. Nessuna modifica a test, fixture, gate o soglie.
- Conferma sul gate originale, limitata ai cinque casi precedentemente rossi: `npm run dropin:check -- --pack --only a-vite-core,b-vite-react,c-vite-designer,g-vite-barcode,h-vite-addons` exit 0: **5 gated runs green (0 gated failures, 0 recorded gap, 0 black-box reference runs)**. Tarball reinstallati nei consumer, nessun server in ascolto; gate integrale riservato al supervisore.
- Nuove misure finali vs baseline `ec36e81` (probe `.probe/cfg05-fix`): 19/19 pack, 184 file invariati salvo hash chunk interni; tutti i target espliciti presenti, hash delle dichiarazioni ed export runtime ESM/CJS invariati, verifica script-tag/CSS/registrazioni exit 0. Tarball aggregati 7.154.642 → 6.479.134 byte (-9,44%; primo tentativo 6.450.373), unpacked 29.655.526 → 26.693.568 (-9,99%). Core pack 3.268.140 → 2.863.044, Designer 3.133.493 → 2.945.341, IO 307.013 → 239.391. Moduli puri inutilizzati ancora eliminati (0 byte), internals usato invariato, lo script-tag React resta registrato. Consumer minimo esbuild raw/gzip non minificato 4.874.690/1.072.894 → 4.720.012/1.013.308; minificato 2.646.412/814.026 → 2.647.959/814.831. Consumer con registrazioni minificato 2.812.238/876.181 → 2.814.249/877.256; Designer 4.869.885/1.401.535 → 4.870.826/1.402.294: scarti minimi motivati dalla compatibilità downstream ripristinata. Contratto consumer invariato, aggiornato [Unreleased] (patch).

- Gate finali fix (sequenziali): `npm run build`, `npm run typecheck`, `npm run lint` exit 0. `npm test -w @sheetsmith/<pacchetto> -- --maxWorkers=4` exit 0 per tutti i 19 pacchetti: 411 file/8.119 test passati, 1 file/test saltato come prima; conteggi invariati, nessun retry. Nessun altro item anticipato.

### CFG-06 – Ripulire confezionamento e build stale

- Categoria: CFG
- Priorità: P2
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-03)
- Tipo: ottimizzazione
- Evidenza: prepack/postpack riscrivono manifesti workspace; tsup clean:false per race documentata, wrapper config commenta workaround tipi tsup.
- Azione: Rendere clean unico e deterministico, eliminare workaround solo dopo verifica; validare tutti i target exports e whitelist files.
- Criterio di accettazione: Due build consecutive identiche, pack senza artefatti stale o sorgenti involontarie.
- Dipende da: CFG-04, STD-01
- Rischi/note: Possibile change artefatto, bump major se subpath scompare.

- Decisione di esecuzione: gli hook prepack/postpack erano già stati rimossi da STD-01 e i workaround tsup da CFG-04; nessuna nuova riscrittura dei manifesti. Pulizia delegata a Vite soltanto al primo passaggio di ciascun pacchetto: `emptyOutDir: !browser` nelle config condivise (ESM/CJS prima, script-tag e debug dopo), `emptyOutDir: internals` nel core (internals prima, ESM/CJS e script-tag dopo). Eliminati i sei script clean duplicati e il finalize del wrapper Designer React che eseguiva soltanto `module.exports = module.exports`. Conservati i finalize necessari per dichiarazioni, nomi script-tag e interoperabilità CJS, rinviando i cambi di contratto a STD-03 e di ottimizzazione a CFG-05. Nessuna modifica ai sorgenti lib, ai test, ai gate, al lock o alle versioni.
- Evidenza pulizia: prima della prima build sono stati inseriti in tutti i 19 dist propri un file TypeScript stale e una directory stale con un file JS; dopo la build tutti i 38 percorsi erano assenti su disco e dal pack. Due `npm run build` consecutive, senza pulizia manuale intermedia, exit 0 (tutti i workspace; warning dimensioni bundle preesistenti).
- Confronto `npm pack --dry-run --json --ignore-scripts -w <workspace>` per tutti i 19 sia prima (baseline immediata post CFG-04) sia dopo ciascuna build: 184 percorsi complessivi identici, nessuna sorgente/test involontari; tutti i target espliciti (main/module/types ed exports) presenti nel pack, wildcard dist/styles risolte sugli stessi file. Manifesti identici salvo i sei script build semplificati (whitelist files, mappa exports, tipi, peer e dipendenze invariati). Tutte le dimensioni dei file invarianti tranne i manifest modificati e il CJS del wrapper Designer React (-34 byte, rimosso il no-op). Tarball aggregati 7.155.059 → 7.154.987 byte; unpacked 29.657.614 → 29.657.409 byte. SHA e integrity di ciascuno dei 19 tarball identici tra le due build successive. Nessun nuovo breaking change o modifica visibile all'interfaccia consumer.
- Gate sequenziali: `npm run typecheck` e `npm run lint` exit 0. `npm test -w @sheetsmith/<pacchetto> -- --maxWorkers=4` exit 0 per tutti i 19 pubblicabili: 411 file/8.119 test passati + 1 file/test saltato già in baseline (core 256/6768, Designer 125/1106, React 2/10, Designer React 1/1, risorse core IT 1/6, Designer EN 1/2 e IT 3/125, IO 10/55, barcode 2/6, altri 10 add-on 1/4 ciascuno). Conteggi invariati rispetto a CFG-04, nessun retry necessario. Gate integrali, coverage API e drop-in demandati al supervisore; nessun server avviato.

### CFG-07 – Integrare tooling e CI standard

- Categoria: CFG
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-03)
- Tipo: errore
- Evidenza: Nessun workflow .github tracciato, Prettier, hook o bot; .editorconfig presente. Sensei delega config a create-riskapp-app.
- Azione: Ottenere template aziendale approvato e introdurre CI npm ci, lint, build, test e pack; valutare formatter e bot senza imporre standard non presenti.
- Criterio di accettazione: CI riproducibile, niente pubblicazione automatica non autorizzata.
- Dipende da: STD-01
- Rischi/note: Nessun rename o GitHub Packages; workflow di release da concordare.

- Decisione di esecuzione: in assenza del template aziendale, come autorizzato dalla decisione 7, aggiunto `.github/workflows/ci.yml` per push sui branch, pull request ed esecuzione manuale. Un unico job Ubuntu 24.04 (timeout 30 minuti) usa Node da `.nvmrc`, npm dalla dichiarazione `packageManager` e cache npm dal lock; azioni ufficiali [checkout v7.0.0](https://github.com/actions/checkout/releases/tag/v7.0.0) e [setup-node v7.0.0](https://github.com/actions/setup-node/releases/tag/v7.0.0) fissate agli SHA dei rispettivi rilasci. Permessi minimi `contents: read`, credenziali checkout non persistite, nessun secret o step di pubblicazione. Installazione `npm ci`, build, typecheck, lint, tutti i test unitari workspace con 4 worker e pack dry-run dei soli workspace non privati, in sequenza.
- Tooling valutato: mantenuto `.editorconfig`; Prettier e Stylelint non sono prescritti come nuove config da Sensei, quindi niente riformattazione né nuove regole; Babel e PostCSS/Tailwind non necessari allo stack esistente, Browserslist non introdotto senza un target concordato (CFG-04/05), Storybook non necessario ai playground esistenti. Hook locali non necessari a duplicare la CI, bot di aggiornamento rinviati per mantenere upgrade isolati e revisionati; `.npmignore` non necessario perché tutti i 19 manifest pubblicabili hanno già la whitelist `files` (riesame CFG-06). Nessuna modifica a publish/release, API, manifest, lock, test o gate.
- Verifiche: parsing YAML e `bash -n` di tutti i blocchi run, exit 0. Riprodotti localmente i comandi CI su Node 20.20.2/npm 10.8.2, con `CI=true`: `npm ci --prefer-offline --fetch-retries=0` exit 0 (305 pacchetti, 1 Low dev già noto), `npm run build`, `npm run typecheck`, `npm run lint` tutti exit 0; `npm test --workspaces --if-present -- --maxWorkers=4` exit 0 (23 workspace, 417 file e 8.378 test passati, 1 file/test saltato, nessun retry). Eseguito il blocco pack della CI, exit 0. Il runner GitHub non è stato avviato (nessun push autorizzato); coverage API e drop-in restano al supervisore, nessun server/browser avviato.
- Artefatti: confronto JSON di `npm pack --dry-run --json --ignore-scripts` prima/dopo sui 19 workspace non privati: metadati, file, dimensioni e SHA identici 19/19, aggregati 6.953.838 byte tarball e 29.758.414 byte unpacked, come CFG-03; export map e manifest invariati. Nessun bump o modifica visibile al consumer.

### STD-02 – Riorganizzare lib/main.ts e import locali

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (2026-12-03)
- Evidenza: Tutti i pacchetti usano src/index.ts(x), playground apps/playground; import locali spesso .js (src/index.ts core) anziché .ts/.tsx come esempi Sensei; barrel aggregati.
- Azione: Separare lib e playground src per pacchetto o soluzione workspace approvata; named barrel esplicito con tipi separati, import estesi, spostare test/entry preservando confini.
- Criterio di accettazione: Inventario export e compilazione; nessun import lib → src; test verdi.
- Dipende da: STD-01
- Rischi/note: breaking, bump major

- Esecuzione: applicata B2 ai 19 workspace pubblicabili mediante `git mv` dei 443 file tracciati da `src/` a `lib/`. Tutti gli entry sono `lib/main.ts` o `lib/main.tsx`; i barrel di core e wrapper ri-esportano esplicitamente i moduli implementativi, il Designer enumera separatamente tutti i valori e tipi di `types.ts`. I 12 add-on di sola registrazione rimangono entry con side effect, senza introdurre export. I default esistenti restano fino a STD-03, come da B1/B3; nessuna modifica dell'interfaccia consumer, del manifest o del lockfile. JSDoc sistematico e suddivisione delle implementazioni restano a STD-11/STD-07.
- Aggiornati meccanicamente import/export relativi con estensioni reali `.ts`/`.tsx`, riferimenti alle sorgenti nei generatori, benchmark, fixture, app e configurazioni (solo path, conservando output ESM/CJS/IIFE e nomi dei file, incluso `index.*` del wrapper React). Negli stessi test caricati gli stessi moduli, fixture JSON, CSS e sorgenti con i nuovi percorsi; anche le scansioni sorgente conservano il medesimo albero e le stesse asserzioni, soglie e scenari. Registrata l'eccezione del playground condiviso in `docs/ALIGNMENT-EXCEPTIONS.md`.
- Inventario: confronto AST degli export dei 19 entry prima/dopo identico (78 voci fra valori, tipi e default); zero `export *` nei barrel pubblici. Controllo AST su 428 file TS/TSX: 1.993 import/re-export locali con target reale, zero non risolti e zero dipendenze da `src/`. Tutti 178 i riferimenti a target e prefissi degli export map, main/module/types dei 19 manifest risultano presenti dopo build. Nessun manifest, subpath o versione cambiati.
- Verifica build: `npm run build` exit 0, inclusi i workspace app/example; avvisi preesistenti di bundling, nessun server avviato. Coverage API e drop-in riservati al supervisore.
- Verifiche finali: `npm run typecheck`, `npm run lint` exit 0. Prima e dopo la migrazione, `npm test --workspaces --if-present -- --maxWorkers=4` exit 0, nessun retry; 23 workspace, 417 file/8.378 test passati, 1 file/test saltato già in baseline. Conteggi identici per workspace (B2):

| Workspace                                       |           File prima → dopo |             Test prima → dopo |
| ----------------------------------------------- | --------------------------: | ----------------------------: |
| @sheetsmith/spread-sheets                       | 256 + 1 skip → 256 + 1 skip | 6768 + 1 skip → 6768 + 1 skip |
| @sheetsmith/spread-sheets-react                 |                       2 → 2 |                       10 → 10 |
| @sheetsmith/compat                              |                       4 → 4 |                     255 → 255 |
| @sheetsmith/spread-sheets-barcode               |                       2 → 2 |                         6 → 6 |
| @sheetsmith/spread-sheets-charts                |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-designer              |                   125 → 125 |                   1106 → 1106 |
| @sheetsmith/spread-sheets-designer-react        |                       1 → 1 |                         1 → 1 |
| @sheetsmith/spread-sheets-designer-resources-en |                       1 → 1 |                         2 → 2 |
| @sheetsmith/spread-sheets-designer-resources-it |                       3 → 3 |                     125 → 125 |
| @sheetsmith/spread-sheets-ganttsheet            |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-io                    |                     10 → 10 |                       55 → 55 |
| @sheetsmith/spread-sheets-languagepackages      |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-pdf                   |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-pivot-addon           |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-print                 |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-reportsheet-addon     |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-resources-it          |                       1 → 1 |                         6 → 6 |
| @sheetsmith/spread-sheets-shapes                |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-slicers               |                       1 → 1 |                         4 → 4 |
| @sheetsmith/spread-sheets-tablesheet            |                       1 → 1 |                         4 → 4 |
| @sheetsmith/compare                             |                       2 → 2 |                         4 → 4 |
| @sheetsmith/designer-compare                    |                       0 → 0 |                         0 → 0 |
| @sheetsmith/playground                          |                       0 → 0 |                         0 → 0 |

### STD-03 – Eliminare default export pubblico

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato
- Evidenza: Core src/index.ts:404 e designer src/index.ts:13 export default GC; designer-react src/index.tsx:42 export default Designer; API GC aggregata.
- Azione: Esporre named GC e simboli pubblici espliciti, migrare consumer ed esempi; rivalutare CJS/globali.
- Criterio di accettazione: Nessun default export pubblico, esempi prima/dopo, conformance aggiornata solo su autorizzazione supervisore.
- Dipende da: STD-02
- Rischi/note: breaking, bump major
- Esecuzione B3: rimossi i 6 default pubblici (core, Designer, Designer React, risorse core IT e Designer EN/IT). Core e Designer espongono `GC`, `Spread`, `Data`, `Pivot` per nome; i tre membri sono gli stessi oggetti di `GC`. Eliminati i finalize di interop che sostituivano `module.exports` col default, aggiornate le dichiarazioni ESM/CJS e lo shim script-tag React. Gli altri export, i subpath, i file CSS e `window.GC` sono conservati. Nessun manifest, lockfile, configurazione o versione cambiati.
- Migrazione B3: consumer, esempi, generatori, fixture e test aggiornati meccanicamente al named/namespace import; la conformità confronta ancora il default ufficiale con il nostro `GC` nominato e il coverage continua a riflettere lo stesso oggetto GC. Nei drop-in cambiate solo le righe di import default in namespace. Nessuna asserzione, scenario, soglia o misura dei gate modificata. Documentati prima/dopo in `CHANGELOG.md` [Unreleased], `docs/MIGRATION.md` e README; breaking major, nessun bump effettuato.
- Verifica: ricerca sui sorgenti lib e script di confezionamento, zero default export pubblici. Smoke Node diretto sui 6 entry ESM/CJS: zero proprietà default, chiavi dei due formati identiche, identità `GC.Spread/Data/Pivot` con i corrispondenti export e `Workbook`, `Designer`, `resources` disponibili.
- Verifiche finali: `npm run build`, `npm run typecheck`, `npm run lint` tutti exit 0. Il primo typecheck segnalava TS2694 sulla type query del test `apps/compare/test/m7-io.spec.ts` (default rimosso): migrata solo la query a `GC`. Prima suite sequenziale `npm test --workspaces --if-present -- --maxWorkers=4`: core 6768, Designer 1106, compat 255 e gli altri workspace non interessati dal retry verdi. Dieci add-on fallivano `warns instead of breaking when the host core is missing` (atteso un warning, ottenuto TypeError su `undefined.GC`): corretto il codice degli add-on importando il namespace, così il controllo di host mancante resta nell'installer; nessuna modifica alle asserzioni. Dopo rebuild, typecheck e lint verdi, rilanciati sequenzialmente `npm test -w @sheetsmith/spread-sheets-<addon> -- --maxWorkers=4` per barcode, charts, ganttsheet, languagepackages, pdf, pivot-addon, print, reportsheet-addon, resources-it, shapes, slicers e tablesheet: 12/12 verdi. Esiti aggregati sui 23 workspace (21 con test): 417 file, 8378 test passati, 1 file/test già skip in baseline; zero fallimenti residui. Coverage API e drop-in completi riservati al supervisore.

### STD-04 – Allineare stack React, Ant Design e peer

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (tracce integrate nel ramo, gate completi verdi 2026-12-04; dettagli in docs/alignment/)
- Evidenza: Core framework-agnostico; Designer usa React proprio; wrapper classi React.Component, antd/dayjs assenti e React duplicata in dependencies designer/designer-react.
- Azione: Definire confine motore puro/UI React; adottare antd e dayjs peer, React/DOM peer esternalizzati; allineare range testati, niente duplicati. Usare FC<XxxProps>, composizione, props antd estese.
- Criterio di accettazione: Consumer con una sola istanza React; peer installabili e test UI/API; canvas resta solo dove antd non ha equivalente.
- Dipende da: DEP-06, DEP-07, DEP-13, DEP-14, STD-02
- Rischi/note: breaking, bump major

### STD-05 – Tema e layout da ConfigProvider

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato
- Evidenza: Designer `lib/theme-default.ts`, `lib/styles.css` e markup custom; core `styles/*` e temi propri sono parte del contratto del canvas.
- Azione: Adottare token, style slot e render prop; sostituire UI con Ant Design, verificare responsive, troncamento e dialog destroyOnHidden.
- Criterio di accettazione: Verifica tema consumer, resize, dialog e performance; prerequisito approvazione per cambi visuali incompatibili.
- Dipende da: STD-04
- Rischi/note: breaking, bump major

- Riconciliazione finale (2026-12-04): `lib/styles.css` 2527 → 1642 righe (−35,0%); colori letterali nelle dichiarazioni, commenti esclusi: 417 → 245 (−41,2%), di cui 382 → 232 hex, 27 → 5 rgb/rgba e 8 → 8 nomi di colore nello spettro H/S. Conteggio per occorrenza (non colori distinti); esclusi `transparent`, `currentColor` e riferimenti a token. Eliminati palette globali/host dark, vecchie regole cromatiche di dialoghi/footer/close/select/radio/spinner, shell/menu, selettori non emessi (verificati in sorgenti/test; preservati classi generate dinamicamente e classi del core) e duplicati esatti del merge. Le tre copie CSS pubblicabili sono rigenerate dal build e identiche al sorgente.
- Residui espliciti (eccezioni in `docs/ALIGNMENT-EXCEPTIONS.md`): layout flex/grid/posizionamento/overflow, separatori, dimensioni delle superfici specializzate, dock/pannelli core, editor formula e relativo layer sintattico/resize, gallery e campioni stili tabella, named templates, formato numerico negativo, spettro H/S, bordi campione, canvas stampa/padding; textarea clipboard/cell-editor invisibili con colori vincolati da task152. Le variabili UI residue sono alimentate da token nelle superfici React (shell, ribbon, dialoghi), non da fallback statici.
- Contratto: tema effettivo consumer (intera configurazione, se definita) → `setConfigProviderTheme` → default antd; canale consumer distinto, sincronizzato dal wrapper senza rimontaggio. `setTheme(Partial<ITheme> | null)` / `getTheme(): ITheme` invariati: merge/reset/copia di tutte le chiavi, override non-default sull'host per estensioni (nomi `ThemeTokens`), nessun effetto sui token della UI antd; default storici conservati solo come dati API. Tema workbook/core invariato. Breaking visuale documentato in JSDoc, Unreleased e MIGRATION. Dichiarazioni pubblicate ESM/CJS senza import antd/dayjs/@rc-component (B12). Test B5 ricondotti al comportamento solo per pin di stile migrati, ledger `docs/alignment/designer-test-ledger.md`.
- Gate sequenziali (2026-12-04): `npm run build`, `npm run typecheck`, `npm run lint` exit 0; rebuild e typecheck Designer exit 0 dopo il mapping delle chiavi ThemeTokens. Test `--maxWorkers=4`: Designer 202 file / 1451 test, Designer React 5 / 11, EN 1 / 2, IT 3 / 125, tutti verdi. Primo run Designer 201/202 file e 1450/1451 test (unico timeout preesistente di 5000 ms in data-dialog-controls/Text to Columns); retry integrale invariato 202/202 e 1451/1451. Nessuna modifica a gate, soglie, timeout, apps/dropin-check o toolchain. Avanzamento: 35/38 verificati.

### STD-06 – Rimuovere useEffect

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (tracce integrate nel ramo, gate completi verdi 2026-12-04; dettagli in docs/alignment/)
- Evidenza: Designer app.tsx:40, ribbon/controls.tsx:719, ribbon/ribbon.tsx:31/59 e pivot-panel.tsx.
- Azione: Derivare valori nel render, handler o useSyncExternalStore; lifecycle con ref callback/store, cleanup esplicito.
- Criterio di accettazione: Nessun useEffect non conforme, StrictMode e test cleanup.
- Dipende da: STD-04
- Rischi/note: breaking, bump major

### STD-07 – Suddividere file monolitici

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [~] ripresa (B14, 2026-12-05: soglia misurata dopo Prettier, 817 file oltre 100 righe). Prima chiusura: fatto e verificato (tracce integrate nel ramo, gate completi verdi 2026-12-04; dettagli in docs/alignment/)
- Evidenza: Core interaction.ts 3669 righe, workbook.ts 1654, worksheet.ts 1467; designer ribbon/menus.tsx 3469, designer.ts 1793; soglia ~100.
- Azione: Spezzare per responsabilità in tranche, motivare eccezioni generate/dati indivisibili; mantenere comportamento, test e benchmark ad ogni tranche.
- Criterio di accettazione: Inventario file >100 righe con motivazione o estrazione, performance e API verificate.
- Dipende da: STD-02
- Rischi/note: breaking, bump major per conflitti con API/namespace drop-in

### STD-08 – Adottare context + hook + componenti

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (tracce integrate nel ramo, gate completi verdi 2026-12-04; dettagli in docs/alignment/)
- Evidenza: Wrapper src/index.tsx classi SpreadSheets/Worksheet/Column; Designer src/store.ts ha già DesignerContext/useDesigner/useDesignerVersion con useSyncExternalStore e throw, ma non esportati dal barrel; nessun lib/main.ts.
- Azione: Esporre provider/context e hook pubblici, hook privati mutabili separati, throw fuori provider, provider estendibile; spostare stato trasversale, map complessi e colonne in componenti/hook.
- Criterio di accettazione: Test hook, provider, accessi programmatici e assenza prop drilling; benchmark no rerender su celle.
- Dipende da: STD-04, STD-06
- Rischi/note: breaking, bump major

### STD-09 – Adeguare stile TypeScript e naming

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (tracce integrate nel ramo, gate completi verdi 2026-12-04; dettagli in docs/alignment/)
- Evidenza: props.ts:85/143/150 any; designer dialogs/number-format.ts:164 gc:any; lint esclude props e generated.
- Azione: Sostituire any con unknown/generics, motivare as, interface oggetti/type union, nomi parlanti, niente ternari annidati e switch oltre 3 rami; callback onX/handleX; memo solo motivato.
- Criterio di accettazione: Lint e typecheck, review campionata ed inventario residui; test comportamenti.
- Dipende da: STD-02
- Rischi/note: breaking, bump major per restrizioni dei tipi pubblici

### STD-10 – Allineare date e formattazione

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (tracce integrate nel ramo, gate completi verdi 2026-12-04; dettagli in docs/alignment/)
- Evidenza: Core motore calc e formati Excel usa Date/seriali e ssf; date sono parte di I/O e API Workbook.
- Azione: Usare dayjs e locale nella UI, Intl.NumberFormat per lettura; valutare InputCurrency/Percent taco per input UI, distinguere artefatti Excel e semantica seriali.
- Criterio di accettazione: Test date, timezone, locale, valute, round-trip Excel.
- Dipende da: STD-04
- Rischi/note: breaking, bump major se contratto date/valute cambia

### STD-11 – Documentare e testare export pubblici

- Categoria: STD
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (2026-12-05: JSDoc e README in italiano dei 19 pacchetti pubblicabili, tracce docs3/docs/docsB/docsC/docsD integrate; gate completi verdi)
- Evidenza: README e CHANGELOG esistono, inventario API ampio; mancano barrel Sensei e documentazione sistematica per tutti export.
- Azione: JSDoc originale per ogni export, README TSX/peer, esempi prima/dopo; test logica pura e hook e verifica playground.
- Criterio di accettazione: Ogni export documentato e testato, coverage API e STATUS aggiornati.
- Dipende da: STD-03, STD-08
- Rischi/note: Non copiare JSDoc ufficiale.

### STD-12 – Adeguare workflow/release

- Categoria: STD
- Priorità: P1
- Sforzo: S
- Stato: [x] fatto e verificato (2026-12-04)
- Evidenza: CHANGELOG segue Keep a Changelog ma parte da 0.1.1, non [Unreleased]; commit richiesti oggi in italiano con prefisso, Sensei prevede inglese senza prefisso.
- Azione: Creare Unreleased e categorie; migrazioni prima/dopo; workflow un sotto-task alla volta, analisi CR prima di modifiche, bump/tag/release solo sviluppatore.
- Criterio di accettazione: Changelog e CLAUDE coerenti, npm lint/build e test come DoD.
- Dipende da: SENSEI-01
- Rischi/note: Questi due commit seguono richiesta esplicita utente; nomi pacchetti e registry invariati.
- Esecuzione: `[Unreleased]` già presente grazie agli item precedenti; completate le cinque categorie Sensei, spostata la rimozione dei default export in Removed con migrazione prima/dopo e corretto l'esempio Vite al named import. Aggiornata la checklist di migrazione per default export e peer React >=18.3.1; lo storico delle release è identico. Nessuna API o comportamento modificato, nessuna nuova voce consumer artificiale.
- Decisione: documentato in CLAUDE.md il workflow di un sotto-task, analisi impatto/requisiti e approvazione per CR, DoD sequenziale, changelog incrementale, convenzione commit Sensei (eccezione esplicita per allineamento), semver e pubblicazione a cura dello sviluppatore. CI esistente di sola verifica, registry npm pubblico, scope e versioni invariati; niente workflow publish, tag, release o bump. Raccomandazione major cumulativa per i breaking già introdotti (STD-03, peer React), da applicare a fine integrazione; le voci delle tracce future restano al supervisore (B9).
- Verifica sequenziale: `npm run build`, `npm run typecheck`, `npm run lint` exit 0; `npm test -w @sheetsmith/compat -- --maxWorkers=4` exit 0 (4 file, 255 test passati). Nessun workspace di codice toccato; compat eseguito come controllo aggiuntivo, gate completi al supervisore. Confronto delle 9 skill e AGENTS.md con la copia locale Sensei 0.2.0 identico; check documentale su categorie, storico release, migrazione e checklist superato; `git diff --check` verde. Nessun test o gate modificato.

### AGT-01 – Predisporre istruzioni agentiche

- Categoria: AGT
- Priorità: P1
- Sforzo: M
- Stato: [x] fatto e verificato (2026-12-04)
- Evidenza: AGENTS.md unico e specifico; manca CLAUDE.md pre-audit e .claude/skills/riskapp-*; sync sovrascrive AGENTS.
- Azione: Dopo sync preservare vincoli in CLAUDE e AGENTS locali per core, calc, designer e IO; usare @AGENTS.md e check versione skill.
- Criterio di accettazione: Nove skill aziendali aggiornate e AGENTS locali per moduli complessi; checklist riprendibile.
- Dipende da: SENSEI-01, STD-12
- Rischi/note: Non perdere clean-room e test integrity.
- Esecuzione: aggiunti `packages/spread-sheets/lib/AGENTS.md`, `packages/spread-sheets/lib/calc/AGENTS.md`, `packages/spread-sheets-designer/lib/AGENTS.md` e `packages/spread-sheets-io/lib/AGENTS.md`, con mappa dei sorgenti, vincoli tecnici, playbook per modifiche e riferimenti ai test. CLAUDE.md mantiene `@AGENTS.md`, tutti i vincoli preesistenti e ora rinvia alle quattro guide locali; documentata la verifica di versione e contenuto dopo ogni sync autorizzato.
- Decisione: guide locali sotto `lib/` dei moduli complessi, come da riskapp-lib-docs, non soggette alla rigenerazione Sensei; mappa ancorata ai sorgenti attuali e alle decisioni del supervisore, da aggiornare nei task che spostano le responsabilità. Nessuna skill per i consumatori anticipata (AGT-02), nessuna modifica a codice, API, manifesti, build, test o gate. Changelog non necessario perché il contratto consumer resta invariato.
- Verifica documentale: script Python di confronto byte per byte, conteggio dei 9 SKILL.md riskapp-* e frontmatter, AGENTS.md di radice identico alla copia locale Sensei 0.2.0, quattro guide locali presenti e link relativi validi, vincoli originali di CLAUDE.md preservati; `git diff --check` verde. Registry/latest non verificabili senza credenziali (decisione 4): audit Sensei resta [!], skill aziendali [x].
- Verifiche sequenziali: `npm run build`, `npm run typecheck`, `npm run lint` tutti exit 0. `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: 256 file e 6768 test passati, 1 file/1 test già skipped in baseline; `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: 125 file, 1106 test passati; `npm test -w @sheetsmith/spread-sheets-io -- --maxWorkers=4`: 10 file, 55 test passati. Tutti exit 0, conteggi identici alla baseline. Gate completi demandati al supervisore.

### AGT-02 – Pubblicare skill dei consumatori

- Categoria: AGT
- Priorità: P1
- Sforzo: L
- Stato: [x] fatto e verificato (2026-12-05: `skills/` in 19 pacchetti, `files: skills` nei manifesti, controllo drop-in con `--pack` verde)
- Evidenza: Nessuna skills/ nei manifesti files o tarball; guide Sensei lib-docs prescrivono skills/<dominio>/SKILL.md.
- Azione: Scrivere setup, API, React/provider, add-on, I/O, failure mode Wrong/Correct; in ogni package skills/ con frontmatter name/description, includere files: skills (pubblicazione diretta, non copia dist necessaria).
- Criterio di accettazione: npm pack --dry-run --json per tutti i pacchetti: skills presenti, esempi testati e coerenti con API finali.
- Dipende da: STD-11, CFG-06, AGT-01
- Rischi/note: Solo documentazione.

## Ordine di esecuzione consigliato

Sensei per primo (installazione da coordinare con npm workspaces: evitare un secondo lock concorrente; se necessario anticipare STD-01 come prerequisito tecnico della sola installazione); nessuna sicurezza P0, moderate fflate fix piccolo anticipato. Upgrade isolati, React e React DOM accoppiati. STD-01 e STD-02 anticipati rispetto alle config che ne dipendono, STD-03/04 prerequisiti al bundling. Per ogni item eseguire baseline pertinente più build/lint/typecheck/test prima di chiudere; non modificare soglie né test per farli passare.

1. SENSEI-01 – Acquisire e sincronizzare Sensei
2. SEC-01 – Aggiornare fflate
3. DEP-01 – Upgrade patch/minor tooling
4. DEP-02 – Valutare patch del riferimento ufficiale
5. DEP-03 – Major @noble/ciphers
6. DEP-08 – Major @noble/hashes
7. DEP-09 – Major @types/node
8. DEP-04 – Major jsdom
9. DEP-05 – Major Vitest
10. DEP-06 – Major React
11. DEP-07 – Major React DOM
12. DEP-13 – Major @types/react
13. DEP-14 – Major @types/react-dom
14. DEP-10 – Major tsup
15. DEP-11 – Major TypeScript
16. DEP-12 – Major Vite
17. SEC-02 – Bonificare advisory tooling
18. STD-01 – Migrare a npm workspaces
19. CFG-01 – Normalizzare runtime e script
20. CFG-02 – Correggere baseline e copertura dei controlli
21. CFG-03 – Rendere configurazioni TS e lint condivisibili
22. CFG-07 – Integrare tooling e CI standard
23. STD-02 – Riorganizzare lib/main.ts e import locali
24. STD-03 – Eliminare default export pubblico
25. STD-04 – Allineare stack React, Ant Design e peer
26. CFG-04 – Migrare bundler a Vite library mode + vite-plugin-dts
27. CFG-05 – Ottimizzare output, sideEffects e tree shaking
28. CFG-06 – Ripulire confezionamento e build stale
29. STD-05 – Tema e layout da ConfigProvider
30. STD-06 – Rimuovere useEffect
31. STD-07 – Suddividere file monolitici
32. STD-08 – Adottare context + hook + componenti
33. STD-09 – Adeguare stile TypeScript e naming
34. STD-10 – Allineare date e formattazione
35. STD-11 – Documentare e testare export pubblici
36. STD-12 – Adeguare workflow/release
37. AGT-01 – Predisporre istruzioni agentiche
38. AGT-02 – Pubblicare skill dei consumatori

## Decisioni di applicazione (supervisore, 2026-12-03)

L'utente ha autorizzato la fase 5 il 2026-12-03 con due indicazioni: «la priorità è seguire le regole della linea guida» e
«usa tutte le regole di buon senso per applicare le linee guida». Coder: Codex gpt-6.2-sol, effort high. Queste decisioni
rispondono alle "Domande aperte" e valgono per tutti gli item; chi riprende le applica senza richiederle.

1. **Priorità.** Regole di `LINEA GUIDA.md` e di frontend-sensei (`guidelines/_common` + `guidelines/lib`). In conflitto con
   la compatibilità drop-in vince sensei (breaking, bump major deciso dallo sviluppatore a fine lavoro: non toccare `version`).
2. **Restano obbligatorie perché non sono regole di stile:** le regole clean-room (mai leggere `*.min.js`/CSS ufficiali, `dist/`
   delle app, `node_modules/<scope-di-riferimento>`, `.vite`; mai copiare pixel, icone o JSDoc ufficiali), l'integrità dei test (mai
   indebolire o cancellare test, mai cambiare ciò che un gate misura) e i requisiti di prestazione (canvas, niente re-render
   React sulle celle). Un gate cambia solo per decisione scritta del supervisore in questa sezione.
3. **Buon senso = eccezione motivata, non scorciatoia.** Una regola si applica ovunque abbia senso; dove non ha un significato
   applicabile (es. "UI solo con Ant Design" per la griglia su canvas, "date solo dayjs" dentro il motore di calcolo che deve
   riprodurre i seriali Excel) si registra un'eccezione in `docs/ALIGNMENT-EXCEPTIONS.md` (file, regola, motivo in una riga).
   File di soli dati (cataloghi funzioni, stringhe di risorse, path di icone, tabelle generate) sono eccezioni alla soglia
   delle 100 righe; il codice no.
4. **SENSEI-01.** Il registry aziendale non è raggiungibile senza credenziali: non installare e non aggirare. Sincronizzare
   le guide dalla copia locale 0.2.0 (`/home/ubuntu/HDD/<refactoring-docs-clone>/frontend-sensei-main`: copiare
   `guidelines/_common` e poi `guidelines/lib` nella radice, come fa il suo CLI). Prima spostare le regole di progetto
   dell'attuale `AGENTS.md` in `CLAUDE.md` (sopra il blocco alignment), perché `AGENTS.md` viene rigenerato. L'item si chiude
   `[x]` con la nota "devDependency dal registry: in attesa di credenziali"; nella checklist di audit la riga sensei resta `[!]`.
5. **Dipendenze.** Un major alla volta. Se un major non può passare i gate per cause esterne (peer range di un altro
   strumento, API rimossa senza sostituto) si ripristina, si segna `[!]` con l'evidenza e si prosegue. DEP-02 (riferimento
   ufficiale 19.2.6): provare l'upgrade; si tiene solo se conformance, coverage API e drop-in restano verdi senza toccare
   test o gate, altrimenti si ripristina 19.2.5 e si segna `[!]` (riferimento congelato). DEP-10 (tsup 9) è assorbito da
   CFG-04 (migrazione a Vite library mode): si chiude insieme a CFG-04.
6. **Matrice.** Node >= 20; peer React `>=18.3.1` provato sull'ultima major; output ESM + CJS + UMD/script-tag restano
   (Vite library mode li supporta e sensei non li vieta); il globale `window.GC` della build script-tag non è un default export.
7. **Template `create-riskapp-app` non disponibile:** le config si allineano a ciò che le guide sensei dichiarano (Vite library
   mode, `vite-plugin-dts`, named export, peer), senza inventare `extends`; niente `publish.yml` per GitHub Packages (i nomi
   restano `@sheetsmith/*`); nessuna riformattazione di massa (niente prettier sull'intero repo).
8. **npm (STD-01).** Dopo la migrazione gli script di radice `build`, `typecheck`, `test`, `lint`, `coverage:api`,
   `dropin:check` devono esistere con lo stesso significato; `npm test --workspaces --if-present` deve eseguire tutti i test.
   Lo script `apps/dropin-check` può cambiare SOLO il package manager che invoca, non gli scenari né le asserzioni.
9. **Commit.** Uno per item: `chore(allineamento): <ID> <titolo>`; un item grande (STD-07) può avere più commit
   `chore(allineamento): <ID> <titolo> (tranche n)`. Nessun push.

## Decisioni di applicazione – Blocco B (supervisore, 2026-12-03)

Valgono le decisioni 1–9 qui sopra. Queste le completano per gli item che cambiano il contratto pubblico.
Dove una decisione autorizza a modificare test o gate, l'autorizzazione vale SOLO nei limiti scritti qui.

### B1 – Ordine e sessioni

- Fondazione, in serie su `chore/allineamento-standard`: STD-02 → CFG-04 (+DEP-10) → STD-03 → CFG-06 → CFG-05.
- Poi tre tracce in parallelo, ognuna su un proprio clone e un proprio ramo `align/<traccia>`, integrate dal supervisore:
  - **traccia core**: STD-07 e STD-09 su `packages/spread-sheets` (un commit per tranche);
  - **traccia designer**: STD-04 → STD-05 → STD-06 → STD-08 → STD-10, poi STD-07 e STD-09 su `packages/spread-sheets-designer*`
    e `packages/spread-sheets-react`;
  - **traccia altri**: STD-07 e STD-09 sugli altri pacchetti (`-io`, add-on, risorse, compat, apps, examples), poi STD-12 e AGT-01.
- In coda, in serie dopo l'integrazione delle tracce: STD-11, AGT-02, ripresa di DEP-04 e DEP-11.
- Una traccia tocca solo i propri pacchetti. Non modifica `CLAUDE.md`, `docs/ALIGNMENT-PLAN.md`, `package-lock.json` di root
  (salvo la traccia designer per i peer di STD-04) né file di altri pacchetti: registra l'avanzamento in
  `docs/alignment/<traccia>.md`. La checklist la aggiorna il supervisore a ogni integrazione.
- Gate di traccia (dopo ogni commit): build, typecheck, test e lint dei pacchetti toccati. Gate completi (compresi
  `coverage:api` e `dropin:check -- --pack`): dal supervisore sul ramo di integrazione, uno alla volta.

### B2 – STD-02 (lib/main.ts)

- In ogni pacchetto pubblicabile la sorgente della libreria passa da `src/` a `lib/` con `git mv` (storia conservata) e il barrel
  diventa `lib/main.ts` (o `main.tsx`); i barrel sono espliciti (`export { A, B } from './x.ts'`, `export type { T } from`), niente
  `export *` nel barrel pubblico. Import locali con estensione reale (`.ts`/`.tsx`).
- `src/` resta solo dove esiste un playground del pacchetto. Il playground comune resta `apps/playground` (eccezione motivata:
  monorepo con venti pacchetti, un playground per pacchetto sarebbe codice duplicato): registrarla in `docs/ALIGNMENT-EXCEPTIONS.md`.
- Nei test è ammesso SOLO l'aggiornamento meccanico dei percorsi di import (`../src/x.js` → `../lib/x.ts`). Nessuna asserzione cambia.
- Il numero di test per workspace prima/dopo deve coincidere e va riportato nel piano.

### B3 – STD-03 (niente default export)

- Nessun `export default` nei sorgenti pubblicati. Il core esporta per nome `GC` e i membri di primo livello del namespace
  (`Spread`, e gli altri che oggi stanno su `GC`), così che restino valide le forme
  `import * as GC from '@sheetsmith/spread-sheets'` (forma usata nella documentazione pubblica del prodotto di riferimento e nello
  scenario (a) del drop-in) e `import { GC } from …`. CJS: `require()` restituisce l'oggetto degli export con gli stessi nomi.
  Script tag: il globale `window.GC` resta (decisione 6).
- Cade solo `import GC from '…'` (default). È un breaking: `CHANGELOG.md` `[Unreleased]` con prima/dopo, `docs/MIGRATION.md` aggiornato.
- Autorizzazione sui test e sui gate, limitata a questo: (a) nei test e nelle fixture la riga `import GC from 'x'` diventa
  `import * as GC from 'x'` o `import { GC } from 'x'` (stessa cosa per `Designer`, wrapper React e simili), senza toccare le
  asserzioni; (b) la conformità dei tipi in `packages/compat` confronta il default ufficiale con il nostro `GC` per nome;
  (c) gli scenari di `apps/dropin-check` che importano il default passano alla forma namespace: il gate continua a misurare
  "stesso codice applicativo sui due pacchetti" con quella forma. Nessun'altra modifica a soglie, scenari o asserzioni.
- Gli add-on che estendono il namespace continuano a registrarsi su `GC.Spread.*`; se un add-on scrive oggi su un membro di primo
  livello di `GC`, quel membro va dichiarato nel core.

### B4 – CFG-04 (+DEP-10), CFG-05, CFG-06

- Vite library mode + `vite-plugin-dts`, entry `lib/main.ts`. Restano ESM + CJS + UMD/script-tag (decisione 6), gli stessi subpath
  e gli stessi nomi di file CSS in `styles/`. Si migra un pacchetto pilota (`-io`), si confronta `npm pack --dry-run --json`
  prima/dopo, poi gli altri. `tsup` esce dalle dipendenze (chiude DEP-10 e l'advisory residuo di SEC-02: ripetere `npm audit`).
- CFG-05 non rimuove formati né subpath; `sideEffects` preciso solo dove misurato.

### B5 – STD-04 / STD-05 (React, Ant Design, tema)

- `react`, `react-dom`, `antd` e `dayjs` diventano peer di `-designer`, `-designer-react` e `-react`; niente copia di React nel
  bundle. Il core (`packages/spread-sheets`) resta senza React e senza antd: è un motore con rendering su canvas
  (requisiti di performance di `CLAUDE.md`), eccezione motivata.
- Nel Designer i controlli che hanno un equivalente antd passano ad antd: dialoghi (`Modal`, `destroyOnHidden`), pulsanti, campi di
  testo e numerici, `Select`, `Checkbox`, `Radio`, `Tabs`, `Dropdown`/`Menu`, `Tooltip`, `Slider`, `ColorPicker`, `Tree`, `Table`
  per le liste. Restano nostri, con eccezione motivata: la griglia e tutto ciò che è disegnato su canvas, il ribbon come contenitore
  (antd non ha un ribbon: i suoi pulsanti e menu interni sono comunque antd), la barra della formula come editor, le linguette dei
  fogli, le gallery disegnate.
- Tema: i colori e le misure arrivano dai token di `ConfigProvider` (`theme.useToken()`), non da un tema proprio. `theme-default.ts`
  e le regole di colore in `styles.css` del Designer spariscono per i controlli antd; i temi CSS del core (`styles/*.css`, griglia)
  restano perché sono il tema del canvas, non della UI React.
- Conseguenza accettata dall'utente (sensei prevale): l'aspetto dei dialoghi e dei controlli del Designer non è più quello del
  prodotto di riferimento. Il contratto che resta è: struttura di configurazione, id dei comandi, nomi dei template, API pubblica
  del Designer, comportamento dei comandi sul workbook, modello di tastiera.
- Autorizzazione sui test del Designer, limitata a questo:
  1. restano INTATTI e devono passare tutti i test che asseriscono effetti sul workbook, comandi, undo/redo, valori, eventi,
     API pubblica, config/id/template, tastiera (Escape/Invio/Tab/frecce) e accessibilità per ruolo/nome;
  2. un test la cui asserzione riguarda SOLO tag, classi CSS, misure in pixel o colori di un controllo sostituito da antd può essere
     riscritto per verificare lo stesso comportamento passando da ruolo/etichetta (`getByRole`, `getByLabelText`); la parte di
     asserzione puramente geometrica/cromatica può cadere;
  3. ogni test toccato va in `docs/ALIGNMENT-TEST-LEDGER.md`: file, nome del test, asserzione prima, asserzione dopo, motivo;
  4. nessun file di test viene eliminato senza che il comportamento resti coperto altrove (indicare dove); `it.skip`/`it.todo` vietati;
  5. se un test di comportamento fallisce dopo la sostituzione, si corregge il codice, non il test.
- Gli scenari drop-in del Designer installano i nuovi peer (`antd`, `dayjs`) nel consumer: è l'unica modifica ammessa lì.

### B6 – STD-06, STD-08, STD-10

- STD-06: zero `useEffect`/`useLayoutEffect` nei pacchetti pubblicati; sottoscrizioni con `useSyncExternalStore`, montaggio con
  ref callback e cleanup. Se un caso non ha alternativa sensata, resta con commento che spiega perché e riga in
  `docs/ALIGNMENT-EXCEPTIONS.md`.
- STD-08: `SpreadSheets`, `Worksheet`, `Column` e `Designer` diventano `FC<XxxProps>`; provider + context + hook pubblico esportati
  (`useSpread…`/`useDesigner…`, throw fuori dal provider). L'accesso programmatico all'istanza passa da `ref`/hook. I nomi delle
  prop restano quelli attuali. Breaking per chi usava l'istanza di classe: prima/dopo nel changelog.
- STD-10: dayjs per le date mostrate/lette nella UI React. Il motore di calcolo, i seriali Excel, i formati numero e l'I/O restano
  come sono (semantica Excel): eccezione motivata.

### B7 – STD-07 / STD-09

- STD-07: soglia ~100 righe per file di codice. Divisione per responsabilità, senza cambiare comportamento né API; i file di soli
  dati (tabelle, cataloghi, risorse, tipi generati) sono esentati e vanno elencati nelle eccezioni. Dove dividere ancora darebbe
  frammenti senza senso (sensei: «ammesso solo se non c'è un modo sensato di dividere») il file resta e va motivato.
  Niente formatter, niente riscritture cosmetiche: si spostano blocchi, si aggiungono import/export.
  Nei test è ammesso solo l'aggiornamento dei percorsi di import. A ogni tranche: test del pacchetto e benchmark
  (`test/calc/performance.test.ts`, test di rendering) verdi.
- STD-09: niente `any` (→ `unknown`/generics), `as` solo con commento, niente ternari annidati. I tipi pubblici che il contratto
  di compatibilità dichiara `any` restano `any` nella firma pubblica con commento (li impone il contratto dei tipi misurato da
  `packages/compat`); l'`any` interno va tolto.

### B8 – Ripresa dei bloccati

- DEP-11: provare TypeScript 6.0.x (ultima versione dentro il peer di `typescript-eslint`); la 7 resta `[!]` finché il peer non la ammette.
- DEP-04: riprovare su Node 24 con jsdom latest; è ammesso uno shim di AMBIENTE in un setup file di Vitest che ripristini il default
  del browser per `font-family`, senza toccare l'asserzione di `task136-clipboard`. Se lo shim non basta, resta `[!]`.

### B9 – Decisioni prese durante le tracce (2026-12-04)

- Il core è diviso fra due tracce: `core` (radice di `lib/`, `calc/`, `pivot/`, `data/`, `report/`, `tablesheet/`) e `core2`
  (`lib/features/`, `lib/datacharts/`, `lib/gantt/`, `lib/pdf/`). La traccia `altri` è conclusa e integrata (merge `61dfc9d`, gate
  completi verdi): STD-07 e STD-09 chiusi per I/O, add-on, risorse e compat.
- STD-04, externals: `react`, `react-dom`, `antd`, `dayjs` e i loro subpath sono esterni nei formati ESM e CJS. Il bundle
  script-tag (IIFE) del Designer resta autosufficiente, con React/antd/dayjs inclusi: React 19 non pubblica build UMD e chi usa lo
  script tag non può fornire i peer come globali (eccezione motivata). Gli scenari script-tag del drop-in non cambiano.
- STD-04, typecheck (DECISIONE DI GATE): `skipLibCheck: true` solo nei `tsconfig.json` dei workspace che importano antd
  (`spread-sheets-designer`, `-designer-react`, `-react` se serve, `apps/playground`, `apps/designer-compare`, `examples/vite-designer`,
  `examples/vite-react`). Motivo: TS2430 dentro `@rc-component/image/es/PreviewGroup.d.ts`, presente in tutte le versioni ammesse dal
  range di antd 6 e anche in antd 5; non correggibile da noi senza patchare tipi installati. `tsconfig.base.json` resta
  `skipLibCheck: false`; core, compat, I/O e add-on restano col controllo completo. Il nostro codice resta `strict`.
- STD-04, tipi pubblicati: Designer e wrapper React non espongono tipi antd/dayjs/@rc-component; il tema usa il contratto strutturale `DesignerConfigProviderTheme`, compatibile con `ThemeConfig`. Il gate drop-in mantiene `skipLibCheck: false` e non cambia.
- STD-04, test: `task130-designer-a11y` «dialog roots keep role=dialog + aria-label but no aria-modal/aria-labelledby» si riscrive
  per ruolo + nome accessibile (antd `Modal` espone sempre `aria-modal` e `aria-labelledby`); voce nel test ledger. Per
  `task128-file-ui` può cambiare solo il modo di raggiungere il controllo, non le asserzioni su valori e callback.
- Le voci di changelog delle tracce stanno in `docs/alignment/<traccia>-changelog.md`; le porta nel `CHANGELOG.md` il supervisore
  (STD-12 e integrazione).
- CFG-05: l'ESM pubblicato NON è pre-minificato (la minificazione la fa il bundler del consumer): il primo tentativo, con ESM
  minificato, rompeva i consumer Vite (`ReferenceError` a runtime) ed è stato fermato dal gate drop-in.
- STD-08, wrapper script-tag: entry dedicati con la sola superficie globale di riferimento (`Column`, `SpreadSheets`, `Worksheet` per React; `Designer` per Designer React, anche debug); context, provider e hook restano export npm ESM/CJS. Il gate drop-in resta invariato.

- Traccia `wrappers` conclusa e integrata (merge `0de1ed7` + `9ce0490d`): STD-08, STD-06, STD-07, STD-09 sui due wrapper React.
  Il globale script-tag dei wrapper espone solo la superficie di riferimento (`Column`, `SpreadSheets`, `Worksheet`); provider,
  context e hook sono esportati dal barrel npm. `packages/compat/test/resolution.test.ts`: le quattro costruzioni `new X(props)`
  sono diventate controlli sui tipi delle prop (i wrapper sono `FC`). Eccezione accettata: un `useLayoutEffect` per wrapper che
  applica le prop cambiate all'istanza esistente dopo il commit (mount/unmount sono su ref callback).
- Tracce `core`, `core3` e `designer2` concluse e integrate (merge `30e9ecea`, `4d48a43e`, `689b0ea`), gate completi verdi.
  Classi pubbliche con molte decine di membri (`Worksheet` 395, `Workbook` 158, `WorkbookRenderer` 123, `GanttSheet`, `TableSheet`…)
  restano sopra soglia come eccezioni motivate nei file `docs/alignment/*-exceptions.md`: logica estratta in moduli, nella classe
  restano dichiarazioni e deleghe.
- Test jsdom del Designer: autorizzato `test/setup-env.ts` con i soli stub delle API del browser assenti in jsdom
  (`ResizeObserver`, `matchMedia`…), senza mock né soppressione di errori.
- STD-04 è diviso fra `designer` (dialoghi) e `designer3` (ribbon, menu, backstage, status bar, pannelli, dialoghi pivot).
- Segnalazione fuori perimetro (da pianificare a parte, non è allineamento): Find/Replace materializza tutte le coppie
  riga/colonna (`find/collect-results.ts`), O(righe×colonne), già così prima del refactoring.

### B10 – DEP-11, TypeScript 6.0.x (2026-12-04)

- AUTORIZZATO: la migrazione dei `tsconfig.json` richiesta da TypeScript 6 fa parte dell'item. TS 6 non include più
  automaticamente i pacchetti `@types/*`: nei workspace il cui typecheck fallisce per questo (compat e playground nel tentativo
  del 2026-12-04, e ogni altro che lo richieda) si dichiara in modo esplicito `compilerOptions.types` con i soli tipi ambientali
  realmente usati (es. `node`, `vite/client`). È una dichiarazione più esplicita, non un indebolimento: `strict` e tutte le altre
  opzioni di controllo restano identiche, `skipLibCheck` non cambia (vale solo B9 per i workspace antd), nessun `@ts-ignore`,
  nessuna esclusione di file dal typecheck.
- Se dopo questo restano errori di tipo reali nel NOSTRO codice dovuti a controlli più severi di TS 6, si correggono nel codice.
  Se restano errori dentro dichiarazioni di terze parti, l'item torna `[!]` con l'evidenza.
- La 7.0.x resta fuori (peer di `typescript-eslint` `<6.1.0`).

### B10 bis – DEP-11 e lo scenario drop-in (d) CommonJS (2026-12-04)

- Evidenza: con TypeScript 6.0.3 lo scenario `d-cjs-node` fallisce in `tsc --noEmit` NON per i nostri tipi ma perché il
  `tsconfig.json` dell'app di prova usa `"moduleResolution": "node10"`, che TS 6 tratta come opzione deprecata (errore finché non è
  dichiarato `ignoreDeprecations`). Tutti gli altri gate e gli altri 8 scenari erano verdi.
- DECISIONE DI GATE (supervisore), limitata a una riga: in `apps/dropin-check/templates/d-cjs-node/tsconfig.json` si aggiunge
  `"ignoreDeprecations": "6.0"` in `compilerOptions`. Nient'altro cambia in `apps/dropin-check`: `module: CommonJS`,
  `moduleResolution: node10`, `strict`, `skipLibCheck: false`, i sorgenti dell'app e le asserzioni restano identici. È ciò che un
  consumer CommonJS reale deve fare passando a TypeScript 6; lo scenario continua a misurare che un'app CJS con risoluzione
  classica tipizzi contro i tipi installati (`.d.cts`) e giri sotto Node e nel browser.
- Se con quella riga `tsc --noEmit` dello scenario segnala errori nei NOSTRI tipi, si correggono i tipi (non lo scenario).

### B11 – STD-11 e AGT-02: perimetro e criteri (2026-12-04)

La traccia `docs` li esegue sui pacchetti non-Designer; il Designer segue quando le tracce `designer`/`designer3` sono integrate.

**STD-11** — cosa significa «ogni export documentato e testato» (B11)

1. **Export pubblico** = ciò che un consumer può importare dal barrel `lib/main.ts(x)` di ogni pacchetto; per il core, anche le
   classi, gli enum e le funzioni pubbliche appese al namespace `GC` (il contratto dei tipi in `packages/compat/api-inventory.json`
   ne è l'elenco).
2. **JSDoc ORIGINALE, parole nostre.** VIETATO copiare, tradurre o parafrasare riga per riga la documentazione, i commenti o i
   file `.d.ts` del prodotto di riferimento (clean-room): si descrive ciò che fa IL NOSTRO codice leggendo la nostra implementazione
   e i nostri test.
   - Simboli dei barrel (componenti, provider, hook, funzioni, tipi, costanti): blocco JSDoc con descrizione, `@param`/`@returns`
     dove non ovvi, e un `@example` breve per componenti, provider e hook.
   - Core: ogni CLASSE/ENUM/funzione pubblica del namespace ha un JSDoc a livello di dichiarazione (che cosa rappresenta, quando si
     usa; un esempio minimo per le classi principali: Workbook, Worksheet, CellRange, Style, i manager). I MEMBRI: una riga di
     JSDoc dove il nome e la firma non bastano, dove il comportamento ha un vincolo (unità, indici 0-based, effetti su
     undo/eventi/ricalcolo) e SEMPRE dove il membro non è implementato o è parziale (dichiaralo: `@remarks Not implemented` ecc.,
     coerente con `docs/API_COVERAGE.md`). Non serve un commento vuoto di forma su getter/setter ovvi.
   - I tipi pubblicati del core sono generati dal contratto (`packages/spread-sheets/scripts/contract.ts`, senza commenti del
     fornitore): se è fattibile senza cambiare NESSUN tipo, fai arrivare i nostri JSDoc di classe anche nel `.d.ts` pubblicato
     (tabella di documentazione nostra letta dal generatore). Se non è fattibile in modo pulito, lascia i JSDoc nel sorgente e
     scrivilo nelle eccezioni: la conformità dei tipi (`packages/compat`) non deve cambiare di una virgola.
3. **README di ogni pacchetto**: a cosa serve, installazione con i peer, esempio minimo TS/TSX che funziona, API principali,
   e — dove c'è stato un breaking in questo allineamento (niente default export, wrapper `FC` con provider/hook, peer) — «prima/dopo».
4. **Test**: inventario `export → file di test che lo esercita` nel registro. Ogni export dei barrel deve avere almeno un test;
   logica pura e hook con Vitest. Aggiungi i test mancanti (test nuovi, veri: niente `skip`/`todo`, niente asserzioni vuote).
   I test esistenti non si toccano. `npm run coverage:api` deve dare numeri uguali o migliori (riportali prima/dopo).
5. STD-07 vale anche qui: i JSDoc non devono riportare sopra soglia file che le tracce precedenti hanno diviso; se un file supera
   ~100 righe SOLO per i commenti di documentazione, è un'eccezione ammessa (scrivila), non spezzarlo di nuovo.
   Tranche: un pacchetto o un'area del core per tranche (es. «core: Workbook/Worksheet», «core: stili e formati», «add-on»).

**AGT-02** — skill dei consumatori (dopo STD-11)
In ogni pacchetto pubblicabile del tuo perimetro: `skills/<dominio>/SKILL.md` con frontmatter `name` e `description`, secondo le
guide Sensei `lib-docs` in `.claude/skills/` (setup e peer, API principali, uso React/provider dove c'è, add-on, I/O, e i casi
d'errore tipici in forma «Wrong / Correct»). Gli esempi devono corrispondere all'API reale (compilali o coprili con un test).
Aggiungi `skills` al campo `files` del `package.json` del pacchetto e verifica con
`npm pack --dry-run --json -w <ws>` che le skill siano nel tarball e che nient'altro sia cambiato nel contenuto pubblicato.
Il campo `files` è l'UNICA modifica ammessa ai `package.json`.

- Tracce `core2` (merge `f43bc9f0`) integrata con gate completi verdi su TypeScript 6.0.3: STD-07 e STD-09 sono completi su tutto il core.
- DEP-11 chiuso con TypeScript 6.0.3 (B10, B10 bis).

### B12 – Integrazione del Designer (2026-12-04)

- Unite nel ramo le tracce `designer` e `designer3` (merge `5cca77fd`): Designer su Ant Design, tema da token, zero
  `useEffect`, FC + context/hook, date UI con dayjs, file divisi. Conflitto su `context-menu-items.ts` e
  `context-menu-registry.ts` (divisi due volte, da designer2 e da designer3): tenuta la versione di designer3, rimossi i moduli
  duplicati non più referenziati.
- Gate completi dopo il merge: rosso solo lo scenario drop-in (c) per `tsc` del consumer → i tipi pubblicati del Designer
  importavano `ThemeConfig` da antd. Decisione: il gate non si tocca; i tipi PUBBLICATI di Designer e wrapper non dipendono da
  tipi di antd/dayjs (tipo strutturale nostro per il tema, commit `f7b8c6b3`). Tema del consumer collegato nel wrapper React
  (`a0e210c3`). Gate completi verdi su `a0e210c3`.
- Misure sul ramo integrato (packages/*/lib): 3751 file; 86 sopra ~100 righe (dati/generati e classi pubbliche motivate);
  2 `useLayoutEffect` (wrapper, motivati); 0 classi React; 0 `export default`; 8 occorrenze di `any` (4 del contratto in
  `props.ts`); 290 file con antd.

### B13 – DEP-04, jsdom e Node 24 (2026-12-05)

- Runtime di sviluppo: **Node 24**, come nei repository FE aziendali (`.nvmrc` v24.x in tofu e bento). Sulla macchina è
  installato Node 24.23.0 (npm 11) accanto a Node 20; da questo item i gate del supervisore girano su Node 24.
  Aggiornare `.nvmrc`, `engines.node` del `package.json` di root (coerente con il requisito di jsdom latest), il testo
  «Compilare dai sorgenti» del README e la CI (usa già `.nvmrc`). I pacchetti pubblicati non dichiarano `engines`: non cambia.
- jsdom: portarlo alla latest. La regressione nota (`test/task136-clipboard.test.ts`, font predefinito dell'incolla HTML:
  jsdom recente restituisce la stringa «depends on user agent» dove un browser dà un font reale) si risolve SOLO con uno shim di
  AMBIENTE in un setup file di Vitest del core che ripristina il valore predefinito del browser per `font-family`
  (`'Times New Roman'`), senza toccare l'asserzione né il codice di produzione, e senza altri mock. Se con lo shim il test non
  passa, o se emergono altre regressioni che richiederebbero di cambiare asserzioni, l'item torna `[!]` con l'evidenza.
- Verifiche: tutti i test di tutti i workspace su Node 24 (conteggi prima/dopo), `npm audit` aggiornato.

### B14 – STD-07 ripresa dopo Prettier (2026-12-05)

- Contesto: con la `.prettierrc` aziendale (righe da 80) i file `.ts`/`.tsx` di `lib/` oltre 100 righe sono passati da 107 a
  817 (oltre 200: da 37 a 139). La soglia della REGOLA sensei «Dimensione dei file» si misura sul codice formattato: STD-07
  torna `[~]`. Decisione dell'utente (2026-12-05): suddividere.
- Perimetro: tutti i `lib/` dei pacchetti pubblicabili, esclusi `lib/generated/` (generato dal contratto) e i test.
- Tracce parallele, ognuna in un clone: `splitA` = `packages/spread-sheets/lib/features/`; `splitB` = il resto di
  `packages/spread-sheets/lib/`; `splitC` = `packages/spread-sheets-designer/lib/`, `packages/spread-sheets-io/lib/` e gli
  altri pacchetti.
- Il file originale resta al suo percorso come punto d'ingresso (ri-esporta o importa le parti): gli import da fuori perimetro e
  dai test non cambiano. API pubblica, side effect e loro ordine invariati; `coverage:api` invariato.
- Classi grandi (`Worksheet`, `Workbook`, interazione, Designer): si estraggono funzioni libere e helper che ricevono lo stato
  necessario; i metodi pubblici restano dichiarati nella classe e delegano. Niente mixin che cambino la forma dei tipi pubblici.
- Eccezioni ammesse (registro di traccia, poi riportate qui in `ALIGNMENT-EXCEPTIONS.md`): dati puri (dizionari di traduzione
  `resources.ts`, cataloghi dichiarativi come `calc/function-catalog.ts`, tabelle di temi e stili), e codice che non si divide
  in modo sensato con motivo concreto. Ogni pezzo diviso entro ~100 righe, fino a ~150 con motivo.
- Formattazione: Prettier solo sui file creati o modificati; `npm run format:check` entra nei gate di traccia e nei gate completi.
- Gate: gate di traccia dopo ogni commit; gate completi (incluso `dropin:check --pack`) a ogni integrazione.
- Alcuni test leggono il TESTO dei sorgenti o dei CSS (es. `task148-dialog-frame.test.ts` su `lib/dialogs/templates.ts` ed
  `extra-templates.ts`, test dei cursori e delle etichette su `lib/styles.css` e `styles/*.css`). Prima di dividere un file,
  cercane il percorso in `test/`: le porzioni asserite restano nel file letto dal test; i fogli di stile non si dividono.

## Domande aperte

- Come ottenere registry/credenziali autorizzate per Sensei e verificarne ultima versione? Nessun tentativo di installazione.
- Quale template/versione create-riskapp-app e configurazione condivisa è autorizzata per il workspace multipacchetto? Sensei non esporta preset.
- Quale matrice Node/browser, React peer e quali output CJS/UMD/subpath devono sopravvivere al major?
- Dove tracciare il nuovo contratto e come governare i gate drop-in quando Sensei impone breaking? Solo il supervisore può cambiare gate; nessun indebolimento durante refactor.
- Confermare se 19.2.5 resta riferimento congelato o se aggiornare a 19.2.6.
- Come conciliare skill root generate con guide AGENTS locali, e policy release npm pubblica/CI (niente GitHub Packages)?
- Confermare applicabilità dayjs/taco al motore puro e layout lib/src per workspace con playground comune, senza alterare semantica Excel oltre al contratto dichiarato.
- Verificare baseline eventualmente non verde prima di modifiche e decidere gestione dei difetti preesistenti.
