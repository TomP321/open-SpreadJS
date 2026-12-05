# Allineamento – traccia core3

Branch: `align/core3` (base cfe0250; working tree iniziale pulito).
Regole B1/B7: una tranche per sessione, API e comportamento invariati, punti di import originari mantenuti.
Perimetro: data, report, tablesheet e soli file P–Z indicati dal supervisore.

- [x] STD-07 – Suddivisione file monolitici (11 tranche verificate; inventario completo)
- [x] STD-09 – Stile TypeScript (10 tranche verificate)

## Tranche STD-07

- [x] 1 – stampa: modello, paginazione, disegno delle pagine e documento browser (`print.ts`, `print-doc.ts`, 1.971 righe iniziali). Separare le responsabilità in `lib/print/`, mantenere gli export e le classi originali nei punti di import; delegare la geometria e le operazioni interne. Nessuna modifica ai test, API o configurazioni. Baseline verificata nella traccia core: core 6.768 test/256 file + 1 skip preesistente, Designer 1.106/125, compat 255/4.

  - Esito: 2 moduli originari ridotti ad aggregatori (22 e 39 righe), 40 moduli interni estratti (42 file sorgente, 2.170 righe finali). Separati formati carta e opzioni, gestione dell'area e del contenuto, suddivisione per assi e modelli pagina, layout della stampa, disegno dei bordi, celle e overflow, intestazioni, immagini, documento browser, cache print-line e hook di preview. Tutti i moduli estratti ≤88 righe tranne `print/print-info.ts` (287 righe), eccezione motivata nel registro dedicato: mantiene i membri e lo stato privato della classe; delega coercizione, geometria, serializzazione e lettura area.
  - Evidenza AST prima/dopo rispetto a HEAD iniziale: 26 export di `print.ts` e 18 di `print-doc.ts` identici per nome; firme e ordine dei membri di PaperSize (16), PrintInfo (61), SheetPageInfo (16), WorksheetPaginator (17), WorkbookPaginator (8) invariati. Ordine dei passaggi di disegno mantenuto; nessuna modifica ai percorsi caldi del renderer a schermo, nessuna nuova allocazione per cella di strutture dati. Nessuna modifica al barrel pubblico, configurazioni o test (nemmeno import), nessuna voce di changelog necessaria (nessun cambiamento visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (corretto durante l'estrazione il tipo dell'accessor sovraccarico `printInfo()`).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con un altro gruppo coerente (ad esempio report), senza anticipare STD-09. Nessuna richiesta nuova al supervisore.

- [x] 2 – report: `report/axes.ts`, `report/changes.ts`, `report/report.ts` (1.669 righe; cartella 1.930). Separare costruzione degli assi, rendering delle varianti, paginazione e scrittura dei record. Mantenere classi, campi privati, membri, punti di import e ordine delle operazioni; nessuna modifica a test/API. Baseline: tranche 1 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255).

  - Esito: 3 file originari (359/279/1.031 righe) diventano 82/100/375 righe; 32 moduli interni (35 sorgenti toccati). Cartella da 1.930 a 2.241 righe; ogni modulo estratto ≤93 righe. Separati grafo e contesti degli assi, espansione orizzontale e per albero, riepiloghi e celle accoppiate; raccolta, risoluzione e rimozione delle modifiche; contesti del report, origini e blocchi, record e write-back, collapse, query celle, paginazione e rendering (gerarchia, gruppo, valori, assi, statiche). `ReportSheet` mantiene la classe e lo stato privato: eccezione motivata nel registro dedicato.
  - Evidenza AST prima/dopo rispetto a HEAD iniziale: stessi export per nome (3 da axes, 10 da changes, 1 da report); firme, dichiarazioni dei campi e ordine dei membri di ReportChanges (22) e ReportSheet (83) identici. Le funzioni estratte operano sul ricevitore originale tramite due adattatori di tipo interni commentati, senza copiare lo stato né introdurre allocazioni per cella. Nessuna modifica a barrel pubblico, test, configurazioni o altro pacchetto; nessun cambiamento percepibile dal consumer, quindi nessuna voce di changelog.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante l'estrazione corretto il tipo del risultato di `String.match`, che include null).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con un gruppo coerente del perimetro ancora da fare (ad esempio data e tablesheet). Nessuna nuova richiesta al supervisore.

- [x] 3 – TableSheet: modello del foglio, panel e rendering (`tablesheet/index.ts`, `tablesheet/panel.ts`, `tablesheet/rendering.ts`, 1.787 righe; cartella 1.832). Estrarre opzioni, serializzazione, gestione di filtri e raggruppamenti, costruzione e gestione del panel, passaggi di disegno. Conservare i punti di import, i membri delle classi e i cicli caldi senza allocazioni/indirezioni per cella; nessuna modifica ai test o alle API. Baseline: tranche 2 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255).

  - Esito: 3 moduli originari da 834/684/269 a 519/231/30 righe, 30 moduli interni estratti (33 sorgenti toccati); cartella da 1.832 a 2.152 righe. Separati default e tipi, condizioni di filtro, binding, template, serializzazione, visibilità ed espansione dei gruppi, ordinamento; scheletro e layout del panel, mini-workbook, drag, gruppi ed editor riepiloghi; disegno di tab band, intestazioni di colonna/riga e outline. Entrambe le classi restano nei propri punti di import con stato privato, deleghe e flussi residui (eccezioni motivate). Tutti i nuovi moduli ≤100 righe.
  - Evidenza AST prima/dopo rispetto a HEAD iniziale: export identici per nome (6 da index, 1 da panel, 2 da rendering); firme, dichiarazioni dei campi e ordine dei membri di TableSheet (100) e TableSheetPanel (49) identici. I due adattatori di stato sono commentati e restituiscono il ricevitore originale; i cicli di rendering sono stati spostati interi, senza introdurre chiamate o allocazioni per cella. Nessuna modifica al barrel pubblico, ai test, alle configurazioni o ad altri pacchetti; nessuna voce di changelog (nessun cambio visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (durante l'estrazione aggiunta all'interfaccia interna la firma già esistente di `_hasOutlineColumn`).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con data (o gruppo coerente di file P–Z ancora da fare). Nessuna richiesta nuova al supervisore.

- [x] 4 – data e ricerca: `data/index.ts` e `search.ts` (1.498 righe; 1.625 incluse le utility data). Separare modello Table/View, caricamento e schema, risoluzione dei valori, scrittura remota, ordinamento e operazioni gerarchiche; estrarre criteri e scansione della ricerca. Conservare classi, membri, punti di import e scansione sparsa; nessuna modifica ai test/API. Baseline: tranche 3 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255).

  - Esito: i due moduli originari da 1.221/277 a 38/28 righe; 32 moduli interni estratti (34 sorgenti toccati). Perimetro della tranche da 1.625 a 1.878 righe, incluse le utility preesistenti. Separati modello Table/View e tipi, materializzazione dello schema, formula host, modifiche e sincronizzazione, metadati colonne, filtri/ordinamento, gerarchie e spostamento del sottoalbero, record/criteri/target/candidati/scansione della ricerca. `data/table.ts` (157), `data/view.ts` (241) e `data/hierarchy-edit.ts` (105) motivati nel registro delle eccezioni; gli altri moduli ≤100 righe.
  - Evidenza AST rispetto a HEAD iniziale: stessi 3 export di data e 4 di search; firme, campi e ordine dei membri identici per DataManager (6), Table (53), View (65), SearchCondition (13), SearchResult (5). I due adattatori privati operano sullo stesso ricevitore, preservando lo stato e i descriptor; i flussi async conservano gli await originali, la cache di View conserva il fast path, la risoluzione dei valori e la scansione sparsa mantengono i cicli originali senza nuove allocazioni/indirezioni per cella. Nessuna modifica a barrel pubblico, test, configurazioni o altre tracce; nessuna voce di changelog necessaria (nessun cambio visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con un gruppo coerente di file P–Z ancora da fare (ad esempio rendering). Restano 21 file da trattare. Nessuna nuova richiesta al supervisore.

- [x] 5 – rendering: `rendering-draw.ts`, `rendering-geometry.ts`, `rendering-tabs.ts`, `rendering.ts` (2.697 righe). Separare passaggi del frame, geometria e metriche, disegno dei contenuti e chrome, layout e scroll del renderer. Conservare export, membri, stato e ordine delle operazioni; nessuna nuova allocazione o indirezione per cella nei cicli di disegno. Baseline: tranche 4 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255).

  - Esito: 4 moduli originari da 1.062/210/678/747 a 20/10/11/517 righe; 51 moduli interni estratti (55 sorgenti toccati), perimetro da 2.697 a 2.882 righe. Separati i passaggi di sfondo e contenuto del frame, immagini, barcode, bordi, validazione, testi e orientamenti, geometria di assi e tab, cache delle metriche, header, outline, selezione, controlli del tab strip, layout, accessibilità e scroll. Restano sopra soglia `rendering.ts` (517) e `rendering/draw-text.ts` (104), motivate nel registro delle eccezioni.
  - Evidenza AST rispetto a HEAD iniziale: stessi 21 export da rendering-draw, 20 da rendering-geometry, 11 da rendering-tabs e 19 da rendering; dichiarazioni, firme e ordine dei 123 membri di WorkbookRenderer identici. I cicli di sfondo e contenuto sono spostati interi, con chiamate per passaggio del frame, senza nuovi oggetti o chiamate per cella nei cicli. Le estrazioni dei rami condizionali del testo non coinvolgono il percorso di disegno del testo ordinario. Restano invariati clipping, ordine dei passaggi, stato e cache, geometria dei percorsi caldi e chiamate ai metodi del ricevitore. Nessuna modifica a barrel pubblico, test, configurazioni o altri pacchetti; nessun cambio visibile al consumer, quindi nessuna voce di changelog.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con gruppo coerente di file P–Z ancora da fare (ad esempio range, structures e touch). Restano 17 file da trattare. Nessuna nuova richiesta al supervisore.

- [x] 6 – range, structures e touch: `range.ts`, `structures.ts`, `touch.ts` (1.619 righe). Separare HTML delle celle/range, strutture sparse per responsabilità e modello/DOM del touch toolstrip; mantenere i punti di import, i membri delle classi e i percorsi caldi senza nuove allocazioni o indirezioni per cella. Baseline: tranche 5 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255). Nessuna modifica a test, API o configurazioni.

  - Esito: 3 file originari (563/654/402 righe) diventano 264/5/13 righe; 27 moduli interni estratti (30 sorgenti toccati), 1.756 righe finali. Separati tabella HTML, celle, testo, bordi, dimensioni degli assi, installazione degli accessor e traslazione formule; le sette classi delle strutture sparse, merge ordinato, shift strutturale e stato/serializzazione dell'asse; modello, contatori, item predefiniti, montaggio, posizione e paint del touch toolstrip. Restano sopra soglia `range.ts` (264), `structures/axis-layout.ts` (138) e `touch/strip.ts` (132), motivate nel registro delle eccezioni.
  - Evidenza AST rispetto a HEAD iniziale: stessi 2/5/6 export per nome nei tre moduli originali; firme, dichiarazioni e ordine dei membri delle 11 classi invariati, inclusi i membri privati. Percorsi caldi di memorizzazione/lettura, iterazione sparsa, Fenwick e hit-testing immutati; i nuovi helper di shift operano sul ricevitore originale solo per le operazioni strutturali. Nessun nuovo oggetto per cella, nessun cambiamento a barrel pubblico, test, configurazioni o altri pacchetti; nessuna modifica percepibile dal consumer, quindi nessuna voce di changelog.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con un gruppo coerente di file P–Z, ad esempio serializzazione (`serialization.ts`, `sheet-serialization.ts`, `sheet-shared-formulas.ts`, eventualmente `sheet-state.ts`). Restano 14 file da trattare. Nessuna nuova richiesta al supervisore.

- [x] 7 – serializzazione e stato del foglio: `serialization.ts`, `sheet-serialization.ts`, `sheet-shared-formulas.ts`, `sheet-state.ts` (1.796 righe). Separare codec valori/stili, interning, sezioni SSJSON, formule condivise, stato binding/righe, editor e hit-test. Conservare punti di import, ordine delle operazioni, cache e cicli sparsi interi; nessuna modifica ai test/API. Baseline: tranche 6 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255).

  - Esito: i quattro moduli originari (498/793/101/404 righe) diventano 10/47/13/19 righe; 46 moduli interni estratti (50 sorgenti toccati), 2.033 righe finali. Separati codec dei valori e alberi condivisi, opzioni/differenze, canonicalizzazione/hash e interning degli stili, record e materializzazione degli stili; sezioni SSJSON (celle, stili di area, assi, range, feature, opzioni e dati extra), conservazione dei null caricati e formule condivise; stato del binding, modifiche alle righe, ordinamento, editor, reset, token e hit-test. Tutti i moduli estratti ≤92 righe; nessuna nuova eccezione.
  - Evidenza AST rispetto a HEAD iniziale: stessi 12/3/2/24 export e dichiarazioni nei quattro moduli originari, inclusi classe RowIndexList, tipi e firme delle funzioni. I cicli di import/export delle celle sono estratti interi e chiamati per area; mantengono i flussi sparsi, le cache per passaggio/area, il fast path numerico e le identità condivise, senza nuove allocazioni o chiamate per cella nei cicli. Nessuna modifica al barrel pubblico, test, configurazioni o altri pacchetti. Nessuna voce di changelog (nessun cambio visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: prima esecuzione exit 1 per un import GC inutilizzato in sheet-state.ts; rimosso l'import, ripetuti build e typecheck (exit 0), verifiche mirate e lint (exit 0).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con un gruppo coerente di file P–Z (ad esempio sheet-cells, sheet-common e sheet-layout). Restano 10 file da trattare. Nessuna nuova richiesta al supervisore.

- [x] 8 – celle, tipi comuni e layout del foglio: `sheet-cells.ts`, `sheet-common.ts`, `sheet-layout.ts` (1.651 righe). Separare accesso/scrittura valori, formule e coda calc, binding, eventi, protezione, dirty tracking, storage, tipi e guardie comuni, geometria, visibilità e auto-fit. Conservare i punti di import originari e spostare i corpi interi (nessuna nuova indirezione o allocazione per cella). Baseline: tranche 7 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255). Nessuna modifica ai test/API.

  - Esito: i tre moduli originari (1.177/167/307 righe) diventano 54/14/13 righe; 42 moduli interni estratti (45 sorgenti toccati), 1.858 righe finali. Separati testo, formule e coda calc, eventi calcolo/cella/asse, array, origine dati e colonne bound, hyperlink, espansione tabelle, nomi e protezione, dirty tracking, lettura/scrittura valori, storage sparso, paint/calc service, configurazione, range e introspezione; guardie, eventi compositi, tipi e batching condivisi; dimensioni, span, frozen panes, auto-fit, visibilità e rettangoli. Tutti i moduli estratti ≤75 righe; nessuna nuova eccezione.
  - Evidenza AST rispetto a HEAD iniziale: stessi 90/14/18 export nello stesso ordine, tutte le 91/14/19 dichiarazioni originali (incluse funzioni interne, class Batching, tipi e costante della coda) testualmente identiche salvo i percorsi di import relativi. Conservati i corpi interi e le chiamate esistenti nei percorsi caldi, accessi diretti alla cache e al CellStore, loop sparsi, soglia bulk e ordine delle notifiche. Nessuna nuova allocazione o chiamata per cella. Nessuna modifica al barrel pubblico, test, configurazioni o altri pacchetti; nessuna voce di changelog (nessun cambio visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con gruppo coerente dei sette file P–Z ancora da trattare (ad esempio sheet-print, sheet-selection e sheet-shifts). Nessuna nuova richiesta al supervisore.

- [x] 9 – selezione, presentazione, spostamenti e transazioni: `sheet-print.ts`, `sheet-selection.ts`, `sheet-shifts.ts`, `transactions.ts` (1.569 righe). Separare proprietà del foglio, eventi di selezione, resize/shift, clear, trasferimenti e snapshot/undo per responsabilità; mantenere i punti di import, le firme e i cicli di trasferimento interi. Baseline: tranche 8 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255). Nessuna modifica a test/API.

  - Esito: i quattro file originari (256/287/868/158 righe) diventano 16/14/13/31 righe; 48 moduli interni estratti (52 sorgenti toccati), 1.778 righe finali. Separati opzioni di stampa, interruzioni pagina, immagine, tema, visibilità e zoom; espansione dei merge, selezione, presenza, cella attiva e clipboard; resize, riferimenti, shift degli assi, clear e metadati, validazione e fasi di trasferimento (celle, stili/span, commenti, binding, ricalcolo e passaggi cross-sheet); snapshot, diff, restore e stack delle transazioni. Tutti i moduli estratti ≤89 righe; nessuna nuova eccezione.
  - Evidenza AST rispetto a HEAD iniziale: stessi 23/14/7/7 export nello stesso ordine, 60 dichiarazioni originali identiche (salvo export interni e spazi finali), firme identiche delle quattro funzioni con corpi suddivisi. Gli 11 blocchi estratti da sheet-shifts, inclusi cicli e try/finally, sono presenti testualmente nei nuovi moduli; chiamate ai nuovi helper per operazione/passaggio, mai per cella nei cicli. Conservati snapshot, ordine delle mutazioni/notifiche e sospensione del calcolo; lo stack WeakMap delle transazioni resta unico. Nessuna modifica a barrel pubblico, test, configurazioni o altre tracce; nessuna voce di changelog (nessun cambio visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con workbook/worksheet o threaded-comments. Restano tre file da trattare (workbook.ts, worksheet.ts, threaded-comments.ts). Nessuna nuova richiesta al supervisore.

- [x] 10 – workbook: `workbook.ts` (1.654 righe). Separare gestione tab/fogli, calcolo e riferimenti, temi, hit-test e serializzazione/importazione; mantenere la classe pubblica, i membri, il punto di import, gli await originali e i cicli interi. Baseline: tranche 9 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255). Nessuna modifica a test/API.

  - Esito: `workbook.ts` da 1.654 a 837 righe; 27 moduli interni estratti (28 sorgenti toccati), 1.967 righe finali. Separati gestione e ordine dei fogli, attivazione, tab, registrazione di SparklineEx e nomi, caricamento dei riferimenti esterni, hit-test, temi, paginazione e teardown; per SSJSON, base/opzioni, fogli normali e TableSheet, data manager, feature, cache e finalizzazione, reset, impostazioni dei fogli, ripristino dei filtri/ordinamenti, pivot, feature e metadati. Tutti i moduli estratti ≤86 righe. L'eccezione residua per la classe Workbook è motivata nel registro dedicato.
  - Evidenza AST rispetto a HEAD iniziale: stessi due export (`SheetTab`, `Workbook`), firme, dichiarazioni dei campi e ordine di tutti i 158 membri identici. L'adattatore interno opera sul ricevitore originale, senza nuove proprietà o copie dello stato. I passaggi di serializzazione conservano l'ordine, il set dei record già serializzati e i cicli interi; `fromJSON` conserva l'await di fetch e il try/finally con resume e notifica, con estrazioni esclusivamente sincrone. Nessuna nuova allocazione o indirezione per cella, nessun cambio a barrel pubblico, test, configurazioni o altri pacchetti. Nessun cambio percepibile dal consumer, quindi nessuna voce di changelog.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con `worksheet.ts` ed eventualmente `threaded-comments.ts` (2.125 righe complessive, due file ancora da trattare). Nessuna nuova richiesta al supervisore.

- [x] 11 – Worksheet e commenti in thread: `worksheet.ts` e `threaded-comments.ts` (2.125 righe). Estrarre contratto WorkbookHost, operazioni residue di stile/editor/lifecycle del foglio e modello, contenuti, serializzazione, mutazioni, eventi e azioni undo dei thread. Conservare punti di import, classi e ordine dei membri, stato privato e percorsi caldi; nessun cambio API/test. Baseline: tranche 10 (core 6.768 + 1 skip preesistente, Designer 1.106, compat 255).

  - Esito: i due moduli originari (1.467/658 righe) diventano 1.386/17 righe; 23 moduli interni estratti (25 sorgenti toccati, 2.354 righe finali). Worksheet delegava già le responsabilità principali ai moduli sheet-*: estratti contratto WorkbookHost, assegnazione stili, lifecycle (default, tabelle e caricamento JSON), editor e ordinamento. Per i commenti in thread separati tipi, utenti, contenuti, codec, conversione, Reply, ThreadedComment, manager, mutazioni delle risposte, raccolta sparsa, geometria, eventi, stato e azioni undo/navigazione. Restano sopra soglia `worksheet.ts` (1.386) e `threaded-comments/manager.ts` (102), motivate nel registro delle eccezioni; tutti gli altri moduli estratti ≤80 righe.
  - Evidenza AST rispetto a HEAD iniziale: stessi 2/29 export per nome dai moduli originali; firme, dichiarazioni dei campi e ordine dei membri di Worksheet (395), Reply (7), ThreadedComment (21), ThreadedCommentManager (22) e delle otto classi di azione invariati; interfaccia WorkbookHost identica. Gli adattatori di stato dei thread restituiscono il ricevitore originale, preservando mutazioni, eventi e callback; i percorsi caldi di lettura celle, formule, hit-test e renderer non sono stati modificati. Nessuna nuova allocazione nei cicli per cella. Nessuna modifica ai test, al barrel pubblico, alle configurazioni o ad altri pacchetti; nessun cambio percepibile dal consumer, quindi nessuna voce di changelog.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Inventario finale verificato con `wc -l` su tutti i file TypeScript nel perimetro e nelle sottocartelle estratte: nessun `da fare`, 15 file residui sopra 100 righe tutti motivati. STD-07 concluso. Prossima sessione: avviare STD-09 sul perimetro core3, una tranche per volta. Nessuna nuova richiesta al supervisore.

## Inventario STD-07 (wc -l, perimetro core3)

| File (relativo a lib/)                  | Righe | Stato              |
| --------------------------------------- | ----: | ------------------ |
| `data/index.ts`                         |    38 | diviso             |
| `data/hierarchy-edit.ts`                |   119 | eccezione motivata |
| `data/table.ts`                         |   159 | eccezione motivata |
| `data/view.ts`                          |   250 | eccezione motivata |
| `print-doc.ts`                          |    39 | diviso             |
| `print.ts`                              |    22 | diviso             |
| `print/print-info.ts`                   |   300 | eccezione motivata |
| `range.ts`                              |   264 | eccezione motivata |
| `rendering-draw.ts`                     |    20 | diviso             |
| `rendering-geometry.ts`                 |    10 | diviso             |
| `rendering-tabs.ts`                     |    11 | diviso             |
| `rendering.ts`                          |   522 | eccezione motivata |
| `rendering/draw-text.ts`                |   121 | eccezione motivata |
| `rendering/borders.ts`                  |   110 | eccezione motivata |
| `report/axes.ts`                        |    82 | diviso             |
| `report/changes.ts`                     |   100 | diviso             |
| `report/report.ts`                      |   388 | eccezione motivata |
| `search.ts`                             |    28 | diviso             |
| `serialization.ts`                      |    10 | diviso             |
| `sheet-cells.ts`                        |    54 | diviso             |
| `sheet-common.ts`                       |    14 | diviso             |
| `sheet-layout.ts`                       |    13 | diviso             |
| `sheet-print.ts`                        |    16 | diviso             |
| `sheet-selection.ts`                    |    14 | diviso             |
| `sheet-serialization.ts`                |    48 | diviso             |
| `sheet-serialization/reset-for-load.ts` |   103 | eccezione motivata |
| `sheet-shared-formulas.ts`              |    13 | diviso             |
| `sheet-shifts.ts`                       |    13 | diviso             |
| `sheet-state.ts`                        |    19 | diviso             |
| `structures.ts`                         |     5 | diviso             |
| `structures/axis-layout.ts`             |   138 | eccezione motivata |
| `structures/column-value-grid.ts`       |   117 | eccezione motivata |
| `structures/value-grid.ts`              |   122 | eccezione motivata |
| `tablesheet/index.ts`                   |   535 | eccezione motivata |
| `tablesheet/panel.ts`                   |   233 | eccezione motivata |
| `tablesheet/panel-mini-create.ts`       |   102 | eccezione motivata |
| `tablesheet/rendering.ts`               |    30 | diviso             |
| `threaded-comments.ts`                  |    17 | diviso             |
| `threaded-comments/manager.ts`          |   102 | eccezione motivata |
| `touch.ts`                              |    13 | diviso             |
| `touch/strip.ts`                        |   133 | eccezione motivata |
| `transactions.ts`                       |    31 | diviso             |
| `workbook.ts`                           |   839 | eccezione motivata |
| `worksheet.ts`                          |  1401 | eccezione motivata |

## Tranche STD-09

- [x] 1 – data e ricerca: `data/`, `search.ts`, `search/` (1.878 righe). Audit AST di any, assertion e ternari; eliminare i ternari annidati, motivare le assertion indispensabili e chiarire i nomi locali nel codice interessato. Preservare firme, coercizioni, ordine di valutazione, identità dei dati e percorsi caldi. Baseline tranche STD-07 n. 11: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 38 moduli esaminati, 16 sorgenti modificati; da 1.878 a 1.956 righe. Audit AST prima/dopo: `any` espliciti 0 → 0; assertion `as` 40 → 38 (con motivazione locale, incluse quelle già commentate); ternari annidati 20 → 0; catene if/else con più di tre rami 2 → 0. Switch a guardie booleane per conservare l'ordine dei predicati e i fallback delle operazioni gerarchiche; nomi degli anchor di ordinamento resi espliciti; due tipi oggetto esclusivamente interni convertiti in interface. Alias oggetto esposti nelle firme mantenuti per non modificare il contratto di tipi (eccezione registrata).
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate per nome, firme, campi e ordine dei membri delle classi identici in tutti i 38 moduli. Conservati ordine di valutazione, coercizioni relazionali/date, chiavi di serializzazione, attese del trasporto e identità degli array sorgente; nessuna nuova allocazione/indirezione per cella. Nessuna modifica al barrel pubblico, test o configurazioni; nessuna voce changelog necessaria (nessuna variazione per il consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (prima esecuzione TS2678 su due guardie promote durante la conversione a switch; esplicitata la condizione booleana, poi ripetuti build e typecheck).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-09 con report (ed eventualmente tablesheet, entro una tranche coerente). Restano report, tablesheet e gli altri file P–Z e relativi moduli estratti (eccetto search). Nessuna nuova richiesta al supervisore.

- [x] 2 – report: `report/` (41 moduli, 2.241 righe). Audit AST di any, assertion, ternari annidati e catene di condizionali; chiarire i nomi locali nei blocchi interessati e adeguare i tipi oggetto esclusivamente interni. Conservare firme, layout, ordine di valutazione, coercizioni e identità dei dati. Baseline STD-09 tranche 1: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 41 moduli esaminati, 17 sorgenti modificati, da 2.241 a 2.313 righe. Audit AST prima/dopo: `any` espliciti 0 → 0; assertion `as` 49 → 44 (tutte motivate localmente, incluse quelle preesistenti); ternari annidati diretti 11 → 0 (eliminate anche le nidificazioni dentro array/callback in axis-row-summaries); catene if/else con più di tre rami 1 → 0. Switch per aggregazioni e risoluzione record, nomi espliciti per valori comparabili e traslazione righe; quattro tipi oggetto interni convertiti in interface. Alias di oggetti nelle firme esportate mantenuti (eccezione B7 nel registro dedicato); sostituita l'assertion `as never` dello snapshot con il tipo effettivo.
  - Evidenza AST rispetto a HEAD iniziale: in tutti i 41 moduli export, firme e ordine/dichiarazioni dei membri di classe invariati (eccetto la conversione dei due tipi di supporto degli assi, interni al report). Conservati ordine delle guardie e delle letture, coercizioni JavaScript nei filtri e nell'ordinamento, identità di righe/celle e layout; nessuna nuova allocazione/indirezione per cella o modifica a test, barrel pubblico, configurazioni o altre tracce. Nessuna voce di changelog (nessun cambio visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su tablesheet. Nessuna nuova richiesta al supervisore.

- [x] 3 – TableSheet: `tablesheet/` (34 moduli, 2.152 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e tipi oggetto interni; chiarire i nomi locali nei blocchi interessati. Preservare firme, ordine di valutazione, coercizioni e identità dello stato, senza indirezioni per cella. Baseline STD-09 tranche 2: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica ai test o alle configurazioni.

  - Esito: 34 moduli esaminati, 18 sorgenti modificati; da 2.152 a 2.209 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 67 → 59 (residui motivati localmente, inclusi gli adattatori di stato preesistenti), ternari annidati diretti 4 → 0 e complessivi 7 → 0 (anche attraverso parentesi/callback); catene if/else con più di tre rami 0 → 0. Guardie esplicite per filtri, comparatore e disegno header; nomi del drag e delle modifiche ai riepiloghi resi parlanti. Tre tipi di supporto privati del panel convertiti in interface, quattro alias nelle firme pubbliche preservati (eccezione B7).
  - Evidenza AST rispetto a HEAD iniziale: 33 moduli con dichiarazioni esportate, firme, campi e ordine dei membri delle classi identici; il solo panel-types.ts cambia i tre alias interni in interface, senza cambiare i campi. Conservati ordine e short-circuit delle guardie del filtro, chiamate ai metodi sul ricevitore originale, coercizioni, geometria e ordine delle operazioni di disegno, stato del panel e descrittori di compatibilità. Nessuna nuova allocazione/indirezione per cella. Nessuna modifica a barrel pubblico, test o configurazioni; nessuna voce di changelog necessaria (nessun effetto visibile per il consumer). Inventario STD-07 aggiornato: index.ts 535, panel.ts 233, panel-mini-create.ts 102 (solo due commenti aggiuntivi, eccezione registrata).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche controllo preliminare).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 sulla stampa (`print.ts`, `print-doc.ts`, `print/`) o altro gruppo coerente dei file P–Z non ancora trattati. Nessuna nuova richiesta al supervisore.

- [x] 4 – stampa: `print.ts`, `print-doc.ts`, `print/` (42 moduli, 2.170 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e tipi oggetto interni; chiarire i nomi locali nei blocchi interessati. Preservare firme, ordine di valutazione, coercizioni, layout e percorsi caldi; nessuna modifica a test o configurazioni. Baseline STD-09 tranche 3: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255.

  - Esito: 42 moduli esaminati, 19 sorgenti modificati; da 2.170 a 2.243 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 54 → 27 (residui motivati localmente, comprese le tuple const), ternari annidati complessivi 16 → 0 (anche nei rami parentetici), catene if/else con più di tre rami 2 → 0. Eliminati cast ridondanti su CellData, Style e CultureInfo, semplificati i cast strutturali sui sottotipi, mantenuti quelli che preservano lettura permissiva, overload e tipi pubblici. Esplicitati i rami di allineamento, clipping e spill, priorità header/footer, coercizione delle opzioni e chiavi della print area. Nomi locali resi espliciti nei blocchi interessati. L'alias callable PlainAccessor è preservato per il contratto (eccezione B7).
  - Evidenza AST rispetto a HEAD iniziale: export, firme, dichiarazioni e ordine dei membri delle classi invariati in tutti i 42 moduli. Conservati coercizioni e fallback (anche null auto e valori non numerici serializzati), ordine e short-circuit delle guardie, accessi ai contesti canvas, geometria e identità del ricevitore; nessuna nuova allocazione o indirezione per cella. Nessuna modifica a barrel pubblico, test o configurazioni; nessuna voce di changelog necessaria (nessuna variazione visibile al consumer). Inventario STD-07 aggiornato: print/print-info.ts passa da 287 a 300 righe; tutti gli altri moduli di stampa ≤94.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche controllo preliminare).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su rendering (`rendering*.ts`, `rendering/`) o altro gruppo coerente P–Z non ancora trattato. Nessuna nuova richiesta al supervisore.

- [x] 5 – rendering: `rendering*.ts` e `rendering/` (55 moduli, 2.882 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e tipi oggetto interni; nomi locali nei blocchi interessati. Preservare firme, ordine di valutazione, geometria e percorsi caldi, senza nuove allocazioni o indirezioni per cella. Baseline STD-09 tranche 4: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica ai test o alle configurazioni.

  - Esito: 55 moduli esaminati, 24 sorgenti modificati; da 2.882 a 2.977 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 36 → 28 (residui motivati localmente: slot dinamici di Style, hook di estensione e tuple eterogenee), ternari annidati complessivi 43 → 0 (anche nei rami parentetici/callback), catene if/else con più di tre rami 2 → 0, alias oggetto 0 → 0. Esplicitate le priorità dei bordi, le misure del testo, il layout delle tab e dello scroll, i rami di disegno dei contenuti/validazione; chiariti i nomi dei valori intermedi. Rimossi cast ridondanti su opzioni, bordi e stili e mantenuti quelli necessari per registri strutturali e hook dinamici.
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate, firme, campi e ordine dei membri invariati in tutti i 55 moduli. Preservati short-circuit, priorità, coercizioni, accesso agli slot dinamici e ordine del disegno; nessuna nuova allocazione o indirezione per cella. Nessuna modifica a barrel pubblico, test, configurazioni o altri pacchetti; nessuna voce di changelog (nessun cambio visibile al consumer). Inventario STD-07 aggiornato: rendering.ts 522, draw-text.ts 121, borders.ts 110 (eccezione motivata); gli altri moduli ≤99 righe.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche controllo preliminare).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su range, structures e touch (o altro gruppo coerente P–Z non ancora trattato). Nessuna nuova richiesta al supervisore.

- [x] 6 – range, structures e touch: `range.ts`, `structures.ts`, `touch.ts` e relative cartelle (30 moduli, 1.756 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e alias oggetto interni. Conservare firme, coercizioni, ordine di valutazione e identità dello stato; nessuna nuova allocazione o indirezione nei percorsi caldi dello storage sparso. Baseline STD-09 tranche 5: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 30 moduli esaminati, 18 sorgenti modificati; da 1.756 a 1.836 righe. Audit AST prima/dopo: `any` espliciti 0 → 0; assertion `as` 38 → 21 (residui motivati localmente: tipo del record generico materializzato, slot dinamico di Style, adattatori di stato privato, modalità getter dei toolstrip e tuple/literal); ternari annidati complessivi 25 → 0; catene if/else con più di tre rami 2 → 0; alias oggetto 0 → 0. Dispatch esplicito dei tag nelle due griglie packed, guardie nella traslazione degli assi e delle formule e nella serializzazione HTML; nomi di indici e ancore più espliciti.
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate, firme, campi e ordine dei membri di classe invariati in tutti i 30 moduli. Stessi tag per numeri, null, undefined, altri valori e slot vuoti; conservati i fast path, la scansione sparsa e gli iterators, senza nuove allocazioni o chiamate per cella. Nessuna modifica al barrel pubblico, test, configurazioni o altri pacchetti; nessuna voce di changelog (nessun cambio visibile al consumer). Inventario STD-07 aggiornato: strip.ts 133, column-value-grid.ts 117 e value-grid.ts 122 (eccezione motivata per i percorsi caldi).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche controllo preliminare).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su serializzazione e stato del foglio (o altro gruppo coerente P–Z non ancora trattato). Nessuna nuova richiesta al supervisore.

- [x] 7 – serializzazione e stato: `serialization.ts`, `serialization/`, `sheet-serialization.ts`, `sheet-state.ts`, `sheet-common.ts` e relative cartelle (2.203 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e alias oggetto; preservare firme, ordine di valutazione, coercizioni, round-trip SSJSON e identità dello stato. Baseline STD-09 tranche 6: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 56 moduli esaminati, 30 sorgenti modificati; da 2.203 a 2.299 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 88 → 54 (residui motivati localmente: record JSON dinamici, tuple, slot di estensione e contratto hit-test), ternari annidati complessivi 17 → 0, catene if/else con più di tre rami 5 → 0, alias oggetto interno 1 → 0. Dispatch esplicito dei tag degli stili e dei membri delle celle; chiariti i rami relativi allo sfondo, ai default e ai band del viewport. Sostituito il cast `as never` del sort state con il tipo effettivo.
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate, firme, campi e ordine dei membri di classe invariati in tutti i 56 moduli; solo StyleInternEntry, tipo privato del memo di serializzazione, passa da alias a interface. Conservati i tag/hash, le coercizioni, i buchi nelle liste, il riuso dei record, il ricevitore delle chiamate toJSON e l'ordine delle guardie; nessuna nuova allocazione o indirezione per cella. Nessuna modifica al barrel pubblico, test o configurazioni; nessuna voce changelog (nessun cambio visibile al consumer). Inventario STD-07 aggiornato: sheet-serialization.ts 48 righe e reset-for-load.ts 103 (eccezione motivata nel registro dedicato); gli altri moduli ≤92.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche controllo preliminare).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su sheet-cells, sheet-layout e sheet-selection (o altro gruppo coerente residuo). Nessuna nuova richiesta al supervisore.

- [x] 8 – operazioni del foglio: `sheet-cells`, `sheet-layout`, `sheet-selection`, `sheet-shifts`, `sheet-print`, `sheet-shared-formulas` (moduli radice e cartelle omonime, 3.292 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e alias oggetto; mantenere le firme, i fast path di accesso ai valori, lo storage sparso, l'ordine delle mutazioni e degli eventi. Baseline STD-09 tranche 7: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 85 moduli esaminati, 25 sorgenti modificati; da 3.292 a 3.306 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 50 → 24 (residui motivati localmente: bag JSON e slot di estensione, tuple, contratti overload/rect e viste strutturali dello stato privato), ternari annidati complessivi 14 → 0, catene if/else con più di tre rami 0 → 0, alias oggetto interno 1 → 0. Reso esplicito il dispatch delle dimensioni predefinite, degli eventi, della traslazione degli assi, del trasferimento dei valori/formule/stili e della visibilità; rimosse assertion ridondanti sugli accessor di stampa, il tipo del motore e il binding; usato il tipo effettivo del validatore al posto di `as never`. Chiariti i nomi locali dei valori e delle coordinate nei blocchi interessati.
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate e firme identiche in tutti gli 85 moduli. Conservati coercizioni, priorità dei rami, guardie short-circuit, chiamate sul ricevitore originale, ordine degli eventi e mutazioni dello storage sparso; nessuna nuova allocazione o indirezione per cella. Nessuna modifica a barrel pubblico, test o configurazioni; nessuna voce di changelog (nessun cambio visibile al consumer). Inventario STD-07 verificato con wc -l: tutti i moduli di questa tranche ≤89 righe, nessuna nuova eccezione.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche controllo preliminare).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su threaded-comments e transactions, eventualmente con workbook o worksheet entro una tranche coerente. Restano questi quattro gruppi di file del perimetro core3; nessuna nuova richiesta al supervisore.

- [x] 9 – commenti threaded, transazioni e workbook: `threaded-comments.ts`, `transactions.ts`, `workbook.ts` e cartelle omonime (53 moduli, 2.966 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e alias oggetto interni; conservare firme, ordine di valutazione, coercizioni, serializzazione, hit-testing e identità dello stato. Baseline STD-09 tranche 8: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 53 moduli esaminati, 26 sorgenti modificati; da 2.966 a 3.028 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 107 → 74 (residui motivati localmente: record SSJSON permissivi, tipi pubblici non corrispondenti ai valori null/undefined runtime, adattatori di stato e hook dinamici), ternari annidati complessivi 12 → 0, catene if/else con più di tre rami 1 → 0, alias oggetto interni 1 → 0. Esplicitati i rami per date e navigazione dei commenti, inserimento/attivazione dei tab, hit-test e ripristino degli ordinamenti; eliminati cast ridondanti e cast a never per righe, callback e condizioni; nomi locali più parlanti per intervallo commenti, diff celle e metadati.
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate, firme, campi e ordine dei membri invariati in tutti i 53 moduli. Conservati coercizioni, ordine degli eventi, valutazione dei fallback, identità dei record e dello stato; nessuna nuova allocazione o indirezione per cella. Nessuna modifica a barrel pubblico, test, configurazioni o altri pacchetti; nessuna voce di changelog necessaria (nessun cambio visibile al consumer). Inventario STD-07 aggiornato: workbook.ts 839 righe (eccezione preesistente), threaded-comments/manager.ts 102 invariato; gli altri moduli della tranche ≤93 righe.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche i due controlli preliminari).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: STD-09 su worksheet.ts e worksheet/ (1.529 righe), ultimo gruppo residuo; nessuna nuova richiesta al supervisore.

- [x] 10 – Worksheet: `worksheet.ts` e `worksheet/` (6 moduli, 1.529 righe). Audit AST di any, assertion, ternari annidati, catene condizionali e alias oggetto interni; preservare firme, membri e ordine delle operazioni, stato privato e percorsi caldi delle celle e degli assi. Baseline STD-09 tranche 9: core 6.768 + 1 skip preesistente, Designer 1.106, compat 255. Nessuna modifica a test o configurazioni.

  - Esito: 6 moduli esaminati, 4 sorgenti modificati; da 1.529 a 1.547 righe. Audit AST prima/dopo: `any` espliciti 0 → 0, assertion `as` 29 → 16 (residui motivati localmente: ritorni chainable con ricevitore polimorfico, binding permissivo, valori undefined a runtime, hook opzionale del motore e condizioni di ordinamento), ternari annidati 0 → 0, catene if/else con più di tre rami 0 → 0, alias oggetto 0 → 0. Rimossi cast ridondanti su tag, clipboard, area dati e assegnazione stili; sostituito `as never` con il tipo effettivo del parametro di sortRange. Resi espliciti i nomi della formula canonica e delle coordinate/righe/colonne visibili.
  - Evidenza AST rispetto a HEAD iniziale: dichiarazioni esportate, firme, campi e ordine dei membri invariati in tutti i 6 moduli. Conservati il ricevitore degli accessor e delle chiamate opzionali, le guardie runtime, i fallback, la forma del rettangolo non valido e l'identità dei dati; nessuna nuova allocazione o indirezione per cella. Nessuna modifica a barrel pubblico, test, configurazioni o altri pacchetti; nessuna voce di changelog necessaria (nessun cambio visibile al consumer). Inventario STD-07 finale verificato con `wc -l` sui moduli del perimetro: 20 file >100 righe, tutti con eccezione motivata; `worksheet.ts` 1.401 righe, gli altri moduli di questa tranche ≤52.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (nel primo controllo preliminare il tipo SortRangeOptions non era esportato; corretto riferendosi al parametro effettivo con Parameters, senza uscire dal perimetro; secondo controllo preliminare verde).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - STD-09 concluso. Tutti i gruppi assegnati sono stati trattati in STD-07 e STD-09; nessuna richiesta pendente e nessun test modificato. Integrazione e gate completi restano al supervisore.

STATO: TRACCIA COMPLETATA

## Richieste al supervisore

Nessuna richiesta pendente. Risposta 2026-12-04 03:15 (ripartizione core3 e mantenimento punti di import): risolta quanto alla definizione del perimetro; applicata alla tranche 1.
