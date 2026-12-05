# Registro allineamento — core2

Branch: `align/core2`; perimetro: lib/features, lib/datacharts, lib/gantt, lib/pdf e soli percorsi import nei test core.
Decisione supervisore 04/12 01:05 recepita: mantenere tutti i moduli di ingresso esistenti; niente modifiche fuori perimetro.

## STD-07 — [x] Suddivisione file

- [x] Tranche 1 — font PDF: `fonts-manager.ts` (319), `truetype.ts` (422), `truetype-subset.ts` (465), `pdf-embedded.ts` (243), `pdf-fonts.ts` (232): 1.681 righe iniziali. Separare lettura, registrazione, selezione, subsetting e scrittura delle risorse, mantenendo export e import pubblici. Nessun cambio di comportamento o API; nessuna voce changelog consumer.
- Baseline documentata nel piano (STD-03): core 256 file / 6.768 test + 1 skip preesistente, Designer 125 / 1.106, compat 4 / 255.

  - Esito: 5 moduli originali mantenuti come entry point e 24 moduli interni estratti (29 file sorgente; 1.817 righe finali; massimo 100 righe). Suddivisione per metriche Base-14 e WinAnsi, parsing CSS, registry e fallback, directory/cmap/metadata/baseline TrueType, selezione e metriche dei glifi, ricostruzione e serializzazione delle tabelle e oggetti PDF.
  - API: confronto AST prima/dopo dei nomi esportati nei cinque entry point (24 export complessivi invariati); firme originali, identità della classe del manager e relativi override, ordine di scrittura delle risorse PDF e cache conservati. Nessun cambio al barrel pubblico, ai test (neppure agli import), ai gate, alle configurazioni o al comportamento visibile; nessuna voce di changelog o eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato. Conteggi prima da baseline STD-03, dopo dalle suite di questa tranche.
  - Restano 90 file sopra 100 righe da trattare (inventario aggiornato con `wc -l`); prossima sessione ancora STD-07, ad esempio il sottogruppo PDF rimanente (context, risorse, writer ed export).

- [x] Tranche 2 — pipeline PDF restante: `export.ts` (209), `pdf-context.ts` (690), `pdf-resources.ts` (329), `pdf-writer.ts` (299): 1.527 righe iniziali. Separare orchestrazione export, serializzazione dei valori e degli stream, registro risorse/rasterizzazione, trasformazioni e operatori del canvas. Mantenere i quattro punti di ingresso e le firme esistenti, senza modifiche fuori perimetro. Baseline: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255 (tranche 1).

  - Esito: mantenuti i quattro entry point, 30 moduli interni estratti (34 file sorgente; 1.634 righe finali). Writer separato in valori scalari/composti, buffer, codifica, compressione e metadata; export in tipi, metadata, costruzione documento e callback; risorse in stili, report, rasterizzazione, dizionari e registro; contesto canvas in livelli interni astratti distinti per stato, attributi/CTM, path, curve, paint, metriche/testo e registrazione immagini/stream.
  - Decisione tecnica: il contesto canvas è una classe interna (non esposta da `main.ts` o `internals.ts`); i livelli condividono la stessa istanza e stato, senza oggetti/callback aggiuntivi per le operazioni di disegno. I soli membri privati usati da altri livelli diventano `protected`; il costruttore concreto e il punto d'ingresso restano `PdfCanvasContext`. Confronto AST: tutti i 45 nomi esportati dai quattro entry point e tutti i 93 membri/firme/corpi del contesto conservati (salvo la visibilità interna); nessun cambio del barrel o della superficie API pubblica. Nessun test, import di test, gate, configurazione o changelog consumer modificato.
  - Eccezione: `pdf/pdf-resource-pool.ts` (111 righe, classe di 100 righe) resta unitario dopo aver estratto i costruttori dei dizionari/stream; interning, contatori, ordine di assegnazione dei riferimenti e flush formano un'unica responsabilità. Vedi `core2-exceptions.md`. Tutti gli altri file PDF sono ≤100 righe.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/pdf.test.ts test/pdf-truetype.test.ts`: exit 0; 5 file / 93 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario aggiornato con `wc -l`: 87 file >100 righe complessivi, 86 da fare e 1 eccezione motivata. PDF concluso; prossima sessione ancora STD-07 (ad esempio `datacharts/`).

- [x] Tranche 3 — datacharts: 4 file oltre soglia (2.500 righe): pipeline binding, tipi di configurazione e renderer (paint e paint-extra). Separazione per responsabilità; modello a oggetti, manager e pannello rinviati a tranche successiva per preservare identità dei prototipi; entry point invariati; baseline core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255 (tranche 2).

  - Esito: 4 entry point conservati e 51 moduli interni estratti (55 file sorgente, 2.751 righe finali, massimo 96 righe). Tipi suddivisi in enum, stili, testo, mark, assi, layout, encodings, filtri e configurazioni; binding in formattazione, aggregazione, filtri, categorie, ordinamento, vettori stock/range, dettagli e gerarchia; painting in modello/cache, scale, layout, grid, legenda e famiglie di plot. Separati i blocchi di rendering per pie/donut, rose/radial, sunburst, polar bars, funnel/waterfall e barre stacked/grouped.
  - Verifica AST: 122 nomi esportati invariati nei quattro entry point (85 + 11 + 22 + 4); 178 dichiarazioni originali identiche, quattro funzioni con soli blocchi estratti in helper (bindPlot, paintCartesian, paintFunnelWaterfall, paintPolar). Nessuna modifica a classi pubbliche, barrel pubblico, test, import dei test, gate, configurazioni o comportamento consumer. Nessuna voce changelog né eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario aggiornato con `wc -l`: 83 file >100 righe complessivi, 82 da fare e 1 eccezione motivata. Rimangono in datacharts il modello DataChart (512), il pannello (193) e il manager (127); potranno essere trattati insieme a un sottogruppo delle feature collegate ai grafici.

- [x] Tranche 4 — barcode: `barcode-args.ts` (324), `barcode-datamatrix.ts` (400), `barcode-ex.ts` (166), `barcode-linear.ts` (437), `barcode-pdf417.ts` (328), `barcode.ts` (625): 2.280 righe iniziali. Separazione per famiglia di codifica, correzione di errore, compattazione, disposizione moduli, argomenti e layout/disegno. I sei entry point e le firme restano invariati; nessun intervento fuori perimetro. Baseline tranche 3: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 6 entry point conservati e 42 moduli interni estratti (48 file sorgente, 2.298 righe finali; massimo 100 righe). Separati descrittori, conversione/validazione argomenti, costruzione record di paint, classe funzione e wiring prototipi; encoder lineari per simbologia, compattazioni PDF417 e ECC, DataMatrix (codeword, ECC, placement, finder, lettura), QR (dati/ECC, griglia, maschere), geometria e disegno canvas.
  - Verifica AST: 64 nomi esportati invariati nei sei entry point (23 + 13 + 9 + 3 + 10 + 6); 160 dichiarazioni/istruzioni top-level originali identiche, al netto del modificatore export. Le 56 istruzioni originali di encodeQR e le 8 del ramo PDF417 di barcodeArgsAccepted sono conservate nei rispettivi helper, in ordine. Identità delle classi e wiring del prototipo conservati. Nessun cambio al barrel pubblico, ai test (anche import), ai gate, alle configurazioni o al comportamento consumer; nessuna voce changelog né eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/barcode.test.ts test/barcode46.test.ts test/task101-barcode.test.ts test/task124-barcode.test.ts`: exit 0; 7 file / 261 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario; nessun server avviato.
  - Inventario verificato con `wc -l`: 77 file >100 righe complessivi, 76 da fare e 1 eccezione motivata. Tranche successiva ancora STD-07.

- [x] Tranche 5 — rendering grafici: `features/charts/paint-data-charts.ts` (322), `paint-decorations.ts` (383), `paint-series.ts` (559), `paint.ts` (470), `trendlines.ts` (334): 2.068 righe iniziali. Separare plot per famiglia, decorazioni, assi, legenda, layout e regressioni; entry point, firme e ordine operazioni canvas invariati. Baseline tranche 4: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255. Il modello paint-model resta per la tranche seguente.

  - Esito: 5 entry point conservati e 44 moduli interni estratti (49 file sorgente, 2.295 righe finali, massimo 95 righe). Separati il layout del grafico e le bande degli assi, griglia e titoli degli assi, voci e icone della legenda; plot per famiglia, coordinate, marker ed etichette; decorazioni (trendline ed error bar) e regressioni lineare/polinomiale, media mobile e formattazione delle equazioni.
  - Verifica AST: 19 nomi esportati invariati nei cinque entry point (1 + 2 + 2 + 4 + 10); 74 dichiarazioni top-level originali identiche su 77 (al netto del modificatore export). In `paintChart`, `drawAxes` e `drawLegend` i soli blocchi di layout, tracciamento assi e icona legenda sono estratti in helper, con ordine delle operazioni e ritorno anticipato per scatter/bubble preservati. Nessun cambio a barrel pubblici, classi, test (neppure agli import), gate, configurazioni o comportamento consumer; nessuna voce changelog né eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/chart-trendlines.test.ts test/charts-family-data.test.ts test/charts-family-elements.test.ts test/charts-family-scatter.test.ts test/charts-family-stacked.test.ts test/charts-family-stock.test.ts`: exit 0; 9 file / 143 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 72 file >100 righe complessivi, 71 da fare e 1 eccezione motivata. Prossima sessione ancora STD-07 (modello paint e accessori grafici, oppure altro gruppo coerente).

- [x] Tranche 6 — modello e serializzazione grafici: `features/charts/accessors.ts` (293), `chart-space.ts` (446), `color-schemes.ts` (107), `data-charts.ts` (238), `defaults.ts` (122), `dlabels.ts` (141), `paint-model.ts` (284): 1.631 righe iniziali. Separare accessori, riferimenti, creazione gruppi/serie/assi, stili, modello paint e scale, mantenendo gli entry point e le firme. Baseline tranche 5: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 7 entry point conservati e 33 moduli interni estratti (40 file sorgente, 1.772 righe finali; massimo 96 righe). Separati conversioni titolo/legenda/assi e testo, palette e tinte, label, default per assi e getter, rilevamento header/orientamento, riferimenti, costruzione delle serie e dei gruppi (incluso stock con volume), struttura e stili DataCharts, modello paint (tipi, colori, serie, gruppi e scale).
  - Verifica AST: 52 nomi esportati invariati nei sette entry point (7 + 9 + 4 + 9 + 14 + 5 + 4); 88 dichiarazioni top-level su 90 identiche, al netto del modificatore export. In `buildChartSpace` estratto il blocco di validazione e composizione stock; in `buildPaintModel` estratti raccolta serie/gruppi e calcolo scale, con un solo accumulatore locale per chart, senza allocazioni aggiuntive per cella e con ordine delle operazioni preservato. Identità della classe ColorSchemes e delle palette condivise mantenuta. Nessuna modifica a barrel pubblico, test (inclusi gli import), gate, configurazioni o comportamento consumer; nessuna voce changelog né eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/chart-accessors.test.ts test/chart-space.test.ts test/chart-headless.test.ts test/chart-series.test.ts test/charts-family-data.test.ts test/charts-family-elements.test.ts test/charts-family-scatter.test.ts test/charts-family-stacked.test.ts test/charts-family-stock.test.ts`: exit 0; 12 file / 150 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 65 file >100 righe complessivi, 64 da fare e 1 eccezione motivata. Prossima sessione ancora STD-07 (rimangono in charts le classi chart e series; in datacharts il modello, il manager e il pannello).

- [x] Tranche 7 — tipi cella, accessori e maschere di input: `features/cell-types.ts` (1191), `cell-extras.ts` (375), `input-mask.ts` (189): 1.755 righe iniziali. Separare classi e helper per tipo di cella, formattazione e parsing, disegno di checkbox/accessori, disposizione pulsanti, grammatica e applicazione maschere. Conservare i punti di ingresso, le firme, i prototipi e l'ordine delle operazioni; nessun intervento fuori perimetro. Baseline tranche 6: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 3 entry point conservati e 41 moduli interni estratti (44 file sorgente, 1.934 righe finali). Classi dei tipi cella distinte per responsabilità; formattazione e parsing, disegno testo/checkbox/toggle, editor DOM e autofit estratti; accessori divisi in insets, normalizzazione, misura/layout, glyph, paint, watermark e decoration; maschere divise in registro, grammatica, validazione, date e applicazione.
  - Verifica AST: 43 nomi esportati invariati nei tre entry point (22 + 15 + 6); 80 dichiarazioni/istruzioni top-level originali identiche al netto del modificatore export. Tutti i membri delle classi Base (31) e CheckBox (18) sono conservati sul prototipo/istanza originari, con 8 soli corpi delegati a helper: firme identiche e 55 istruzioni complessive estratte nello stesso ordine (per il paint checkbox, uso del riferimento al record privato props). Nessun cambio al barrel pubblico, test (neppure agli import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezione motivata: `features/cell-type-base.ts` (122 righe, 94 escludendo import, commenti e vuote) mantiene unitaria la classe pubblica estensibile, dopo estrazione della logica per parsing, disegno, misure ed editor. Ulteriore suddivisione delle firme e dei callback in classi altererebbe il prototipo o introdurrebbe deleghe non significative. Tutti gli altri file della tranche ≤100 righe (massimo 95).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/cell-extras.test.ts test/cell-types-api.test.ts test/task100-celltypes.test.ts test/task100-statusbar-inputmask.test.ts`: exit 0; 7 file / 209 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 63 file >100 righe complessivi, 61 da fare e 2 eccezioni motivate. Prossima sessione ancora STD-07.

- [x] Tranche 8 — sparkline: `features/sparkline-draw.ts` (712), `sparkline-ex.ts` (780), `sparklines.ts` (222): 1.714 righe iniziali. Separare disegno per famiglia, accesso agli argomenti, statistiche, validazione, record dei valori, registro delle funzioni e modello classico. Mantenere i tre entry point, firme, ordine di registrazione e prototipi. Baseline tranche 7: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 3 entry point conservati e 42 moduli interni estratti (45 file sorgente, 1.866 righe finali; massimo 90 righe). Separati i renderer canvas per famiglia, la geometria e le opzioni, il modello classico/setting, la gestione worksheet e la pittura di valori formula; per SparklineEx separati argomenti, statistiche, validatori, record per famiglie di grafici, funzioni calc, membri e wiring ES5, classi built-in e registrazioni.
  - Verifica AST: 51 nomi esportati invariati nei tre entry point (2 + 35 + 14); 136 dichiarazioni/istruzioni top-level identiche salvo modificatore export. Le 22 proprietà del registro privato RECORDERS sono estratte per famiglia con espressioni identiche e riaggregate nello stesso ordine; creazione delle funzioni di serie e dei prototipi conservata, nessuna allocazione nuova per cella. Nessun cambio al barrel pubblico, test (inclusi import), gate, configurazioni o comportamento consumer; nessuna voce changelog né eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/sparklines-ex.test.ts test/task116-sparklines.test.ts test/task101-sparklines.test.ts`: exit 0; 6 file / 110 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 60 file >100 righe complessivi, 58 da fare e 2 eccezioni motivate. Prossima sessione ancora STD-07.

- [x] Tranche 9 — rendering vettoriale di feature: `features/glyphs.ts` (742), `menu-icons.ts` (382), `shape-geometry.ts` (1431): 2.555 righe iniziali. Separare primitive, palette, selezione per famiglia e operatori di disegno, conservando entry point, firme, coordinate, ordine delle operazioni canvas e cache. Baseline tranche 8: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 3 entry point conservati, 70 moduli interni estratti (73 file sorgente; 2.885 righe finali, massimo 99 righe). Separati cache e primitive menu, clipboard e famiglie di pittogrammi; palette e simboli degli icon-set, cornici e filtro; per le forme, primitive geometriche, costruttori per famiglia, dispatcher di preset e renderer dei controlli. Nessuna nuova allocazione per cella.
  - Verifica AST: 10 nomi esportati invariati nei tre entry point (4 + 1 + 5); 125 dichiarazioni top-level su 129 identiche al netto del modificatore export e dell'indentazione. Le 195 clausole di selezione dei preset hanno gli stessi identificatori e corpi, salvo il ritorno booleano che indica al dispatcher l'avvenuta selezione; conservati i sette corpi dei rami menu estratti, la preparazione e le sei clausole delle frecce legacy, i due corpi dei controlli list box e scroll bar. Nessun cambio al barrel pubblico, test (inclusi gli import), gate, configurazioni o comportamento consumer; nessuna voce changelog né eccezione necessaria.
  - Decisione tecnica: il primo build è fallito per import relativi irrisolti di `shape-geometry.ts` nel bundling d.ts dell'entry internals (`./shape-path-dispatch.ts`, `./shape-control-paint.ts`, `./shape-geometry-paint.ts`, `./shape-geometry-types.ts`); mantenute le dichiarazioni e firme originali nell'entry point, con delega interna per il paint dei controlli. Nessuna modifica a `internals.ts` o al tooling; retry verde.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (retry).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/t80-glyphs.test.ts test/t80-filter-menu.test.ts test/shapes.test.ts test/task101-shapes.test.ts test/task81-shape-classes.test.ts test/shape-base.test.ts test/shape-anchors.test.ts`: exit 0; 10 file / 177 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 57 file >100 righe complessivi, 55 da fare e 2 eccezioni motivate. Prossima sessione ancora STD-07.

- [x] Tranche 10 — vista e configurazione Gantt: `gantt/appearance.ts` (234), `mapping.ts` (109), `view/arrows.ts` (226), `view/chart.ts` (617), `view/tiers.ts` (199), `work-time.ts` (130): 1.515 righe iniziali. Separare modelli di aspetto, conversioni date, intervalli lavorativi, formattazione/tick delle scale, geometria, connettori, taskbar, progress line e passaggi di disegno del grafico. Conservare entry point, firme, identità delle classi, ordine delle operazioni canvas e semantica delle date. Baseline tranche 9: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 6 entry point conservati e 28 moduli interni estratti (34 file sorgente, 1.636 righe finali, massimo 97 righe). Separati i tipi e le classi di aspetto, scala temporale e regole taskbar; conversioni date del mapping e intervalli lavorativi; calendario, parole chiave, etichette e tick delle scale; geometria dei connettori, routing e paint; geometria del grafico, date delle taskbar, sfondo, gridline, header, progress line e punti, taskbar e ordine di disegno delle righe.
  - Verifica AST: 57 nomi esportati invariati nei sei entry point (14 + 2 + 5 + 7 + 20 + 9); 113 dichiarazioni/istruzioni top-level su 115 identiche al netto del modificatore export. Gli 11 membri di GanttMapping restano sulla stessa classe, 9 identici e 2 con corpi trasferiti integri agli helper date. In drawGanttChart estratti i quattro passaggi di sfondo, gridline, righe e header con ordine delle operazioni preservato (FS/SS/FF sotto le taskbar, SF sopra); nessuna allocazione aggiuntiva per cella. Identità delle classi e chiamate instanceProperties conservate. Nessuna modifica a barrel pubblico, test (neppure gli import), gate, configurazioni o comportamento consumer; nessuna voce changelog né eccezione necessaria.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/gantt-calendar.test.ts test/gantt-mapping.test.ts test/gantt-style-rule.test.ts test/gantt-tiers.test.ts test/gantt-work-time.test.ts test/t80-gantt-arrows.test.ts test/task102-gantt-model.test.ts test/task102-gantt-view.test.ts`: exit 0; 11 file / 229 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 51 file >100 righe complessivi, 49 da fare e 2 eccezioni motivate. Restano in Gantt `project.ts` e `sheet/index.ts`, prossima sessione ancora STD-07.

- [x] Tranche 11 — modello e foglio Gantt: `gantt/project.ts` (804), `gantt/sheet/index.ts` (919): 1.723 righe iniziali. Separare task, grafo delle dipendenze, outline, scheduling, collegamento dati, griglia, disegno, interazioni e serializzazione. Conservare i due entry point, firme, prototipi e ordine delle operazioni; niente modifiche fuori perimetro. Baseline tranche 10: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 2 entry point conservati, 34 moduli interni estratti (36 file sorgente, 2.103 righe finali). Separati tipi e modello Task, setter delle date e durata, valori visualizzati, gestione grafo e indice delle dipendenze, inserimento/outline/ordinamento, passaggio scheduler, roll-up e scheduling manuale/sommari; binding dati, stili e valori griglia, chart e banda add-new, frecce e preview, hit test/tooltip/drag, scrittura/lettura JSON e upgrade tab.
  - Verifica AST: 9 nomi esportati invariati nei due entry point (5 + 4); 176 membri/firme/dichiarazioni di campo identici (Task 58, Project 61, GanttSheet 57). Dei 128 membri con corpo, 88 invariati, 37 identici dopo estrazione (al netto del riferimento alla vista interna di stato), 3 con soli blocchi estratti in helper (schedule, _paintChart, _upgradeToGanttSheet). Le viste interne puntano alla stessa istanza, senza copie o nuovi campi, e preservano i membri privati e l'identità dei prototipi pubblici; i metodi che usano super restano nella classe. Nessuna modifica a barrel pubblico, test (nemmeno import), configurazioni, gate o API consumer; nessuna voce changelog.
  - Eccezioni motivate: `gantt/task.ts` (111), `gantt/project.ts` (165), `gantt/sheet/index.ts` (339) conservano le classi pubbliche e le dichiarazioni sul prototipo originale, dopo estrazione della logica autonoma. Verificare `core2-exceptions.md`; tutti gli altri file sorgente della tranche ≤100 righe (massimo 99).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0, confermato dopo pulizia import.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0, confermato dopo pulizia import.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0 al retry; rimossi due import inutilizzati (`workingSlot` in `project-schedule.ts` e `task-display.ts`, stessi moduli comunque importati), nessuna variazione al codice eseguibile.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/gantt-anchor.test.ts test/gantt-project.test.ts test/gantt-scheduling.test.ts test/gantt-sheet.test.ts test/task102-gantt-model.test.ts test/task102-gantt-view.test.ts`: exit 0; 9 file / 466 test passati.
    - `git diff --check`: exit 0. Nessun retry di test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 52 file >100 righe complessivi, 47 da fare e 5 eccezioni motivate. Gantt concluso; prossima sessione ancora STD-07.

- [x] Tranche 12 — condizioni e formattazione condizionale: `features/cf-base.ts` (185), `conditions.ts` (658), `conditional-formatting.ts` (1466): 2.309 righe iniziali. Separare conversioni, valutazione per famiglia, serializzazione, modelli delle regole, trasferimento range e visual condizionali; preservare entry point, firme, prototipi e ordine delle operazioni. Baseline tranche 11: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 3 entry point conservati, 53 moduli interni estratti (56 file sorgente, 2.776 righe finali). Separati enum, conversioni, comparazioni, finestre data, sorgenti formula/lista, predicati numerici/testo/data/statistici e JSON di Condition; per la formattazione condizionale, modelli di regola, operandi, costruttori condition, serializzazione per tipo, range, trasferimento, statistiche, stili e visual (scale, data bar, icon set).
  - Verifica AST: 33 nomi esportati invariati nei tre entry point (9 + 3 + 21); 54 dichiarazioni top-level originali identiche su 60 (al netto del modificatore export); le sei classi con corpi estratti mantengono tutti i 185 membri e firme, di cui 162 membri identici e 23 con corpo delegato. Per 21 metodi il corpo estratto è identico dopo riconduzione della vista di stato allo stesso receiver; nei due dispatcher di valutazione e visual verificati setup, condizioni, 7 corpi dei case e 3 corpi dei rami visual, con stessa sequenza, early return, continue e stopIfTrue. Le viste interne accedono alla stessa istanza senza copie o nuovi campi, preservando prototipi e membri privati/protected. Nessuna modifica al barrel pubblico, test (nemmeno agli import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezioni motivate: `features/cf-rule-base.ts` (126), `conditions.ts` (196), `cf-normal-rule.ts` (190), `cf-data-bar-rule.ts` (108), `conditional-formatting.ts` (222) conservano le classi originali con campi, firme, accessor e override; estratte le responsabilità autonome. Vedi `core2-exceptions.md`. Tutti gli altri file della tranche ≤100 righe (massimo 90).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/task100-conditionalformatting.test.ts test/task100-datavalidation.test.ts test/task134-cf-dv.test.ts test/task140-cf-scale.test.ts`: exit 0; 7 file / 196 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 54 file >100 righe complessivi, 44 da fare e 10 eccezioni motivate. Prossima sessione ancora STD-07.

- [x] Tranche 13 — filtri, ordinamento, validazione e accesso ai dati: `features/filters.ts` (631), `filter-menu.ts` (384), `context-menu.ts` (101), `data-validation.ts` (368), `data-ranges.ts` (274): 1.758 righe iniziali. Separare sort e permutazione, modello filtro e JSON, menu per responsabilità, validatori e provider di range. Conservare entry point, firme, prototipi, ordine di esecuzione e prestazioni. Baseline tranche 12: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 5 entry point conservati e 43 moduli interni estratti (48 file sorgente, 2.092 righe finali). Separati ranking dei valori, cache delle chiavi e ordine di sort, riordino del source e permutazione in-place con traslazione formule/commenti; visibilità dei pulsanti, filtro/unfilter, eventi e JSON; menu per selezione valori, comandi, colori, sottomenu, dialoghi, disegno della lista/scrollbar e interazioni; validatori numerici, date, indirizzi e record/JSON; modello range, provider shadow e caricamento manager.
  - Verifica AST: 29 nomi esportati invariati nei cinque entry point (6 + 1 + 6 + 12 + 4); 36 dichiarazioni top-level di funzione/interfaccia identiche al netto del modificatore export, 2 con soli blocchi estratti (sortRange, filterMenu), firme invariate. Tutti i 125 membri/firme delle sette classi sono invariati (114 identici, 11 con corpo delegato), conservati i prototipi originali, i campi privati, il wiring instanceProperties e le chiamate overridable onFilter/reset. Le viste di stato puntano alla stessa istanza, anche durante le callback dei provider; nessuna copia dello stato e nessuna nuova allocazione per cella. Nessun cambio al barrel pubblico, test (nemmeno import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezioni motivate: `features/filters.ts` (204), `default-data-validator.ts` (182), `data-range-manager.ts` (109) e `data-range.ts` (102) preservano i contratti delle classi pubbliche dopo estrazione delle responsabilità autonome; vedi `core2-exceptions.md`. Tutti gli altri file della tranche ≤100 righe (massimo 79).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo corretti un delimitatore di commento e il tipo unione del discriminante menu, nessuna modifica alle firme pubbliche).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0 al retry (rimosso un import Range inutilizzato dalla vista interna).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/t80-filter-menu.test.ts test/sort-search-perf-contract.test.ts test/sort-value-order-supervisor.test.ts test/task100-datavalidation.test.ts test/task108-validation-edit.test.ts test/task155b-point-format-filter.test.ts`: exit 0; 9 file / 108 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 53 file >100 righe complessivi, 39 da fare e 14 eccezioni motivate. Prossima sessione ancora STD-07.

- [x] Tranche 14 — modello, serie e configurazione grafici: `features/charts/chart.ts` (685), `series.ts` (572), `datacharts/data-chart.ts` (512), `config-panel.ts` (193), `manager.ts` (127): 2.089 righe iniziali. Separare conversioni serie, stili, modello/range, JSON, geometria, rendering e pannello; conservare entry point, firme, prototipi e ordine di esecuzione. Baseline tranche 13: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: cinque entry point conservati e 51 moduli interni estratti (56 file sorgente, 2.526 righe finali). Separati modello delle serie e gruppi/assi, getter per famiglia, conversioni trendline/error bar, stili e opzioni; normalizzazione dei riferimenti, rebuild, orientamento, layout differito, combo, stili/label, JSON e rendering Chart; configurazione e tipi DataChart, ancore, JSON, elemento DOM e tooltip, gestione shift/ID/JSON del manager; host e widget del pannello, selezione tipo, proprietà e template.
  - Verifica AST: 22 nomi esportati invariati nei cinque entry point (4 + 8 + 6 + 1 + 3); tutte le 48 dichiarazioni top-level originali non-classe identiche, salvo il modificatore export. Le cinque classi conservano tutti i 134 membri/firme/campi (57 + 6 + 41 + 15 + 15): 107 membri identici e 27 con corpo trasferito, verificati statement per statement, ricomponendo i blocchi di rendering di DataChart e template del pannello. Le viste interne accedono allo stesso receiver senza copiare lo stato, conservando prototipo, private/protected, callback, sequenza delle operazioni e wiring instanceProperties/ownMembers. Nessun cambio ai barrel pubblici, ai test (neppure gli import), ai gate o alle configurazioni; nessuna voce changelog consumer.
  - Eccezioni motivate: `features/charts/chart.ts` (347) e `datacharts/data-chart.ts` (251) conservano le classi pubbliche e i rispettivi accessor, override e membri sul prototipo originale dopo estrazione delle responsabilità autonome (vedi `core2-exceptions.md`). Tutti gli altri file della tranche ≤100 righe (massimo 98).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0 (durante lo sviluppo rimosso l'import inutilizzato markerSymbol da series-type.ts; nessun cambio al codice eseguibile).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/chart-series.test.ts test/chart-accessors.test.ts test/chart-frame.test.ts test/chart-headless.test.ts test/chart-selection.test.ts test/charts.test.ts test/datacharts.test.ts test/datacharts-binding.test.ts test/datacharts-paint.test.ts test/t80-datacharts-surface.test.ts test/task102-charts.test.ts test/task102-datacharts-datarange-menu.test.ts`: exit 0; 15 file / 271 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario; nessun server avviato.
  - Inventario verificato con `wc -l`: 50 file >100 righe complessivi, 34 da fare e 16 eccezioni motivate. Datacharts e features/charts conclusi; prossima sessione ancora STD-07.

- [x] Tranche 15 — modello, operazioni e stili delle tabelle: `features/tables.ts` (1146), `table-ops.ts` (294), `table-style.ts` (422), `table-theme-data.ts` (160): 2.022 righe iniziali. Separare binding, mutazioni strutturali, rendering degli stili, serializzazione e classi dei temi/colonne; classificare i cataloghi statici dei temi come eccezioni B7. Entry point, firme e prototipi invariati. Baseline tranche 14: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: quattro entry point conservati e 39 moduli interni estratti (43 file sorgente, 2.322 righe finali; massimo 97 esclusa la classe Table). Separati modello, nomi/colonne, formule, binding e dirty rows, validazione e mutazioni strutturali, manager del foglio e dei temi custom; stile per ruolo, risoluzione palette/font, classi TableStyle/TableTheme/TableColumn, registro temi e serializzazione della tabella. I cataloghi statici dark, light, medium e professional sono lasciati intatti (eccezione B7 di soli dati).
  - Verifica AST: 40 nomi esportati invariati nei quattro entry point (17 + 6 + 12 + 5); tutte le 158 firme/membri delle sette classi conservati (120 identici, 37 corpi delegati e un costruttore con il solo blocco font estratto, verificato statement per statement). Identici 16 corpi di funzioni top-level; nella risoluzione stile verificati i tre rami header/footer/data, con la logica data estratta senza allocare oggetti aggiuntivi. Le viste interne accedono allo stesso receiver, mantenendo campi privati, prototipi, chiamate ai metodi originari e ordine di letture/scritture ed eventi. Nessun cambio a barrel pubblici, test (nemmeno import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezioni motivate: `features/table-model.ts` (473 righe; 92 membri della classe pubblica Table) conserva campi, firme e deleghe sullo stesso prototipo dopo estrazione delle responsabilità autonome; quattro file `table-theme-{dark,light,medium,professional}.ts` contengono solo dizionari statici di dati (verifica AST). Vedi `core2-exceptions.md`.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 47 file >100 righe complessivi, 26 da fare e 21 eccezioni motivate. Modello, operazioni e stili delle tabelle conclusi; prossima sessione ancora STD-07.

- [x] Tranche 16 — forme, oggetti flottanti e controlli: `features/shapes.ts` (1827), `floating-objects.ts` (217), `controls.ts` (263): 2.307 righe iniziali. Separare classi per responsabilità, geometria/ancoraggio, formule, rendering, gruppi e JSON; separare registro host, formula bar, name box e status bar. Conservare entry point, firme, prototipi e ordine delle operazioni. Baseline tranche 15: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: tre entry point conservati e 68 moduli interni estratti (71 file sorgente, 3.196 righe finali). Separati tipi, stili, default, formula/ancoraggio, snapshot, geometria, JSON e paint delle forme per famiglia; gruppi con layout, membership, trasformazioni e serializzazione; collezione con factory, rimozione, ricerca, grouping, nomi e ripristino gerarchico. Per gli oggetti flottanti: ancoraggio, host/interazioni, layout e JSON; per i controlli: registro host, caption, formula bar (testo/caret e binding), name box e status bar.
  - Verifica AST: 32 nomi esportati invariati nei tre entry point (16 + 3 + 13); 34 dichiarazioni top-level originali non-classe identiche salvo il modificatore export. Tutti i 383 membri/firme delle 17 classi sono conservati: 308 identici, 74 corpi delegati confrontati token per token dopo riconduzione delle viste interne allo stesso receiver, e un metodo con due blocchi estratti (FloatingObject._render: creazione host, layout e dispatch Picture verificati separatamente). Conservati i prototipi, i campi privati/protected, gli override con super, le chiamate statiche originali e i descriptor instanceProperties. Le viste di stato non introducono copie, nuovi campi o allocazioni per cella. FloatingObject e Picture restano nello stesso modulo per mantenere la dipendenza runtime instanceof/extends senza ciclo di inizializzazione. Nessun cambio al barrel pubblico, ai test (nemmeno import), gate o configurazioni; nessuna voce changelog consumer.
  - Eccezioni motivate: `features/shape-base.ts` (257), `shape-model.ts` (247), `shape-group.ts` (291), `shape-collection.ts` (207) e `floating-object.ts` (130) conservano i contratti, campi, accessor e override dei modelli originali dopo estrazione delle responsabilità autonome (vedi `core2-exceptions.md`). Tutti gli altri file della tranche ≤100 righe (massimo 94).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo corretti un riferimento al tipo dell'anchor e il membro privato _includeMember della vista interna).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 49 file >100 righe complessivi, 23 da fare e 26 eccezioni motivate. Forme, oggetti flottanti e controlli conclusi; prossima sessione ancora STD-07.

- [x] Tranche 17 — strumenti formula, scenari e struttura gerarchica: `formula-color.ts` (106), `formula-hints.ts` (113), `formula-panel.ts` (266), `scenario-panel.ts` (305), `scenarios.ts` (394), `outline-column.ts` (213), `outlines.ts` (501): 1.898 righe iniziali. Separare parsing, hint, comandi e binding, viste scenario e cattura/serializzazione, gerarchia e visibilità outline. Conservare i punti di ingresso, firme e prototipi. Baseline tranche 16: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: sette entry point conservati e 43 moduli interni estratti (50 file sorgente; 2.484 righe finali). Separati indirizzi A1 e span colorati, lingua/catalogo e parsing della chiamata formula, binding/formatter/command/hint del FormulaEditor; modello scenario, definizioni, apply/restore, cattura e JSON, layout e rendering del pannello; gerarchia per indentazione, checkbox/visibilità e JSON, albero outline, raggruppamento, collapse/expand, shift, run e JSON.
  - Verifica AST: tutti i 33 nomi esportati invariati nei sette moduli originali (6 + 9 + 5 + 1 + 7 + 2 + 3); 49 dichiarazioni top-level non-classe identiche salvo export interni. I 159 membri/firme delle sette classi sono conservati: 106 identici, 52 corpi delegati verificati token per token riconducendo le viste interne al receiver originale, un costruttore (ScenarioPanel) ricostruito esattamente reinserendo i tre blocchi DOM estratti. Campi, firme, identità e prototipi delle classi invariati; nessuna allocazione aggiuntiva per cella (solo aggregazione dei risultati di costruzione DOM del pannello). Nessuna modifica a barrel pubblico, test (nemmeno import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezioni motivate: `formula-panel.ts` (155), `scenario-panel.ts` (118), `scenarios.ts` (112), `outlines.ts` (230), conservano campi, firme, wiring/deleghe e accessor dei modelli originali dopo estrazione delle responsabilità autonome (vedi `core2-exceptions.md`). Tutti gli altri file della tranche ≤100 righe (massimo 99).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo corretti collisione dei nomi helper outlineGroups e tipo receiver nella costruzione di OutlineInfo).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 46 file >100 righe complessivi, 16 da fare e 30 eccezioni motivate. Formule, scenari e struttura gerarchica conclusi; prossima sessione ancora STD-07.

- [x] Tranche 18 — modello, dati, stili e registrazione slicer: `features/slicers/collection.ts` (224), `general-data.ts` (438), `install.ts` (192), `slicer.ts` (264), `state.ts` (176), `styles.ts` (243), `table-data.ts` (186): 1.723 righe iniziali. Separare aggregazione, indici/filtri, mutazioni dati, binding tabella, factory e ripristino, stili, serializzazione e hook di installazione. Conservare entry point, firme, prototipi, sequenza delle operazioni e registrazione differita. Baseline tranche 17: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: sette entry point conservati e 39 moduli interni estratti (46 file sorgente, 2.135 righe finali). Separati conversioni di cella, indici distinti, filtri e visibilità, aggregazione e mutazioni di righe/colonne; matrice e sincronizzazione con i filtri tabellari; factory, lookup, ripristino JSON e cache della collezione; default, binding, eventi e risoluzione degli stili di Slicer; liste, selezione, JSON e immagine; classi di stile/bordo, font e cataloghi; registrazione namespace, cache workbook e hook differiti.
  - Verifica AST: tutti i 28 nomi esportati nei sette moduli iniziali invariati (2 + 2 + 2 + 1 + 9 + 9 + 3), 62 dichiarazioni/istruzioni top-level non-classe conservate salvo gli export interni. Tutti i 210 membri delle dieci classi conservati: 170 identici, 38 corpi delegati confrontati riconducendo la vista interna allo stesso receiver, due membri parzialmente estratti (oggetto dei default del costruttore Slicer e calcolo delle righe visibili in TableSlicerData dopo il fallback con super). Restano invariati firma, identità, prototipo, campi, dispatch e sequenza delle operazioni; nessuna duplicazione di stato né allocazioni aggiuntive per cella. Nessun cambio al barrel pubblico, ai test (nemmeno import), ai gate, alle configurazioni o al comportamento consumer; nessuna voce changelog.
  - Eccezioni motivate: `features/slicers/general-data.ts` (205) e `slicer.ts` (240) conservano le classi pubbliche estensibili dopo estrazione delle responsabilità autonome; `collection.ts` e `table-data.ts` (107 ciascuno) contano rispettivamente circa 64 e 60 righe di codice della classe al netto di commenti, import e vuote. Vedi `core2-exceptions.md`. Tutti gli altri file della tranche ≤100 righe (massimo 98).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo ripristinato integralmente il commento iniziale di install.ts e corretti gli import value del registro namespace).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 43 file >100 righe complessivi, 9 da fare e 34 eccezioni motivate. Prossima sessione ancora STD-07: sottogruppo restante slicer (pivot/timeline, DOM, paint e view), oppure feature residue.

- [x] Tranche 19 — slicer pivot, timeline, DOM e canvas: `features/slicers/dom-slicer.ts` (164), `paint.ts` (475), `pivot-slicer.ts` (666), `timeline-view.ts` (658), `view.ts` (425): 2.388 righe iniziali. Separare modelli pivot, cache/JSON, layout, paint per responsabilità e interazioni DOM, conservando entry point, firme e prototipi. Baseline tranche 18: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: cinque entry point conservati e 54 moduli interni estratti (59 file sorgente, 2.794 righe finali). Separati i modelli DOM e pivot, connessioni, restore, binding, cache e serializzazione; per il canvas, layout della griglia e paint di lista, item, bordo, scrollbar, intestazione, icone e stili; per la timeline, calendario, layout e hit test, paint di intestazione, banda, cap e scrollbar, DOM e gesti di selezione. Per la vista slicer, registro DOM, anchor/layout, paint e hit test, click, selezione, scroll e geometria.
  - Verifica AST: tutti i 38 nomi esportati nei cinque entry point invariati (3 + 10 + 7 + 13 + 5); 120 dichiarazioni/istruzioni top-level non-classe identiche salvo export interni (incluse le due chiamate ownMembers). Tutti i 167 membri delle sette classi conservati: 144 identici, 22 corpi delegati ricostruiti esattamente riconducendo la vista interna allo stesso receiver, un costruttore (PivotTableTimelineSlicer) ricostruito reinserendo il blocco dei default. Il corpo di paintTimeline ricostruito esattamente reinserendo i tre blocchi di intestazione, banda e scrollbar. Conservati firme, prototipi, campi, dispatch, sequenza di letture/scritture, operazioni canvas ed eventi; nessuna copia di stato o allocazione aggiuntiva per cella. Nessuna modifica a barrel pubblico, test (nemmeno import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezioni motivate: `features/slicers/pivot-bound-slicer.ts` (132), `pivot-timeline-slicer.ts` (172), conservano i campi, le firme, i numerosi accessor e il wiring dei modelli sul prototipo originale dopo estrazione delle responsabilità autonome (vedi `core2-exceptions.md`). Tutti gli altri file della tranche ≤100 righe (massimo 92).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 40 file >100 righe complessivi, 4 da fare e 36 eccezioni motivate. Slicer conclusi; prossima sessione ancora STD-07, feature residue (paste-excel, threaded-comment-panel, workbook-managers e used-range, 1.629 righe iniziali).

- [x] Tranche 20 — feature residue: `features/paste-excel.ts` (475), `threaded-comment-panel.ts` (735), `used-range.ts` (101), `workbook-managers.ts` (318): 1.629 righe iniziali. Separare parsing e stili clipboard, DOM/binding dei commenti, unione degli intervalli e gestori workbook; mantenere entry point e prototipi. Baseline tranche 19: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: quattro entry point conservati e 32 moduli interni estratti (36 file sorgente, 1.866 righe finali). Separati tipi, font, colori, dichiarazioni e regole CSS, stili cella, griglia HTML e riconoscimento valori/date della clipboard; DOM, layout, filtri, binding, draft/post, mention, card, menu, editor e render dei commenti; unione dei box used range; gestori tematici, tab foglio e proprietà documentali con conversione e ripristino OOXML.
  - Verifica AST: tutti i 17 nomi esportati nei quattro moduli iniziali invariati (5 + 1 + 1 + 10), 52 dichiarazioni top-level non-classe identiche salvo export interni; ricostruiti esattamente i corpi di parseExcelHtml e detectPastedText reinserendo i blocchi estratti. Tutti i 75 membri delle cinque classi conservati: 60 identici, 13 delegati con corpi identici sul receiver originale, e due parzialmente estratti (costruttore e buildCard del pannello), ricostruiti esattamente reinserendo i blocchi DOM. Firme, campi, prototipi, sequenze di operazioni ed eventi invariati; nessuna duplicazione di stato né allocazione aggiuntiva per cella. Nessuna modifica a barrel pubblico, test (nemmeno import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Eccezione motivata: `features/threaded-comment-panel.ts` (208), conserva campi, documentazione del contratto, lifecycle e firme/deleghe sul prototipo originale (vedi `core2-exceptions.md`). Tutti gli altri file della tranche ≤100 righe (massimo 93).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo corretta la dichiarazione del filtro nella vista interna del pannello).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario verificato con `wc -l`: 37 file >100 righe complessivi, tutti eccezioni motivate; zero da fare. STD-07 concluso nella traccia core2. Prossima sessione: STD-09.

## Inventario STD-07

Conteggi iniziali da `wc -l` dei file TypeScript sopra 100 righe (relativi a packages/spread-sheets/lib).

| File                                        |      Righe | Stato              |
| ------------------------------------------- | ---------: | ------------------ |
| `datacharts/binding.ts`                     |   436 → 15 | diviso             |
| `datacharts/config-panel.ts`                |   193 → 93 | diviso             |
| `datacharts/data-chart.ts`                  |  512 → 253 | eccezione motivata |
| `datacharts/manager.ts`                     |   127 → 98 | diviso             |
| `datacharts/paint-extra.ts`                 |   471 → 10 | diviso             |
| `datacharts/paint.ts`                       |  1128 → 17 | diviso             |
| `datacharts/types.ts`                       |   465 → 20 | diviso             |
| `features/barcode-args.ts`                  |   324 → 47 | diviso             |
| `features/barcode-datamatrix.ts`            |   400 → 46 | diviso             |
| `features/barcode-ex.ts`                    |   166 → 51 | diviso             |
| `features/barcode-linear.ts`                |   437 → 14 | diviso             |
| `features/barcode-pdf417.ts`                |   328 → 64 | diviso             |
| `features/barcode.ts`                       |   625 → 23 | diviso             |
| `features/cell-extras.ts`                   |   375 → 21 | diviso             |
| `features/cell-type-base.ts`                |        126 | eccezione motivata |
| `features/cell-types.ts`                    |  1191 → 17 | diviso             |
| `features/cf-base.ts`                       |    185 → 6 | diviso             |
| `features/cf-data-bar-rule.ts`              |        109 | eccezione motivata |
| `features/cf-normal-rule.ts`                |        194 | eccezione motivata |
| `features/cf-rule-base.ts`                  |        126 | eccezione motivata |
| `features/charts/accessors.ts`              |    293 → 9 | diviso             |
| `features/charts/chart-space.ts`            |   446 → 17 | diviso             |
| `features/charts/chart.ts`                  |  685 → 352 | eccezione motivata |
| `features/charts/color-schemes.ts`          |    107 → 9 | diviso             |
| `features/charts/data-charts.ts`            |   238 → 79 | diviso             |
| `features/charts/defaults.ts`               |    122 → 7 | diviso             |
| `features/charts/dlabels.ts`                |   141 → 23 | diviso             |
| `features/charts/paint-data-charts.ts`      |   322 → 57 | diviso             |
| `features/charts/paint-decorations.ts`      |   383 → 26 | diviso             |
| `features/charts/paint-model.ts`            |   284 → 36 | diviso             |
| `features/charts/paint-series.ts`           |   559 → 32 | diviso             |
| `features/charts/paint.ts`                  |   470 → 86 | diviso             |
| `features/charts/series.ts`                 |   572 → 85 | diviso             |
| `features/charts/trendlines.ts`             |   334 → 52 | diviso             |
| `features/conditional-formatting.ts`        | 1466 → 233 | eccezione motivata |
| `features/conditions.ts`                    |  658 → 201 | eccezione motivata |
| `features/context-menu.ts`                  |   101 → 71 | diviso             |
| `features/controls.ts`                      |   263 → 13 | diviso             |
| `features/data-range-manager.ts`            |        109 | eccezione motivata |
| `features/data-range.ts`                    |        102 | eccezione motivata |
| `features/data-ranges.ts`                   |   274 → 23 | diviso             |
| `features/data-validation.ts`               |   368 → 11 | diviso             |
| `features/default-data-validator.ts`        |        183 | eccezione motivata |
| `features/filter-menu.ts`                   |   384 → 25 | diviso             |
| `features/filters.ts`                       |  631 → 206 | eccezione motivata |
| `features/floating-object.ts`               |        135 | eccezione motivata |
| `features/floating-objects.ts`              |    217 → 3 | diviso             |
| `features/formula-color.ts`                 |   106 → 75 | diviso             |
| `features/formula-hints.ts`                 |   113 → 75 | diviso             |
| `features/formula-panel.ts`                 |  266 → 156 | eccezione motivata |
| `features/glyphs.ts`                        |    742 → 4 | diviso             |
| `features/input-mask.ts`                    |    189 → 4 | diviso             |
| `features/menu-icons.ts`                    |    382 → 1 | diviso             |
| `features/outline-column.ts`                |   213 → 99 | diviso             |
| `features/outlines.ts`                      |  501 → 230 | eccezione motivata |
| `features/paste-excel.ts`                   |   475 → 35 | diviso             |
| `features/scenario-panel.ts`                |  305 → 118 | eccezione motivata |
| `features/scenarios.ts`                     |  394 → 112 | eccezione motivata |
| `features/shape-geometry.ts`                |  1431 → 92 | diviso             |
| `features/shape-base.ts`                    |        257 | eccezione motivata |
| `features/shape-collection.ts`              |        210 | eccezione motivata |
| `features/shape-group.ts`                   |        293 | eccezione motivata |
| `features/shape-model.ts`                   |        277 | eccezione motivata |
| `features/shapes.ts`                        |  1827 → 16 | diviso             |
| `features/slicers/collection.ts`            |  224 → 107 | eccezione motivata |
| `features/slicers/dom-slicer.ts`            |   164 → 10 | diviso             |
| `features/slicers/general-data.ts`          |  438 → 205 | eccezione motivata |
| `features/slicers/install.ts`               |  192 → 100 | diviso             |
| `features/slicers/paint.ts`                 |   475 → 23 | diviso             |
| `features/slicers/pivot-bound-slicer.ts`    |        137 | eccezione motivata |
| `features/slicers/pivot-timeline-slicer.ts` |        173 | eccezione motivata |
| `features/slicers/pivot-slicer.ts`          |   666 → 38 | diviso             |
| `features/slicers/slicer.ts`                |  264 → 248 | eccezione motivata |
| `features/slicers/state.ts`                 |   176 → 13 | diviso             |
| `features/slicers/styles.ts`                |   243 → 16 | diviso             |
| `features/slicers/table-data.ts`            |  186 → 108 | eccezione motivata |
| `features/slicers/timeline-view.ts`         |   658 → 23 | diviso             |
| `features/slicers/view.ts`                  |   425 → 12 | diviso             |
| `features/sparkline-draw.ts`                |    712 → 8 | diviso             |
| `features/sparkline-ex.ts`                  |   780 → 21 | diviso             |
| `features/sparklines.ts`                    |    222 → 7 | diviso             |
| `features/table-model.ts`                   |        478 | eccezione motivata |
| `features/table-ops.ts`                     |   294 → 12 | diviso             |
| `features/table-style.ts`                   |   422 → 13 | diviso             |
| `features/table-theme-dark.ts`              |        585 | eccezione motivata |
| `features/table-theme-data.ts`              |   160 → 20 | diviso             |
| `features/table-theme-light.ts`             |       1392 | eccezione motivata |
| `features/table-theme-medium.ts`            |       2155 | eccezione motivata |
| `features/table-theme-professional.ts`      |        604 | eccezione motivata |
| `features/tables.ts`                        |  1146 → 22 | diviso             |
| `features/threaded-comment-panel.ts`        |  735 → 208 | eccezione motivata |
| `features/used-range.ts`                    |   101 → 72 | diviso             |
| `features/workbook-managers.ts`             |   318 → 37 | diviso             |
| `gantt/appearance.ts`                       |    234 → 6 | diviso             |
| `gantt/mapping.ts`                          |   109 → 95 | diviso             |
| `gantt/project.ts`                          |  804 → 166 | eccezione motivata |
| `gantt/sheet/index.ts`                      |  919 → 341 | eccezione motivata |
| `gantt/task.ts`                             |        111 | eccezione motivata |
| `gantt/view/arrows.ts`                      |   226 → 81 | diviso             |
| `gantt/view/chart.ts`                       |   617 → 75 | diviso             |
| `gantt/view/tiers.ts`                       |   199 → 13 | diviso             |
| `gantt/work-time.ts`                        |   130 → 80 | diviso             |
| `pdf/export.ts`                             |   209 → 67 | diviso             |
| `pdf/fonts-manager.ts`                      |   319 → 79 | diviso             |
| `pdf/pdf-context.ts`                        |   690 → 32 | diviso             |
| `pdf/pdf-embedded.ts`                       |  243 → 100 | diviso             |
| `pdf/pdf-fonts.ts`                          |   232 → 90 | diviso             |
| `pdf/pdf-resource-pool.ts`                  |        111 | eccezione motivata |
| `pdf/pdf-resources.ts`                      |   329 → 15 | diviso             |
| `pdf/pdf-writer.ts`                         |   299 → 93 | diviso             |
| `pdf/truetype-subset.ts`                    |   465 → 81 | diviso             |
| `pdf/truetype.ts`                           |   422 → 85 | diviso             |

## STD-09 — [x] Adeguamento TypeScript e naming

- [x] Tranche 1 — PDF (intera cartella, 3.451 righe iniziali): audit TypeScript e condizionali, eliminazione delle asserzioni ridondanti, motivazione di quelle richieste dai contratti runtime, eliminazione dei ternari annidati e conversione delle catene oltre tre rami. Naming mirato, conservando notazioni matematiche/PDF e firme pubbliche. Nessuna modifica a percorsi, test, API pubblica o comportamento. Baseline tranche 20: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 63 file esaminati, 21 sorgenti modificati, 3.509 righe finali. Conversione dei ternari e delle catene di condizioni in selezione font, font fallback, metriche/baseline, operatori canvas, escaping, unità CSS, padding base64, data PDF e selezione delle tabelle TrueType. Tipi DOM e font affinati senza aggiungere allocazioni o validazioni runtime. Naming mirato (dimensioni della sorgente, costruttore di compressione); mantenute le notazioni standard per coordinate, matrici, canali RGB e campi sfnt/PDF, dove descrivono direttamente gli algoritmi.
  - Audit AST su tutti i 63 file prima/dopo: `any` 0 → 0, asserzioni `as` (inclusa const) 19 → 9, ternari annidati 26 → 0, catene if/else >3 rami 2 → 0, alias di oggetti 0 → 0. Firme dei moduli esportati identiche (confronto sintattico dei ri-export, dichiarazioni e membri delle classi). Asserzioni residue motivate nel codice e in `core2-exceptions.md`. Nessuna modifica ai punti di ingresso, ai test (nemmeno import), ai gate o al contratto consumer; nessuna voce changelog. Inventario STD-07 invariato (37 eccezioni motivate; nessun nuovo file sopra soglia).
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo corretto l'adattamento del tipo DOM di CompressionStream; preservato il percorso host/fallback senza copie).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/pdf.test.ts test/pdf-truetype.test.ts`: exit 0; 5 file / 93 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - PDF concluso per STD-09; prossima sessione: altra cartella del perimetro, ad esempio Gantt. STD-09 resta in corso.

- [x] Tranche 2 — Gantt (intera cartella, 3.880 righe iniziali): audit TypeScript, condizionali e naming mirato, mantenendo il contratto pubblico e la semantica del calendario, dello scheduling e del rendering. Baseline tranche 1: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 73 file esaminati, 25 sorgenti modificati, 3.932 righe finali. Eliminati ternari annidati in mapping, inserimento/ordinamento task, edit date grid, header e calendario; convertite le catene oltre tre rami in switch (mapping durata, interazioni chart, direzioni frecce). Tipizzazione delle tuple e rimozione delle asserzioni ridondanti; letture dinamiche JSON tramite l'helper esistente asRecord, senza introdurre validazioni o coercizioni nuove. Nove alias di oggetti esclusivamente interni convertiti in interface; mantenuti gli alias dei tipi usati nelle firme pubbliche per non cambiarne l'assegnabilità. Naming mirato per coordinate, confronto e geometria, invariata la matematica di calendario/rendering.
  - Audit AST sui 73 sorgenti prima/dopo: `any` 0 → 0, asserzioni `as` (inclusa const) 48 → 22, ternari annidati 9 → 0, if/else con >3 rami 4 → 0, alias di oggetti 21 → 12. Firme e ri-export pubblici invariati, incluse le firme dei membri delle classi; asserzioni residue e alias pubblici motivati in `core2-exceptions.md`. Nessun test, import di test, gate, configurazione o changelog consumer modificato. Inventario STD-07 aggiornato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra soglia.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Gantt concluso per STD-09; prossima sessione: datacharts (o sottogruppo coerente). STD-09 resta in corso.

- [x] Tranche 3 — datacharts (intera cartella, 3.813 righe iniziali): audit di tipi, condizionali e naming mirato, preservando configurazione, binding e rendering dei grafici, entry point e contratto pubblico. Baseline tranche 2: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 83 file esaminati, 35 sorgenti modificati, 3.891 righe finali. Eliminato l'any interno di lettura shape JSON (record unknown e interfacce delle sezioni opzionali, senza nuove validazioni); rimosse le asserzioni ridondanti su DOM, modello, enum, extent e binding degli eventi; tipizzate le strutture di configurazione e le letture dinamiche tramite l'helper esistente asRecord. Condizionali esplicitati per anchor shift, selezione famiglia/legenda, aree stacked e geometria polare; condivisa la classificazione dell'allineamento angolare; naming mirato degli anchor e degli inset. Conservati ordine delle operazioni, valori serializzati, fallback, cache e geometrie, senza allocazioni aggiuntive per cella.
  - Audit AST sui 83 sorgenti prima/dopo: `any` 1 → 0, asserzioni `as` (incluse const) 76 → 38, ternari annidati 12 → 0, if/else con >3 rami 1 → 0, alias di oggetti 0 → 0. Asserzioni residue commentate nel codice e motivate in `core2-exceptions.md`. Confronto AST degli entry point, tipi di configurazione e firme dei membri non privati delle classi: invariati, salvo il tipo JsonAny esclusivamente interno (nessuna esposizione da index, namespace o barrel pubblico). Nessun test, import di test, gate, configurazione o changelog consumer modificato.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante lo sviluppo mantenuta la vista strutturale dell'estensione dataManager, non presente nella firma WorkbookHost).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 aggiornato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra soglia; data-chart.ts 251 → 253. DataCharts concluso per STD-09; prossima sessione: sottogruppo coerente di features. STD-09 resta in corso.

- [x] Tranche 4 — barcode (tutti i moduli `features/barcode*.ts`, 2.314 righe iniziali): audit TypeScript, condizionali e naming mirato, preservando algoritmi di codifica, validazione, rappresentazione delle classi e rendering. Baseline tranche 3: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 49 file esaminati, 12 sorgenti modificati, 2.335 righe finali. Riutilizzato asRecord nelle letture dinamiche del valore e degli argomenti, tipizzati gli insiemi di valori numerici ammessi senza aggiungere controlli runtime. Esplicitati i ternari nella geometria, nei rapporti larghezza/altezza e nella selezione della sequenza Code 39; convertite in switch le catene UTF-8 e la macchina a stati della compattazione testuale PDF417, preservando ordine dei confronti, latch/shift e incremento dell'indice. Naming mirato per geometria, scaling e indice della compattazione; mantenute le notazioni consolidate dei codici e degli algoritmi matematici.
  - Audit AST sui 49 sorgenti prima/dopo: `any` 0 → 0, asserzioni `as` 13 → 4, ternari annidati 4 → 0, if/else con >3 rami 7 → 0, alias di oggetti 0 → 0. Confronto sintattico di 134 dichiarazioni/firme e ri-export invariato; asserzioni residue motivate nel sorgente e in `core2-exceptions.md`. Nessuna variazione a entry point, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: primo avvio exit 133 (Trace/breakpoint trap, interruzione del processo prima del riepilogo dei test); ripetizione identica, senza modifiche: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/barcode.test.ts test/barcode46.test.ts test/task101-barcode.test.ts test/task124-barcode.test.ts`: exit 0; 7 file / 261 test passati.
    - `git diff --check`: exit 0. Nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra 100 righe (massimo barcode 100). Barcode concluso per STD-09; prossima sessione: altro sottogruppo coerente di features, ad esempio cell types ed extras. STD-09 resta in corso.

- [x] Tranche 5 — tipi di cella, accessori e maschere di input (tutti i moduli `features/cell-*.ts` e `features/input-mask*.ts`, 2.015 righe iniziali): audit TypeScript, condizionali e naming mirato, conservando firme, prototipi, parsing Excel, layout e disegno. Baseline tranche 4: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 45 file esaminati, 28 sorgenti modificati, 2.103 righe finali. Riutilizzato asRecord per le letture dinamiche e il restore JSON; rimosse asserzioni ridondanti e inferenze any nei record degli stati; nessuna nuova validazione o coercizione runtime. Conversione dei ternari annidati in layout, disegno e formati cella, case folding, meridiem e quantificatori delle maschere; switch per allineamento checkbox e parsing della grammatica. Naming mirato e conversione dell'alias interno Entry in interface. Conservati ordine dei rami, valori raw, dispatch degli editor/formatter e prototipi.
  - Audit AST sui 45 sorgenti prima/dopo: `any` espliciti 0 → 0, asserzioni `as` 68 → 14, ternari annidati 19 → 0, if/else con >3 rami 2 → 0, alias di oggetti 1 → 0. Confronto sintattico di 290 dichiarazioni/firme e ri-export invariato (inclusi il tipo JsonRecord di defaults e props, senza asserzioni ridondanti). Asserzioni residue motivate nel sorgente e in `core2-exceptions.md`. Nessuna modifica a entry point, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/cell-extras.test.ts test/cell-types-api.test.ts test/task100-celltypes.test.ts test/task100-statusbar-inputmask.test.ts`: exit 0; 7 file / 209 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra soglia; cell-type-base.ts 122 → 126 righe. Tipi cella, accessori, stati e maschere conclusi per STD-09; prossima sessione: altro sottogruppo coerente (ad esempio conditional formatting e conditions). STD-09 resta in corso.

- [x] Tranche 6 — condizioni e formattazione condizionale (tutti i moduli `features/cf-*.ts` e `features/condition*.ts`, 2.776 righe iniziali): audit TypeScript, condizionali e naming; conservare firme, prototipi, semantica Excel e ordine della serializzazione. Baseline tranche 5: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 56 file esaminati, 36 sorgenti modificati, 2.852 righe finali. Riutilizzato asRecord per gli accessi dinamici ai record; le viste private dello stato sono ora interface e il contratto strutturale del foglio è tipizzato una sola volta nella vista. Rimosse asserzioni ridondanti, inferenze any nella lettura di array JSON e ternari annidati nelle finestre calendario, nel confronto temporale e nei visual delle regole. Switch per la selezione delle regole e la serializzazione, naming mirato dei valori e offset. Conservati null/undefined, valori raw, dispatch virtuale, ordine delle chiavi e confronti Excel, senza nuove validazioni o allocazioni per cella.
  - Audit AST sui 56 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as 113 → 86, ternari annidati 10 → 0, if/else con >3 rami 2 → 0, alias di oggetti 6 → 0. Confronto sintattico: 12 classi / 239 membri e firme, 18 ri-export e 64 firme di funzioni invariati; il solo helper interno scaleValue estende rawValue a unknown (non esposto dal barrel), perché accetta già i valori raw dei getter senza modificarli. Asserzioni residue motivate nel sorgente e in `core2-exceptions.md`. Nessuna modifica a test, percorsi import dei test, gate o configurazioni; nessuna voce changelog consumer.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/task100-conditionalformatting.test.ts test/task100-datavalidation.test.ts test/task108-validation-edit.test.ts test/task134-cf-dv.test.ts test/task140-cf-scale.test.ts`: exit 0; 8 file / 204 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra soglia. Aggiornate le righe dei quattro file già in eccezione (conditional-formatting.ts 233, conditions.ts 201, cf-normal-rule.ts 194, cf-data-bar-rule.ts 109). Condizioni e formattazione condizionale concluse per STD-09; prossima sessione: un altro sottogruppo coerente, ad esempio filtri, validazione e accesso ai dati. STD-09 resta in corso.

- [x] Tranche 7 — filtri, ordinamento, validazione e data range (moduli `features/filter*.ts`, `row-filter-state.ts`, `sort*.ts`, `data-range*.ts`, `data-validation.ts`, `default-data-validator.ts`, `validator*.ts`, `validation-address.ts`; 1.987 righe iniziali): audit TypeScript, condizionali e naming mirato, preservando firme, prototipi, coercizioni JSON, ordinamento e callback. Baseline tranche 6: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 46 sorgenti esaminati, 22 modificati, 2.025 righe finali. Tipizzati i campi del record di restore filtri e le viste di stato interne; riutilizzato asRecord per la deserializzazione permissiva; rimosse asserzioni ridondanti da provider, condizioni, DOM e cache sort. Esplicitati i rami annidati di selezione del filtro, dialoghi, colori e confronto valori; naming mirato sugli indici. Conservati gli accessi raw, il receiver dei callback, l'ordine dei confronti, la semantica di default e la permutazione dei record, senza allocazioni aggiuntive per cella.
  - Audit AST sui 46 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as (incluse const) 52 → 20, ternari annidati 11 → 0, if/else con >3 rami 0 → 0, alias di oggetti 2 → 0. Confronto sintattico di 199 dichiarazioni/firme/ri-export: 197 invariati, le sole due differenze riguardano RowFilterJSON e RowFilterState, tipi interni non esposti dal barrel; firme delle classi pubbliche invariate. Asserzioni residue motivate nel codice e in `core2-exceptions.md`. Nessuna modifica a test, percorsi import, gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/t80-filter-menu.test.ts test/sort-search-perf-contract.test.ts test/sort-value-order-supervisor.test.ts test/task100-datavalidation.test.ts test/task108-validation-edit.test.ts`: exit 0; 8 file / 96 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra soglia. Aggiornate le righe di filters.ts (206) e default-data-validator.ts (183). Filtri, ordinamento, validazione e data range conclusi per STD-09; prossima sessione: altro sottogruppo coerente, ad esempio sparkline. STD-09 resta in corso.

- [x] Tranche 8 — sparkline (tutti i moduli `features/sparkline*.ts`, 1.866 righe iniziali): audit TypeScript, condizionali e naming mirato; preservare costruttori ES5, dispatch di estensioni, valori raw, geometrie e API. Baseline tranche 7: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 45 sorgenti esaminati, 19 modificati, 1.937 righe finali. Riutilizzato asRecord per gli accessi dinamici al JSON e ai valori formula, eliminati cast ridondanti su array/valori di errore e sullo stato dinamico delle istanze. Esplicitate le condizioni di scala, colori, flattening, marker e barre, con naming mirato. Conservati valori raw, ordine dei confronti, dispatch dei getter fluent e costruttori ES5, senza allocazioni aggiuntive per cella.
  - Audit AST sui 45 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as 34 → 23, ternari annidati 20 → 0, if/else con >3 rami 0 → 0, alias di oggetti 0 → 0. Confronto sintattico di 189 dichiarazioni/firme/ri-export invariato. Asserzioni residue motivate nel sorgente e in `core2-exceptions.md`. Nessuna modifica ai test (neppure import), ai gate, alle configurazioni o al contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/sparklines-ex.test.ts test/task116-sparklines.test.ts test/task101-sparklines.test.ts`: exit 0; 6 file / 110 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; nessun nuovo file sopra soglia (massimo sparkline 95). Sparkline concluso per STD-09; prossima sessione: altro sottogruppo coerente di features, ad esempio charts. STD-09 resta in corso.

- [x] Tranche 9 — rendering e trendline dei grafici classici (tutti i moduli `features/charts/paint*.ts` e `trendline*.ts`, 2.626 righe iniziali): audit di tipi, condizionali e naming, preservando geometrie, regressioni, lettura raw del chartSpace e API. Il tipo condiviso JsonRecord e i relativi produttori saranno trattati nella tranche successiva del modello grafici per evitare modifiche a metà del contratto. Baseline tranche 8: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 56 sorgenti esaminati, 24 modificati, 2.709 righe finali. Ridotti i cast ridondanti su proiezioni chartSpace, array e valori opzionali; esplicitati layout, scelta del renderer, posizione delle label e delle barre d'errore, legenda e regressioni, con naming mirato. Conservati i valori raw, le formule numeriche, l'ordine di disegno canvas e le firme. Le asserzioni richieste per RGB, candele con valori mancanti e discriminanti letterali sono motivate nel sorgente e nel registro eccezioni.
  - Audit AST sui 56 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as 29 → 6, ternari annidati 27 → 0, if/else con >3 rami 9 → 0, alias di oggetti 2 → 0. Confronto di 93 dichiarazioni/firme/ri-export: 91 identici, 2 tipi interni (AxisFont, LegendEntry) convertiti in interface con stessi campi. Il tipo permissivo condiviso JsonRecord (in types.ts, fuori dal sottogruppo della tranche) e il typing dipendente restano da affrontare insieme al modello e alla serializzazione grafici. Nessuna modifica ai test (neppure import), ai gate, alle configurazioni o al contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/chart-trendlines.test.ts test/charts-family-data.test.ts test/charts-family-elements.test.ts test/charts-family-scatter.test.ts test/charts-family-stacked.test.ts test/charts-family-stock.test.ts`: exit 0; 9 file / 143 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; nessun nuovo file sopra soglia (massimo della tranche 99). Prossima sessione: modello e serializzazione grafici classici, incluso il tipo condiviso JsonRecord. STD-09 resta in corso.

- [x] Tranche 10 — modello e serializzazione dei grafici classici (moduli `features/charts/*.ts` esclusi paint e trendline, 3.560 righe iniziali): audit tipi, condizionali e naming; preservare il contratto pubblico dei record Chart/SeriesCollection e le forme JSON raw. Baseline tranche 9: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 71 sorgenti esaminati, 41 modificati, 3.661 righe finali. Tipizzate le proiezioni locali di gruppi, palette, assi, label e serie, i valori cella raw come unknown, i rettangoli parsed e il timer privato; rimossi cast ridondanti, esplicitati i rami di orientamento, mapping stock, gruppi, stili, getter, scale e layout mantenendo ordine dei campi, valori raw e formule. Nessuna allocazione aggiuntiva per cella.
  - Audit AST sui 71 sorgenti prima/dopo: any espliciti 1 → 1 (solo indice permissivo di JsonRecord nelle firme pubbliche Chart/SeriesCollection, conservato B7; il modello raw condiviso continua a usare lo stesso contratto), asserzioni as 86 → 16, ternari annidati 50 → 0, if/else con >3 rami 3 → 0, alias di oggetti 0 → 0. Confronto sintattico di 256 dichiarazioni/firme/ri-export: 255 identici, unica differenza interna ChartPrivateState._lnTimer (unknown → ReturnType<typeof setTimeout>); firme pubbliche invariate. Eccezioni residue motivate nel sorgente e in core2-exceptions.md. Nessuna modifica ai test, import di test, gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/chart-accessors.test.ts test/chart-space.test.ts test/chart-headless.test.ts test/chart-series.test.ts test/charts-family-data.test.ts test/charts-family-elements.test.ts test/charts-family-scatter.test.ts test/charts-family-stacked.test.ts test/charts-family-stock.test.ts`: exit 0; 12 file / 150 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; chart.ts 347 → 352, nessun nuovo file sopra soglia (altri file della tranche ≤100). Modello e serializzazione grafici conclusi per STD-09 con l'eccezione dell'indice JSON pubblico documentata; prossima sessione: altro sottogruppo coerente di features (ad esempio floating objects e shapes). STD-09 resta in corso.

- [x] Tranche 11 — modello forme e oggetti flottanti (moduli `features/shape*.ts` esclusi `shape-path*` e `shape-geometry*`, e `features/floating*.ts`; 2.905 righe iniziali): audit TypeScript, condizionali e naming mirato, preservando firme, prototipi, forme JSON raw, ancoraggi e gestione DOM/canvas. Baseline tranche 10: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 59 sorgenti esaminati, 28 modificati; 2.999 righe finali. Tipizzata l'inserzione interna di handle con generics, rimossi cast ridondanti ai tipi base/unknown, esplicitati i rami per preset connettore, restore dei tipi forma, geometria, estremi e anchor dei gruppi, allineamento del testo e stretch immagine. Rinominati alcuni identificatori locali del costruttore e del paint. Conservati ordine e numero delle chiamate ai getter virtuali, valori JSON raw e prototipi, senza nuove allocazioni per cella.
  - Audit AST sui 59 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as 241 → 216 (incluse le viste dello stato privato già motivate da STD-07), ternari annidati 11 → 0, if/else con >3 rami 2 → 0. Confronto di 444 dichiarazioni/firme/ri-export: 443 identici, unica differenza il metodo privato ShapeCollection._push reso generico per conservare il tipo di handle in ingresso; relativa vista interna tipizzata allo stesso modo. Firme pubbliche, export e prototipi invariati. Eccezioni residue motivate nel sorgente e in core2-exceptions.md. Nessuna modifica ai test (inclusi gli import), gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/shape-base.test.ts test/shape-anchors.test.ts test/task81-shape-classes.test.ts test/shapes.test.ts test/task101-floating-objects.test.ts test/task101-shapes.test.ts`: exit 0; 9 file / 208 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, nessun nuovo file sopra soglia; floating-object.ts 130 → 135, shape-collection.ts 207 → 210, shape-group.ts 291 → 293, shape-model.ts 247 → 277. Prossima sessione: rendering geometrico (`shape-path*`, `shape-geometry*`, glyph e menu-icon), non compreso nella tranche 11. STD-09 resta in corso.

- [x] Tranche 12 — geometria delle forme, glyph e icone menu (moduli `features/shape-path*.ts`, `shape-geometry*.ts`, `glyph*.ts`, `menu-icon*.ts`; 2.760 righe iniziali): audit tipi, condizionali e naming mirato; nessuna modifica a coordinate, operazioni canvas, palette, firme o API. Baseline tranche 11: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 70 sorgenti originali esaminati, 12 modificati e 1 helper interno aggiunto (71 sorgenti finali, 2.857 righe). Esplicitati i rami di selezione delle icone per posizione, direzione e palette, i percorsi callout e frecce circolari, i triangoli e le varianti paste; tipizzate le tuple tramite inferenza/return type e naming mirato. I valori geometrici, l'ordine delle operazioni canvas e i fallback originali (anche per indici non interi) restano immutati; nessuna nuova allocazione per cella.
  - Audit AST: any espliciti 0 → 0, asserzioni as 2 → 0, ternari annidati 43 → 0, if/else con >3 rami 2 → 0, alias di oggetti 0 → 0. Confronto sintattico di 142 dichiarazioni/firme/ri-export originali: tutte invariate. Il nuovo helper glyph-icon-selection.ts è solo interno, non modifica entry point, barrel, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog né nuova eccezione.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/t80-glyphs.test.ts test/t80-filter-menu.test.ts test/shape-base.test.ts test/shape-anchors.test.ts test/task81-shape-classes.test.ts test/shapes.test.ts test/task101-shapes.test.ts`: exit 0; 10 file / 177 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario STD-07 verificato: 37 eccezioni motivate, tutte le righe corrispondono al registro; nessun nuovo file sopra soglia (massimo della tranche 97). Rendering geometrico, glyph e icone menu conclusi per STD-09. Prossima sessione: altro sottogruppo coerente di features (ad esempio slicer). STD-09 resta in corso.

- [x] Tranche 13 — slicer: dati, collezioni, integrazione e binding pivot (moduli `features/slicers/data-*.ts`, `general-data.ts`, `table-data*.ts`, `pivot*.ts`, `collection*.ts`, `install*.ts`, `types.ts`, `index.ts`, `shapes-section.ts`; 2.402 righe iniziali): audit TypeScript, condizionali e naming, preservando firme, restore JSON raw, dispatch, selezione e cache. Rendering, stile e interazioni dei slicer restano per la prossima tranche. Baseline tranche 12: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 48 sorgenti esaminati, 22 modificati; 2.431 righe finali. Riutilizzato asRecord per letture di record JSON, cache, proprietà dinamiche e marker del renderer; rimossi cast ridondanti sui valori cella, condizioni, geometria, stile timeline e argomenti. Tipizzati i payload unknown dei restore e delle notifiche; esplicitato il fallback del nome della colonna pivot, mantenendo l'ordine delle letture, i valori raw, il dispatch originale, la selezione e le cache. Naming mirato sugli indici e sugli anchor. Nessuna nuova allocazione per cella.
  - Audit AST sui 48 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as 145 → 115 (incluse le viste dello stato privato già motivate da STD-07), ternari annidati 1 → 0, if/else con >3 rami 0 → 0, alias di oggetti 0 → 0. Confronto sintattico di 336 dichiarazioni/firme/ri-export: tutte invariate. Asserzioni residue motivate nel sorgente e in `core2-exceptions.md`. Nessuna variazione a entry point, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/slicer-data.test.ts test/slicer-object.test.ts test/slicer-ui.test.ts test/pivot42-slicer.test.ts test/task102-pivot-slicers.test.ts test/task102-slicers.test.ts`: exit 0; 9 file / 385 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; nessun nuovo file sopra soglia. Aggiornate le righe di pivot-bound-slicer.ts (137), pivot-timeline-slicer.ts (173), table-data.ts (108), install.ts (100). Prossima sessione: i restanti moduli slicer (modello Slicer, DOM, state, stile, paint e timeline). STD-09 resta in corso.

- [x] Tranche 14 — slicer: modello Slicer, DOM, state, stile, paint e timeline (61 moduli TypeScript residui di `features/slicers/`, 2.751 righe iniziali): audit tipi, condizionali e naming mirato. Preservare firme pubbliche, valori raw, ordine di dispatch e geometrie; baseline tranche 13: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 61 sorgenti esaminati, 25 modificati; 2.814 righe finali. Tipizzato il lettore strutturale interno delle voci slicer (eliminando i cast degli adattatori DOM) e il callback privato generico delle coordinate; riutilizzato asRecord per gli accessi raw a JSON e cataloghi dinamici, rimossi cast ridondanti. Esplicitati i rami di hit-test, selezione del colore/stile e ordinamento; naming mirato. Conservati dispatch, ordine delle operazioni canvas, bag raw, geometrie e fallback originali, senza allocazioni aggiuntive per cella.
  - Audit AST sui 61 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as 85 → 47, ternari annidati 4 → 0, if/else con >3 rami 2 → 0, alias di oggetti 0 → 0. Confronto sintattico di 355 dichiarazioni/firme/ri-export: 352 identici, due differenze interne (coord privato e input strutturale di orderedEntries, non esposto dal barrel), una annotazione esplicita di viewState equivalente al tipo inferito originario. Firme pubbliche e prototipi invariati. Asserzioni residue motivate nel sorgente e in core2-exceptions.md. Nessuna modifica a entry point, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/slicer-data.test.ts test/slicer-object.test.ts test/slicer-ui.test.ts test/pivot42-slicer.test.ts test/task102-pivot-slicers.test.ts test/task102-slicers.test.ts`: exit 0; 9 file / 385 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato. Il typecheck intermedio ha confermato che WorkbookHost non dichiara customSlicerThemes; conservata e motivata la proiezione strutturale, gate finali verdi.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; slicer.ts 240 → 248, nessun nuovo file sopra soglia. Slicer conclusi per STD-09. Prossima sessione: altro gruppo coerente di features (ad esempio modello e stili tabella). STD-09 resta in corso.

- [x] Tranche 15 — modello, binding, mutazioni e stili delle tabelle (44 moduli `features/table*.ts` esclusi i quattro cataloghi statici `table-theme-{dark,light,medium,professional}.ts`; 2.339 righe iniziali): audit TypeScript, condizionali e naming, mantenendo firme, prototipi, dati raw, ordine delle operazioni e prestazioni. Baseline tranche 14: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 44 sorgenti esaminati, 20 modificati; 2.384 righe finali. Tipizzati i record di binding e restore come unknown, riutilizzato asRecord per gli slot stile strutturali, rimossi cast ridondanti dal modello e dai costruttori tema, esplicitati i rami di scelta del tema, risoluzione dello stile e naming delle colonne vuote. Naming mirato. Conservati payload raw, ordine dei controlli, getter virtuali, prototipi e geometria; nessuna nuova allocazione per cella.
  - Audit AST sui 44 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as (esclusi as const) 50 → 35, ternari annidati 5 → 0, if/else con >3 rami 1 → 0, alias di oggetti 0 → 0. Confronto sintattico di 256 dichiarazioni/firme/ri-export: tutte invariate. Asserzioni residue motivate nel sorgente e in `core2-exceptions.md`. Cataloghi statici invariati; nessuna modifica a entry point, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/table-mutations.test.ts test/task101-tables.test.ts test/task109-tables.test.ts test/task111-table-borders.test.ts test/task132-tables.test.ts test/task141-tables-calc.test.ts`: exit 0; 9 file / 272 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test necessario, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; table-model.ts 473 → 478, nessun nuovo file sopra soglia (gli altri moduli della tranche ≤100). Modello e stili delle tabelle conclusi per STD-09. Prossima sessione: altro gruppo coerente di features, ad esempio strumenti formula, scenari, outline e controlli. STD-09 resta in corso.

- [x] Tranche 16 — strumenti formula, scenari, outline e controlli (moduli `features/formula*.ts`, `scenario*.ts`, `outline*.ts`, `control*.ts`, `status-*.ts`, `name-box.ts`; 2.926 righe iniziali): audit di tipi, condizionali e naming; conservare API, semantica dei record raw, eventi, gerarchia e rendering. Baseline tranche 15: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 66 sorgenti esaminati, 21 modificati; 2.972 righe finali. Esplicitati i rami di parsing delle chiamate formula, testo delle formule array, albero/shift outline, percorso delle icone scenario e valori iniziali della status bar. Ridotti cast ridondanti nei record scenario, OutlineInfo e status bar; conservati i valori raw di cella e restore, la precedenza dei delimitatori, le geometrie, le chiamate ai getter e il dispatch. Naming mirato; nessuna nuova allocazione per cella.
  - Audit AST sui 66 sorgenti prima/dopo: any espliciti 0 → 0, asserzioni as (esclusi as const) 148 → 139, ternari annidati (incluse sottoespressioni aritmetiche e template) 15 → 0, if/else con >3 rami 1 → 0, alias di oggetti 2 → 1 (alias pubblico FormulaEditorCommand, motivato). Confronto sintattico di 391 dichiarazioni/firme/ri-export: 390 identici, unica differenza la conversione del tipo interno FormulaEditorCommandTarget in interface con gli stessi membri. Le asserzioni residue sono motivate nel sorgente e in core2-exceptions.md; nessuna modifica a entry point, test (neppure import), gate, configurazioni o contratto consumer; nessuna voce changelog.
  - Gate sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts test/formula-color.test.ts test/formula-hints.test.ts test/formula-point.test.ts test/formula-panel-io.test.ts test/task102-formulapanel-calcengine.test.ts test/scenarios-data-outlines.test.ts test/outlines.test.ts test/task158-outline-strip.test.ts test/m5-controls.test.ts test/task100-statusbar-inputmask.test.ts test/task103-statusbar-format.test.ts`: exit 0; 14 file / 255 test passati.
    - `git diff --check`: exit 0. Prima sequenza anch'essa interamente verde; ripetuta dopo l'eliminazione del ternario residuo in outline-shift.ts. Nessun retry per fallimento, nessun server avviato.
  - Inventario STD-07 verificato con wc -l: 37 eccezioni motivate, tutte le righe corrispondono al registro; formula-panel.ts 155 → 156, nessun nuovo file sopra soglia. Strumenti formula, scenari, outline e controlli conclusi per STD-09. Prossima sessione: gruppo residuo dei moduli features (paste Excel, commenti threaded, gestori workbook, context menu, used range e aggregatori non ancora auditati; circa 2.146 righe); verificare l'inventario finale delle coperture STD-09 e i cataloghi statici. STD-09 resta in corso.

- [x] Tranche 17 — feature residue: paste Excel, commenti threaded, gestori workbook, context menu, used range e aggregatori (44 moduli, 2.146 righe iniziali); audit tipi, condizionali, naming e copertura finale STD-09, inclusi i cataloghi statici. L’audit AST trasversale rileva tre ternari residui in cell-type-value.ts, gantt/sheet/chart-hit.ts e gantt/view/chart-dates.ts: inclusi nella verifica di chiusura, senza riaprire altri sottogruppi. Baseline tranche 16: core 256/6.768 (+1 skip), Designer 125/1.106, compat 4/255.

  - Esito: 44 sorgenti residui esaminati (2.146 → 2.182 righe), 19 modificati; ulteriori tre correzioni puntuali nell'audit finale di tipi cella e Gantt, per 22 sorgenti modificati complessivamente. Eliminati cast ridondanti, tipizzati i record JSON raw con valori unknown, esplicitati i rami di selezione menu, formati clipboard, icone dei commenti e used range. Conservati i controlli e il dispatch originali, i valori raw, le firme, i prototipi, l'ordine delle letture e delle operazioni DOM/canvas; nessuna allocazione aggiuntiva per cella.
  - Audit AST dei 44 moduli prima/dopo: any espliciti 0 → 0, asserzioni as (esclusi as const) 36 → 14, ternari annidati 17 → 0, if/else con >3 rami 1 → 0, alias di oggetti 2 → 0. Confronto sintattico di 206 dichiarazioni/firme/ri-export su tutti i 47 moduli considerati (44 residui e tre correzioni finali): 205 invariati, unica differenza DraftStyle, tipo interno convertito da intersezione a interface con gli stessi campi. Nessuna variazione di API, test, gate, configurazioni o comportamento consumer; nessuna voce changelog.
  - Audit AST conclusivo su tutte le quattro cartelle: 984 file TypeScript, 52.332 righe; zero ternari annidati e zero catene if/else oltre tre rami; un solo any pubblico (features/charts/types.ts, contratto JSON già motivato). Residui: 796 asserzioni e 14 const assertion, 20 alias di oggetti/intersezione (12 Gantt pubblici, FormulaEditorCommand, 7 utility/intersezioni); motivazioni per proiezioni raw, viste strutturali, costruttori e contratti pubblici nel registro delle eccezioni e nel sorgente. I quattro cataloghi tabellari statici sono invariati, costituiti da import di tipo e dichiarazione di dati letterali, già eccepiti da STD-07. Tutti i gruppi di features e le intere cartelle datacharts, gantt e pdf sono coperti dalle tranche 1–17 di STD-09.
  - Gate sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file / 6.768 test → 256 file / 6.768 test passati, +1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file / 1.106 test → 125 file / 1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file / 255 test → 4 file / 255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0; 3 file / 34 test passati.
    - `git diff --check`: exit 0. Prima sequenza anch'essa verde; ripetuta dopo la tipizzazione esplicita unknown delle voci JSON. Nessun retry per fallimento, nessun server avviato.
  - Inventario STD-07 ricontrollato con wc -l: esattamente 37 file >100 righe, tutti eccezioni motivate (quattro cataloghi di dati e 33 file di codice); nessun nuovo file sopra soglia, nessun da fare. Aggiornati anche i conteggi obsoleti dei moduli già divisi sotto soglia. STD-07 e STD-09 conclusi nel perimetro core2.

## Richieste al supervisore

Nessuna.

STATO: TRACCIA COMPLETATA
