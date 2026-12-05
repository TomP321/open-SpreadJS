# Test ledger — traccia docs

## STD-11 / tranche 1

Nessun test preesistente modificato, rimosso o indebolito. B11 autorizza l'aggiunta di test mancanti:

- Nuovo `packages/spread-sheets/test/public-entry.test.ts` (4 test): identità dei namespace e uso effettivo di Workbook e DataManager, stato della modalità di serializzazione, stabilità del colore utente, conversione ordinata di blocchi di commento con fallback.
- Nuovo `packages/spread-sheets/test/contract-docs.test.ts` (1 test): innesto di JSDoc originali per nome qualificato e confronto delle dichiarazioni senza commenti su una fixture autonoma (stessa sintassi).

## STD-11 / tranche 2

Nessun test preesistente modificato, rimosso o indebolito. Tutti gli 11 simboli della tranche hanno copertura comportamentale preesistente (inventario nel registro).

- Nuovo `packages/spread-sheets/test/formatting-contract-docs.test.ts` (1 test): annotazione delle 11 classi, incluse le dichiarazioni sorgente a forma di valore costruttore, verifica del namespace e uguaglianza AST del contratto senza commenti.

## STD-11 / tranche 3

Nessuna modifica a test preesistenti.

- Nuovo `packages/spread-sheets/test/command-key.test.ts` (1 test): uso del valore pubblico Key.enter nella registrazione e rimozione di una combinazione con modificatore.
- Nuovo `packages/spread-sheets/test/command-contract-docs.test.ts` (1 test): innesto dei 9 JSDoc nel namespace corretto, anche per enum, funzione e classi omonime; equivalenza AST del contratto senza commenti.

## STD-11 / tranche 4

Nessun test preesistente modificato.

- Nuovo `packages/spread-sheets/test/validation-enums.test.ts` (4 test): valutazione di condizioni colore/data/trimestre, relazione AND e formula, codici pubblici di esito (solo valori; nessun dispatch implementato), dispatch dei tipi e posizioni del marker invalidità al canvas.
- Nuovo `packages/spread-sheets/test/validation-contract-docs.test.ts` (1 test): inserimento dei 23 JSDoc per nome qualificato e equivalenza AST delle dichiarazioni senza commenti.

## STD-11 / tranche 5

Nessun test preesistente modificato. Le classi, gli enum e gli helper dell'area hanno copertura preesistente (inventario nel registro).

- Nuovo `packages/spread-sheets/test/conditional-formatting-contract-docs.test.ts` (1 test): innesto dei 20 JSDoc qualificati e equivalenza AST delle dichiarazioni senza commenti.
- Nuovo `packages/spread-sheets/test/conditional-formatting-example.test.ts` (1 test): esempio del JSDoc del manager applicato a celle con valore sopra soglia, sulla soglia e fuori dall'intervallo.

## STD-11 / tranche 6

Nessun test preesistente modificato. Classi e altri enum esercitati nei test preesistenti, come dettagliato nell'inventario.

- Nuovo `packages/spread-sheets/test/filter-outline-contract-docs.test.ts` (1 test): innesto dei 9 JSDoc per nome qualificato e confronto della sintassi senza commenti.
- Nuovo `packages/spread-sheets/test/outline-enums.test.ts` (1 test): OutlineDirection determina il lato del marker e OutlineState controlla il collasso/espansione con verifica della visibilità effettiva.

## STD-11 / tranche 7

Nessun test preesistente modificato. Le 10 classi sono esercitate dai test comportamentali indicati nell'inventario.

- Nuovo `packages/spread-sheets/test/table-remove-options.test.ts` (4 test): tutte le combinazioni dei flag pubblici di rimozione, con verifica della cancellazione della tabella e della conservazione indipendente del valore e dello stile diretto.
- Nuovo `packages/spread-sheets/test/table-binding-contract-docs.test.ts` (1 test): innesto degli 11 JSDoc qualificati e confronto AST senza commenti, esclusione dell'omonimo fuori namespace.

## STD-11 / tranche 8

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/comment-contract-docs.test.ts` (1 test): estrazione e innesto dei 10 JSDoc originali nel nome qualificato corretto e confronto del contratto senza commenti.
- Nuovo `packages/spread-sheets/test/comment-namespace.test.ts` (3 test): stati delle note e JSON, identificatore di contesto e payload dell'evento menzione, conversione del primo reply con mapping autore e rendering testuale del link.

## STD-11 / tranche 9

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/cell-type-contract-docs.test.ts` (1 test): innesto dei 26 JSDoc originali, disambiguazione di SelectionMode, esclusione degli omonimi fuori namespace e confronto AST privo di commenti.
- Nuovo `packages/spread-sheets/test/cell-type-display.test.ts` (2 test): lookup ComboBox per testo, indice e valore, compresi valori assenti; configurazione e ripristino JSON del tipo Picture runtime.

## STD-11 / tranche 10

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/cell-extras-contract-docs.test.ts` (1 test): innesto dei 19 JSDoc originali per nome qualificato e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/cell-extra-enums.test.ts` (3 test): visibilità, risoluzione e layout dei pulsanti con enum pubblici; corner fold combinati e coordinate della label; round-trip JSON dei metadati dropdown, IME e icone senza implicare il supporto dei picker.

## STD-11 / tranche 11

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/drawing-contract-docs.test.ts` (1 test): estrazione e innesto dei 12 JSDoc delle classi per nome qualificato, nessuna interferenza con CellTypes.Picture, confronto AST senza commenti. Tutte le classi sono già coperte da test comportamentali (inventario nel registro).

## STD-11 / tranche 12

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/shape-enum-contract-docs.test.ts` (1 test): innesto di 26 JSDoc per nome qualificato, disambiguazione di HorizontalAlign/TextDirection e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/shape-enums.test.ts` (5 test): enum nell'API dei connettori, controllo lista e configurazione snap; mapping dash per i grafici; mapping object-fit delle immagini flottanti; conservazione dei codici in record di stile e valori delle costanti hit/resize senza implicare supporto del relativo comportamento.

## STD-11 / tranche 13

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/range-operations-contract-docs.test.ts` (1 test): innesto dei 13 JSDoc per nome qualificato, disambiguazione SelectionMode e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/range-operation-enums.test.ts` (3 test): blockRange non limita la ricerca, valori pubblici FillDateUnit e copia in FillType.date, AutoFillType.auto registra undo senza scrivere valori a differenza di FillType.auto.

## STD-11 / tranche 14

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/dom-controls-contract-docs.test.ts` (1 test): estrazione e innesto dei 15 JSDoc qualificati, lookup per namespace e omonimo estraneo escluso, confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/dom-control-lookup.test.ts` (2 test): lookup NameBox per elemento/id, esclusione dei figli, distinzione da workbook e FormulaEditor, registry condiviso e deregistrazione su dispose; differenza fra host esistente non registrato e id inesistente.

## STD-11 / tranche 15

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/slicer-contract-docs.test.ts` (1 test): estrazione e innesto dei 18 JSDoc qualificati di entrambi i namespace Slicers, esclusione di una classe omonima estranea, confronto AST senza commenti. I 18 simboli sono già coperti da test di comportamento (inventario nel registro).

## STD-11 / tranche 16

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/data-contract-docs.test.ts` (1 test): innesto di 6 JSDoc qualificati di GC.Data senza interferire con Sheets.RowColumnStates o Sheets.Table e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/data-state-enums.test.ts` (1 test): combinazione dei flag di stato, conservazione degli enum direzione/area come metadati nelle regole della vista, rimozione della regola e dati immutati; non implica supporto di rendering.

## STD-11 / tranche 17

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/tablesheet-contract-docs.test.ts` (1 test): innesto dei 9 JSDoc qualificati, disambiguazione di Sheets.RowColumnStates da GC.Data.RowColumnStates, confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/tablesheet-enums.test.ts` (3 test): gruppo e variazione di larghezza dell'header tramite GroupOutlinePosition, conservazione del descrittore GroupSort; confronto bit active/dirty e hover non gestito; valori pubblici ActionType, GroupLayoutMode, ShowSourceOptions e GroupSort. Le asserzioni sui codici non implicano supporto delle modalità non implementate.

## STD-11 / tranche 18

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/pivot-class-contract-docs.test.ts` (1 test): innesto dei 10 JSDoc qualificati, inclusa la classe nel namespace unito PivotTable; esclusione del nome omonimo nel namespace GC.Pivot, confronto AST senza commenti. Le dieci classi sono già esercitate dai test comportamentali indicati nel registro.

## STD-11 / tranche 19

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/pivot-enum-contract-docs.test.ts` (1 test): innesto dei 26 enum qualificati in entrambi i namespace, esclusione del SortType omonimo estraneo e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/pivot-enums.test.ts` (5 test): filtri caption/value/top10 tramite le costanti pubbliche, gruppi date e metadati, rapporti numerici e opzioni relative non applicate, esclusione calcoli e flag JSON del layout filtri, codici non implementati e lookup degli stili. Nel nuovo test di caratterizzazione il filtro bottom restituisce Alice nell'evaluator isolato ma il layout mostra Carol, a causa della valutazione ripetuta sui record già filtrati; si documenta il limite preesistente, senza modificare algoritmi o test preesistenti.
- Nuovo `packages/spread-sheets/test/pivot-panel-enums.test.ts` (1 test): combinazione dei flag di visibilità e cambio classe di layout senza ricreazione del DOM.

## STD-11 / tranche 20

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/calc-contract-docs.test.ts` (1 test): verifica dei 23 JSDoc innestati nel contratto generato e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/calc-public-modes.test.ts` (2 test): uso delle costanti di calcolo manual/auto/partial, regular rispetto a minimal, codici di scheduling async e verifica che l'evaluator invoca evaluate e non evaluateAsync. Durante la stesura il primo lancio mirato del nuovo test aveva ipotizzato che regular aggiornasse il valore da 6 a 12: il sorgente engine-recalculate.ts conferma che solo minimal drena la coda dirty manuale; il test di caratterizzazione ora verifica esplicitamente entrambi i casi. Nessuna modifica funzionale né a test esistenti.

## STD-11 / tranche 21

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/report-scenario-contract-docs.test.ts` (1 test): innesto dei cinque JSDoc qualificati, testo dei limiti e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/report-template-limits.test.ts` (2 test): esempio ReportSheet tramite namespace GC, rigenerazione di contenuto statico e extent; verifica del layout memorizzato ma esplicitamente rifiutato dalla rigenerazione (NotImplemented).

## STD-11 / tranche 22

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/print-contract-docs.test.ts` (1 test): innesto dei 8 JSDoc qualificati di Print e PDF e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/print-public-options.test.ts` (3 test): centering sui due assi e coordinate di disegno, persistenza dei flag best-fit/useMax senza mutare la geometria, snapshot del paginatore del workbook (ordine, omissione del foglio hidden, numerazione e dimensioni).

## STD-11 / tranche 23

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/sparkline-contract-docs.test.ts` (1 test): innesto dei 31 JSDoc qualificati delle sparklines classiche/formula e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/sparkline-public-options.test.ts` (2 test): comportamento del painter classico tramite enum EmptyValueStyle (gap/zero/connect; segmenti e coordinate), SparklineAxisMinMax (coordinate con scala individuale, condivisa e manuale) e DataOrientation.

## STD-11 / tranche 24

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/datachart-contract-docs.test.ts` (1 test): innesto dei 30 JSDoc qualificati DataCharts, testo dei limiti e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/datachart-public-options.test.ts` (3 test): aggregazione/bucket data/filtri/ordinamento e serie VALUE_NAMES con gli enum del namespace pubblico; formato scalato e font canvas; snapshot indipendente e round-trip JSON delle opzioni, incluse quelle solo memorizzate e non interpretate dal painter.

## STD-11 / tranche 25

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/gantt-contract-docs.test.ts` (1 test): innesto dei 20 JSDoc qualificati GanttSheet, testo dei limiti e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/gantt-public-options.test.ts` (2 test): indice DayOfWeek nella schedulazione a intervalli del calendario; TimescaleUnit e TimescaleTierMode nei label delle bande e GanttGridlineType nella linea della data corrente.

## STD-11 / tranche 26

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/workbook-metadata-contract-docs.test.ts` (1 test): innesto dei 19 JSDoc qualificati, distinzione dell'enum ResizeMode, limite del painter tab e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/workbook-metadata-options.test.ts` (4 test): proprietà custom e stili per stato con round-trip e rimozione; persistenza delle preferenze di layout anche non applicate e geometria dei tab; aree delle celle e HTML con intestazioni, policy/unit e selezione API; visibilità e cambio di foglio attivo.

## STD-11 / tranche 27

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/style-enum-contract-docs.test.ts` (1 test): innesto di 14 JSDoc qualificati, distinzione dei due enum target hyperlink, limite NumbersFitMode e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/style-enum-options.test.ts` (4 test): round-trip di allineamenti, direzione e flag decorazione combinati; pittura del pattern tramite enum pubblico; target hyperlink delle due namespace e mapping al nome di finestra; codici pubblici per opzioni non implementate (ListType, NumbersFitMode, VertAlign, VisualState).

## STD-11 / tranche 28

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/cell-mutation-contract-docs.test.ts` (1 test): innesto dei 14 JSDoc qualificati, testo dei limiti e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/cell-mutation-options.test.ts` (3 test): cancellazione selettiva del tracking senza ripristino dei valori, intestazioni HTML whole-axis per le quattro opzioni, codici pubblici di inserimento/trasformazione/paste operation e InvalidOperationType senza dichiarare funzionalità assenti.
- Nuovo `packages/spread-sheets/test/clipboard-public-options.test.ts` (1 test): azioni copy/cut/reset e paste all negli eventi della clipboard, spostamento della cella e svuotamento della sorgente.

## STD-11 / tranche 29

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/integration-contract-docs.test.ts` (1 test): innesto dei dieci JSDoc qualificati, inclusa la funzione esposta come proprietà, dichiarazione dei limiti e confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/integration-public-options.test.ts` (3 test): persistenza dei flag di collaborazione senza enforcement e replay che ignora operazioni non supportate; codici di file e apertura, assenza di open/import nel core; codice di errore quando manca il parser.

## STD-11 / tranche 30

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/barcode-contract-docs.test.ts` (1 test): innesto dei JSDoc di tutti gli undici costruttori generati, indicazione dei limiti di Code49, QRCode e DataMatrix, confronto AST senza commenti.
- Gli undici costruttori e BarcodeBase sono già esercitati da `barcode46.test.ts` (costruttori, descrittori, record e validazione); non servono duplicati.

## STD-11 / tranche 31

Nessun test preesistente modificato, rimosso o indebolito.

- Nuovo `packages/spread-sheets/test/chart-contract-docs.test.ts` (1 test): innesto dei 26 JSDoc qualificati, verifica dei limiti ed esempio, confronto AST senza commenti.
- Nuovo `packages/spread-sheets/test/chart-public-options.test.ts` (6 test): orientamento esplicito e switch; metadati degli assi; normalizzazione label, marker e tratteggio; acquisizione dei valori mancanti; palette e tinte; codici per le opzioni senza rendering.

## AGT-02 / skill consumer core

Nessun file di test esistente modificato, aggiunto, rimosso o indebolito. Verifica dedicata: estrazione dei sette esempi TS/TSX della skill in fixture temporanee nel workspace e compilazione con TypeScript strict, risoluzione Bundler, JSX React, tipi Vite per gli import CSS e `skipLibCheck: false`, contro le dichiarazioni dei pacchetti pubblicabili. Fixture rimosse a fine verifica.

## STD-11 / ripasso italiano — residui 1–3

Decisione del supervisore 2026-12-05 00:50: autorizzata esclusivamente la traduzione delle attese letterali nei test documentali. Stessi selettori, numero di test, verifiche di presenza/contenuto e confronto AST. Verificato riga per riga che le sole otto differenze nei test siano le seguenti (tutti i file sotto `packages/spread-sheets/test/`).

| File                               | Stringhe | Prima → dopo                                                                                                                                                                                                                                                                                           |
| ---------------------------------- | -------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `contract-docs.test.ts`            |        2 | «Owns the sheets, calculation service» → «Gestisce i fogli, il servizio di calcolo»; «Sparse worksheet model» → «Modello sparso del foglio di lavoro»                                                                                                                                                  |
| `formatting-contract-docs.test.ts` |        2 | «Extensible formatter constructor» → «Costruttore estendibile»; «Shared built-in colour palettes» → «Palette di colori predefinite e condivise»                                                                                                                                                        |
| `command-contract-docs.test.ts`    |        4 | «Numeric keyboard codes» → «Codici numerici dei tasti»; «Begins recording cell changes» → «Avvia la registrazione delle modifiche alle celle»; «Catalog of common event names» → «Catalogo dei nomi degli eventi comuni»; «Names used when binding handlers» → «Nomi usati per registrare gli handler» |

Nessun test aggiunto, rimosso, saltato o indebolito; core 6.877 test passati, 1 skip preesistente invariato.

## STD-11 / ripasso italiano — tranche 4

Decisione del supervisore 2026-12-05 00:50: tradotte esclusivamente le tre attese letterali di `packages/spread-sheets/test/validation-contract-docs.test.ts`.

| File                               | Stringhe | Prima → dopo                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------- | -------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `validation-contract-docs.test.ts` |        3 | «A reusable cell validation rule» → «Regola di validazione riutilizzabile per le celle»; «Relation evaluation currently combines both children with AND» → «la valutazione delle relazioni combina sempre le due condizioni con AND»; «notBetween currently builds the same inclusive interval» → «notBetween costruisce attualmente lo stesso intervallo inclusivo» |

Verificata l'identità del file precedente dopo la sola sostituzione delle tre stringhe: numero di test, selettori, verifiche di presenza/contenuto, confronto AST e altre asserzioni invariati. Nessun test aggiunto, rimosso, saltato o indebolito; core 6.877 test passati, 1 skip preesistente invariato.

## STD-11 / ripasso italiano — tranche 5

Decisione del supervisore 2026-12-05 00:50: tradotte esclusivamente le tre attese letterali di `packages/spread-sheets/test/conditional-formatting-contract-docs.test.ts`.

| File                                           | Stringhe | Prima → dopo                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------- | -------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conditional-formatting-contract-docs.test.ts` |        3 | «Worksheet-owned collection of conditional formatting rules» → «Raccolta di regole di formattazione condizionale del foglio di lavoro»; «state-driven style evaluation is not implemented» → «la valutazione dello stile in base allo stato non è implementata»; «Formula thresholds are partial» → «Parziale: per le soglie espresse come formula» |

Verificata l'identità del file precedente dopo la sola sostituzione delle tre stringhe: numero di test, selettori, verifiche di presenza/contenuto, confronto AST e altre asserzioni invariati. Nessun test aggiunto, rimosso, saltato o indebolito.

## STD-11 / ripasso italiano — tranche 6–8

Decisione del supervisore 2026-12-05 00:50: tradotte esclusivamente le sei attese letterali dei test documentali sotto `packages/spread-sheets/test/`.

| File                                   | Stringhe | Prima → dopo                                                                                                                                                           |
| -------------------------------------- | -------: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `filter-outline-contract-docs.test.ts` |        2 | «active column offsets» → «indici relativi delle colonne attive»; «inclusive zero-based axis indices» → «indici inclusivi dell'asse a partire da 0»                    |
| `table-binding-contract-docs.test.ts`  |        2 | «direct sheet writes» → «scritture dirette sul foglio»; «table-relative offsets» → «indici relativi alla tabella»                                                      |
| `comment-contract-docs.test.ts`        |        2 | «Sparse collection of classic notes» → «Raccolta sparsa di note classiche»; «incremental paging is not implemented» → «la paginazione incrementale non è implementata» |

Verificata l'identità dei tre file rispetto a HEAD dopo la sola sostituzione delle sei stringhe: numero di test, selettori, verifiche di presenza/contenuto, confronto AST e altre asserzioni invariati. Nessun test aggiunto, rimosso, saltato o indebolito.

## STD-11 / ripasso italiano — tranche 9–11

Decisione del supervisore 2026-12-05 00:50: tradotte esclusivamente le otto attese letterali nei test documentali sotto `packages/spread-sheets/test/`.

| File                                | Stringhe | Prima → dopo                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------- | -------: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cell-type-contract-docs.test.ts`   |        3 | «Button-list selection mode» → «Codici della modalità di selezione della lista di pulsanti»; «no upload, preview, download» → «non sono implementati caricamento, anteprima, download»; «dirty and invalidFormula are not evaluated» → «dirty e invalidFormula non vengono valutati»                                                               |
| `cell-extras-contract-docs.test.ts` |        2 | «the picker does not open automatically» → «il selettore non si apre automaticamente»; «Registration does not validate the pattern» → «La registrazione non valida il pattern»                                                                                                                                                                     |
| `drawing-contract-docs.test.ts`     |        3 | «A DOM overlay anchored above worksheet cells» → «Elemento DOM ancorato sopra le celle del foglio»; «the live preview samples the current rendered canvas» → «l'anteprima in tempo reale campiona il canvas attualmente disegnato»; «resizing scales their grouping-time layout» → «ridimensionarlo scala il layout al momento del raggruppamento» |

Verificata l'identità dei tre file rispetto a HEAD dopo la sola sostituzione delle otto stringhe: numero di test, selettori, verifiche di presenza/contenuto, confronto AST e altre asserzioni invariati. Nessun test aggiunto, rimosso, saltato o indebolito.
