# Registro allineamento — traccia altri

Branch: `align/altri` (base `ec36e81`); working tree iniziale pulito.

## STD-07 — Suddividere file monolitici [x]

- [x] Tranche 1 — I/O: separare lettura/scrittura XLSX e SJS, scanner XML, disegni, feature e stili, installazione. 1.558 righe iniziali nei sette file sopra soglia; API e test immutati. Baseline storica e locale: 10 file, 55 test.

  - Separati per responsabilità: parser XML generico/scanner/righe; disegni, chart e anchor/base64; validazioni, formattazione condizionale, tabelle, commenti e hyperlink; colori/formati e lettori/scrittori stili; conversione SJS nodi/stili; import metadata e partial values; lettura XLSX, opzioni vista, serializzazione righe e metadata del pacchetto.
  - 7 sorgenti esistenti divisi, 33 moduli interni aggiunti. Entry point invariato; gli export dei vecchi moduli restano accessibili. Nessuna modifica a test, gate o API pubblica, nessun formatter; nessuna nuova allocazione per cella. Le verifiche sono state eseguite in sequenza.
  - `npm run build -w @sheetsmith/spread-sheets-io` — OK (ESM, CJS, UMD e tipi).
  - `npm run typecheck -w @sheetsmith/spread-sheets-io` — OK.
  - `npm test -w @sheetsmith/spread-sheets-io -- --maxWorkers=4` — OK: 10 file / 55 test prima e dopo.
  - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts` — OK: 4 file, 39 test.
  - `npm run lint` — OK.
  - File I/O più grandi dopo la tranche (`wc -l`): `xlsx-write-rows.ts` 95, `xlsx-read.ts` 91, `install.ts` 89, `drawing-write.ts` 87, `xlsx-write.ts` 86. Nessun sorgente I/O sopra 100.
  - Prossima tranche STD-07: `packages/compat/scripts/coverage.ts` (257 righe), unico sorgente ancora da fare; attenzione a non cambiare la misura di coverage. Tranche ridotta perché il resto del perimetro è già sotto soglia.

- [x] Tranche 2 — compat: suddiviso `scripts/coverage.ts` (257 righe, unico sorgente residuo sopra soglia).
  - Entry point (24 righe) conserva inizializzazione JSDOM, caricamento inventario e add-on; estratti riflessione runtime (27), fixture costruttori (50), conteggio classe/membri (47), conteggio per namespace (66) e report (79). Nessuna riscrittura delle misure, delle fixture, delle condizioni di errore o del testo del report. Nessuna modifica a API pubblica, test o gate.
  - `npm run build -w @sheetsmith/compat` — OK (1369 dichiarazioni inventariate; inventario invariato).
  - `npm run typecheck -w @sheetsmith/compat` — OK.
  - `npm test -w @sheetsmith/compat -- --maxWorkers=4` — OK: 4 file / 255 test prima e dopo.
  - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts` — OK: 4 file / 39 test.
  - `npm run lint` — OK.
  - `npm run coverage:api -w @sheetsmith/compat` prima/dopo — OK: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369. Per rispettare il perimetro, solo la destinazione di scrittura del report è stata rediretta con un preload temporaneo Node verso due file in `/tmp`; confronto `cmp` identico byte per byte, SHA-256 `9f59cd2597059ae68c966b7c35c4c8b6f46215de399184074c14b6da6fd99651`. Il gate compilato/eseguito conserva il criterio originale; nessun file di report di root modificato.
  - Inventario aggiornato con `wc -l`: nessun sorgente non-test oltre 100 righe. I maggiori rimasti: `spread-sheets-resources-it/lib/register.ts` 96, `spread-sheets-io/lib/xlsx-write-rows.ts` 95, `spread-sheets-io/lib/xlsx-read.ts` 91, `compat/scripts/inventory.ts` 91, `spread-sheets-io/lib/install.ts` 89.
  - STD-07 concluso; la prossima sessione inizia STD-09.

### Inventario STD-07 (wc -l, iniziale → attuale)

| File                                        | Righe (prima → dopo) | Stato  |
| ------------------------------------------- | -------------------: | ------ |
| `packages/compat/scripts/coverage.ts`       |             257 → 24 | diviso |
| `packages/spread-sheets-io/lib/drawings.ts` |             386 → 12 | diviso |
| `packages/spread-sheets-io/lib/features.ts` |              179 → 5 | diviso |
| `packages/spread-sheets-io/lib/install.ts`  |             129 → 89 | diviso |
| `packages/spread-sheets-io/lib/sjs.ts`      |             113 → 78 | diviso |
| `packages/spread-sheets-io/lib/styles.ts`   |              170 → 4 | diviso |
| `packages/spread-sheets-io/lib/xlsx.ts`     |              356 → 3 | diviso |
| `packages/spread-sheets-io/lib/xml.ts`      |             225 → 37 | diviso |

I file di test non sono oggetto di suddivisione (B7: solo percorsi import modificabili); inventario separato per trasparenza.

| Test                                                            | Righe | Stato                   |
| --------------------------------------------------------------- | ----: | ----------------------- |
| `packages/spread-sheets-barcode/test/addon.test.ts`             |   111 | eccezione motivata (B7) |
| `packages/spread-sheets-charts/test/addon.test.ts`              |   112 | eccezione motivata (B7) |
| `packages/spread-sheets-io/test/task115-drawings.test.ts`       |   216 | eccezione motivata (B7) |
| `packages/spread-sheets-io/test/task115-xlsx.test.ts`           |   235 | eccezione motivata (B7) |
| `packages/spread-sheets-io/test/task128-csv-import.test.ts`     |   108 | eccezione motivata (B7) |
| `packages/spread-sheets-languagepackages/test/addon.test.ts`    |   133 | eccezione motivata (B7) |
| `packages/spread-sheets-pdf/test/addon.test.ts`                 |   106 | eccezione motivata (B7) |
| `packages/spread-sheets-pivot-addon/test/addon.test.ts`         |   118 | eccezione motivata (B7) |
| `packages/spread-sheets-print/test/addon.test.ts`               |   116 | eccezione motivata (B7) |
| `packages/spread-sheets-resources-it/test/resources-it.test.ts` |   120 | eccezione motivata (B7) |
| `packages/spread-sheets-shapes/test/addon.test.ts`              |   110 | eccezione motivata (B7) |
| `packages/spread-sheets-slicers/test/addon.test.ts`             |   116 | eccezione motivata (B7) |

### Dati generati >100 righe (wc -l)

| File                                   | Righe | Stato                          |
| -------------------------------------- | ----: | ------------------------------ |
| `packages/compat/api-inventory.json`   | 71132 | eccezione motivata (soli dati) |
| `packages/compat/test/enum-facts.json` |  3163 | eccezione motivata (soli dati) |

## STD-09 — Stile TypeScript [x]

- [x] Tranche 1 — add-on (escluso I/O), risorse italiane e compat: 1.491 righe iniziali tra sorgenti e script, 13 workspace.
  - Esplicitate le asserzioni necessarie ai confini host/script-tag e alla riflessione del bundle; tolte quelle ridondanti nel registro cultura e nelle fixture. Eliminati i ternari annidati delle fixture e dell'inventario mediante ritorni anticipati e helper interni; switch per i tipi di dichiarazione nel contatore. Import locali degli script con estensione reale. Nessuna modifica a API pubblica, test, configurazioni, misure del gate o comportamento. Nessuna voce di changelog (refactor interno, Sensei).
  - Audit AST TypeScript sui 57 file di sorgente/script della tranche: 0 keyword `any`, 0 ternari annidati, 36 asserzioni `as` residue motivate in loco (conteggio AST include la doppia asserzione del marker). La catena di type guard AST rimasta e le dichiarazioni JS mancanti di JSDOM sono motivate in `altri-exceptions.md`.
  - `npm run build -w <ws>`, `npm run typecheck -w <ws>`, `npm test -w <ws> -- --maxWorkers=4` — OK su tutti i 13 workspace, in sequenza. Conteggi locali prima → dopo:
    | Workspace (prefisso @sheetsmith/)                                                                                                               |    File |      Test |
    | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------: | --------: |
    | spread-sheets-barcode                                                                                                                           |   2 → 2 |     6 → 6 |
    | spread-sheets-charts, -ganttsheet, -languagepackages, -pdf, -pivot-addon, -print, -reportsheet-addon, -shapes, -slicers, -tablesheet (ciascuno) |   1 → 1 |     4 → 4 |
    | spread-sheets-resources-it                                                                                                                      |   1 → 1 |     6 → 6 |
    | compat                                                                                                                                          |   4 → 4 | 255 → 255 |
    | Totale                                                                                                                                          | 17 → 17 | 307 → 307 |
  - `npm run coverage:api -w @sheetsmith/compat` prima/dopo — OK: 207/207 classi, 1796/1796 metodi, 252/252 enum, 1369/1369 dichiarazioni. Inventario rigenerato invariato; report in /tmp (preload solo per redirezione della destinazione, come tranche STD-07 compat), identico byte per byte con `cmp`, SHA-256 `9f59cd2597059ae68c966b7c35c4c8b6f46215de399184074c14b6da6fd99651`. Nessuna modifica a report di root.
  - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts` — OK: 4 file / 39 test, core non modificato.
  - `npm run lint` — OK. File maggiori (`wc -l`): risorse `register.ts` 99, compat `inventory.ts` 96, I/O `xlsx-write-rows.ts` 95, `xlsx-read.ts` 91, `install.ts` 89. Nessun nuovo sorgente sopra 100 righe.
  - Prossima sessione: STD-09 I/O, unico gruppo non trattato.
- [x] Tranche 2 — I/O: 1.972 righe iniziali in 47 moduli, oltre a benchmark e script di finalizzazione (49 file esaminati).
  - Tipizzata la struttura interna delle serie dei grafici senza `any`; eliminati i cast ridondanti, motivate in loco le asserzioni residue ai confini JSON, XML e host. Sostituite le condizioni annidate e le catene lunghe con guardie e switch, preservando le precedenze. Il benchmark mantiene esattamente dati, dimensioni, metriche e controllo finale; nessuna modifica ai test o ai gate, al barrel pubblico o alla semantica Excel. Nessuna nuova allocazione per cella, identity cache preservate. Nessuna voce di changelog: refactor interno.
  - Audit AST I/O (49 file): 0 keyword `any`, 0 ternari annidati, 0 catene if/else oltre tre rami, 29 asserzioni `as` motivate in loco. Audit finale dell'intero perimetro (106 file lib/scripts/bench): 0 keyword `any`, 0 ternari annidati, 65 asserzioni motivate, unica catena oltre tre rami già motivata in `altri-exceptions.md` (type guard AST di compat).
  - `npm run build -w @sheetsmith/spread-sheets-io` — OK (ESM, CJS, UMD e tipi).
  - `npm run typecheck -w @sheetsmith/spread-sheets-io` — OK.
  - `npm test -w @sheetsmith/spread-sheets-io -- --maxWorkers=4` — OK: 10 file / 55 test prima e dopo; nessun test toccato.
  - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts` — OK: 4 file / 39 test; core non modificato.
  - `npm run lint` — OK. Tutti i gate eseguiti in sequenza.
  - Inventario aggiornato con `wc -l`: nessun sorgente non-test sopra 100 righe. Maggiori rimasti: `spread-sheets-resources-it/lib/register.ts` e `spread-sheets-io/lib/install.ts` 99, `spread-sheets-io/lib/xlsx-write.ts` 98, `spread-sheets-io/lib/xlsx-write-rows.ts` 97, `compat/scripts/inventory.ts` 96, `spread-sheets-io/lib/xlsx-read.ts` 93.
  - STD-09 concluso; nessun item residuo di questa traccia nel perimetro autorizzato. Le verifiche globali e l'integrazione restano al supervisore.

## Richieste al supervisore

Nessuna.

STATO: TRACCIA COMPLETATA
