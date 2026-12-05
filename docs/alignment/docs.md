# Traccia docs — core

Branch `align/docs`, perimetro esclusivo `packages/spread-sheets` (risposta supervisore 2026-12-04 13:20). B11: documentazione originale, nessuna modifica al contratto né ai test esistenti; le altre librerie spettano a docs2.

## STD-11

- [x] Tranche 1 — ingresso nel core: README, export del barrel, Workbook/Worksheet/CellRange e primitive del modello (Style, Range, LineBorder, Point, Rect, NameInfo). Documentare i vincoli e i limiti reali; verificare l'uso degli export e la trasmissione dei JSDoc alle dichiarazioni senza cambiare i tipi. Baseline consolidata delle tracce core: 256 file/6.768 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di comportamento.
  - Esito: README con setup senza peer, esempio valore/formula, API principali e migrazione named import; JSDoc dei 7 simboli del barrel e 9 classi del modello, inclusi vincoli e opzioni non implementate. 12 moduli di libreria modificati soltanto nei commenti (confronto AST senza commenti identico); nessuna nuova eccezione dimensionale. Propagazione documentale nelle dichiarazioni pubblicate senza modifica delle firme; 2 nuovi file di test (5 test). Eccezioni e ledger nei rispettivi registri della traccia.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 256 file/6.768 test → 258 file/6.773 test passati, 1 file/test skip preesistente immutato, inclusi i test di performance.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo, classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato). Report di root invariato.
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato. Nessun test esistente modificato.
  - File maggiori di codice rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; file di dati generati esclusi.
- [x] Tranche 2 — core: formattazione, culture e temi (FormatterBase, GeneralFormatter, CultureInfo, CultureManager, Theme, ColorScheme, ThemeFont, ThemeColors, ThemeFonts, Themes e CustomThemeManagerBase). JSDoc originali, limiti effettivi, documentazione di classe nel contratto senza mutarne i tipi e inventario dei test. Le altre classi Common e gli enum del modello saranno trattati nelle tranche dedicate. Baseline: core 258 file/6.773 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255.
  - Esito: JSDoc originali per 11 simboli del namespace e membri non ovvi (formato/parse, culture globali e metadata parziali, palette, font, manager); 11 moduli di libreria modificati solo nei commenti. Estensione dell'innesto nel contratto anche per classi implementate come valori costruttori. Tutti i simboli sono già esercitati da test comportamentali; un nuovo test documentale (nessun test precedente modificato).
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 258 file/6.773 test → 259 file/6.774 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; file di dati esclusi. Nuova eccezione dimensionale solo documentale: formatter-base.ts (104 righe).
- [x] Tranche 3 — core: dispatch dei comandi, storico undo/redo, transazioni, eventi e identità utente (9 simboli da inventario API). Commenti originali nelle dichiarazioni, inclusi enum e funzioni; test di uso delle scorciatoie e di pubblicazione JSDoc. Baseline: core 259 file/6.774 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessun cambio di comportamento o firma.
  - Esito: 9 simboli documentati in 7 moduli di libreria (solo commenti); chiariti i risultati reali dei comandi, i limiti di undo/redo e della transazione di celle, gli eventi di selezione interattiva e il limite del nome evento UserManager. Aggiunti 2 test (scorciatoia tramite Key e innesto JSDoc), nessun test preesistente modificato. Propagazione dei commenti di dichiarazione, anche per enum e funzioni, senza cambiare il contratto.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 259 file/6.774 test → 261 file/6.776 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; cataloghi di dati esclusi. Nuova eccezione esclusivamente documentale: user-manager.ts 117 (prima 99).
- [x] Tranche 4 — core: validazione dati e condizioni condivise (DefaultDataValidator, 7 factory, 5 enum DataValidation, Condition e 9 enum dei confronti/condizioni). JSDoc originali, limiti reali, innesto dei commenti nel contratto, copertura degli enum non ancora esercitati. Le regole e le visualizzazioni della formattazione condizionale restano per la tranche successiva. Baseline: core 261 file/6.776 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 23 simboli documentati, 6 moduli di libreria modificati solo nei commenti; JSDoc anche nei tipi pubblicati. Esplicitati i limiti effettivi (relazioni OR, notBetween, uniqueCondition isolata e codici di esito non gestiti dal core). Nuovi 2 file/5 test; nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 261 file/6.776 test → 263 file/6.781 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 5 — core: formattazione condizionale, regole e visualizzazioni (10 classi e 10 enum residui nel contratto; helper sparkline esposti a runtime). JSDoc originali, limitazioni effettive, pubblicazione dei commenti senza mutare firme e inventario test. Baseline: core 263 file/6.781 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255.
  - Esito: documentate tutte le 10 classi e 10 enum residui dell'area, più 8 helper runtime; 12 moduli di libreria modificati solo nei commenti. JSDoc di dichiarazione nelle due forme dei tipi pubblicati e confronto AST invariato. Limiti espliciti su priorità/stop, finestre data, regole state/sparkline, assi, icone e placeholder. Aggiunti due test; nessun test preesistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 263 file/6.781 test → 265 file/6.783 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 6 — core: filtri di riga, ordinamento dei filtri, raggruppamento assi e outline column (5 classi, 4 enum). Documentazione originale, limiti di visibilità/indici/eventi, propagazione dei JSDoc e test degli enum mancanti. GroupSort resta per la tranche TableSheet (nessun uso nel filtro). Baseline: core 265 file/6.783 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di comportamento o firma.
  - Esito: 9 simboli documentati, 5 moduli di libreria modificati solo nei commenti. JSDoc nelle due forme dei tipi pubblicati, confronto AST identico. Chiariti indici assoluti/relativi, eventi, condizioni attive, visibilità, gerarchia e limiti effettivi. Aggiunti due test; nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 265 file/6.783 test → 267 file/6.785 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; cataloghi di dati esclusi. Nuova eccezione dimensionale esclusivamente documentale: outline-column.ts (113 righe, prima 99).
- [x] Tranche 7 — core: tabelle del foglio, temi tabella, binding di celle e range con provider (10 classi, 1 enum). JSDoc originali, limiti effettivi, innesto nel contratto e test mancanti; esclusi TableSheet e DataManager, da trattare separatamente. Baseline: core 267 file/6.785 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Coverage API prima: 207/207 classi, 1.796/1.796 metodi, 252/252 enum, 1.369/1.369 dichiarazioni.
  - Esito: 11 simboli documentati (10 classi, 1 enum), 11 moduli di libreria modificati soltanto nei commenti. Esplicitati gli indici relativi/assoluti, gli effetti di rimozione e ridimensionamento, il binding live, i limiti dei flag, delle conversioni e dei provider. 2 nuovi file/5 test; nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 267 file/6.785 test → 269 file/6.790 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nuova eccezione esclusivamente documentale: table-manager.ts (116 righe, prima 100).
- [x] Tranche 8 — core: note classiche, thread, pannello commenti e relativi enum (10 simboli B11), azioni/helper runtime associati. JSDoc originali, limiti effettivi, innesto nel contratto e test mancanti; nessuna modifica di firma o comportamento. Baseline: core 269 file/6.790 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255.
  - Esito: documentati 10 simboli dell'inventario e 17 classi/azioni/helper/enum runtime associati, con 16 moduli di libreria modificati solo nei commenti. Esplicitati i limiti del rendering note, degli eventi, della paginazione e della conversione delle conversazioni. Aggiunti 2 file/4 test, nessun test preesistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 269 file/6.790 test → 271 file/6.794 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 9 — core: tipi di cella e stili di stato (16 classi e 8 enum CellTypes, CellStateManager e CellStatesType; Picture esposto a runtime). JSDoc originali, limiti reali di rendering/interazione/serializzazione, propagazione dei commenti e test mancanti. DropDownType e gli editor aggiuntivi restano per una tranche dedicata. Baseline: core 271 file/6.794 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Coverage API prima: 207/207 classi, 1.796/1.796 metodi, 252/252 enum, 1.369/1.369 dichiarazioni. Nessuna modifica di firma o comportamento.
  - Esito: 26 simboli B11 documentati (17 classi, 9 enum), più Picture runtime. 17 moduli di libreria modificati solo nei commenti; 128 JSDoc nelle dichiarazioni ESM/CJS, sintassi del contratto inalterata. Limiti espliciti per editor, hit test, JSON, liste, upload, diagonale, template, hyperlink e stati. Aggiunti 2 file/3 test; nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 al retry; il primo tentativo si fermava in finalize per SelectionMode omonimo in AutoMerge, corretta l'estrazione per nome qualificato e aggiunto il controllo nel nuovo test.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 271 file/6.794 test → 273 file/6.797 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nuove eccezioni esclusivamente documentali: cell-type-checkbox-list.ts e cell-type-combo-box.ts (110 righe ciascuno).
- [x] Tranche 10 — core: pulsanti, decorazioni e label di cella, configurazione dropdown, stato editor e InputMask (16 enum, 3 funzioni). JSDoc originali e limiti di rendering, configurazioni solo serializzate, registry delle maschere e validazione; test mancanti e innesto nel contratto senza cambio di tipi. Baseline: core 273 file/6.797 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255.
  - Esito: 19 simboli B11 documentati (16 enum, 3 funzioni), e 6 membri di CellRange chiariti; 4 moduli di libreria modificati soltanto nei commenti. Esplicitati i limiti dei dropdown, IME, posizionamento delle icone e maschere; 2 nuovi file/4 test, nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 273 file/6.797 test → 275 file/6.801 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale: input-mask-validation.ts 97 righe, range.ts già eccezione (284 righe).
- [x] Tranche 11 — core: oggetti flottanti, immagini sovrapposte e classi Shapes (12 classi). JSDoc originali, esempi dei manager, coordinate e ancoraggi, serializzazione e limiti di rendering/interazione; enum Shapes rinviati alla tranche dedicata. Innesto nel contratto senza mutarne i tipi. Baseline: core 275 file/6.801 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Coverage API prima: 207/207 classi, 1.796/1.796 metodi, 252/252 enum, 1.369/1.369 dichiarazioni. Nessun cambio di firma o comportamento.
  - Esito: 12 classi documentate, 12 moduli di libreria modificati soltanto nei commenti. 159 JSDoc a livello dichiarativo in ciascuna forma dei tipi pubblicati ESM/CJS; confronto AST identico. Chiariti gli ancoraggi, gli indici di stacking, la semantica delle formule e dei gruppi, i limiti del canvas camera, le opzioni memorizzate senza rendering/interazione e i limiti del JSON. Tutti i simboli hanno test comportamentali preesistenti; un nuovo file/1 test documentale. Nessun test preesistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 275 file/6.801 test → 276 file/6.802 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 12 — core: 25 enum Shapes e ImageLayout (26 simboli B11). JSDoc originali, limiti di rendering/interazione e metadati, innesto nel contratto, test comportamentali per i codici effettivamente interpretati e test di valori pubblici per i codici senza implementazione. Baseline: core 276 file/6.802 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Coverage API attesa: 207/207 classi, 1.796/1.796 metodi, 252/252 enum, 1.369/1.369 dichiarazioni. Nessuna modifica di firma o comportamento.
  - Esito: 26 enum documentati nel catalogo (solo commenti); JSDoc nelle dichiarazioni ESM/CJS, con AST invariato. Limiti espliciti per punte, tratto, riempimenti, testo, interazione, hit test, dimensionamento e layout immagine. Aggiunti 2 file/6 test; nessun test precedente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 276 file/6.802 test → 278 file/6.808 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Test mirati 2 file/6 test verdi prima dei gate; nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 13 — core: ricerca di celle, riempimento e auto-merge (2 classi, 11 enum). JSDoc originali, vincoli degli indici e delle maschere, differenze tra fillAuto e comando fill, limiti delle opzioni data e auto-merge; innesto nel contratto e test mancanti. Baseline: core 278 file/6.808 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Coverage API attesa: 207/207 classi, 1.796/1.796 metodi, 252/252 enum, 1.369/1.369 dichiarazioni. Nessuna modifica di firma o comportamento.
  - Esito: 13 simboli B11 documentati (2 classi, 11 enum), più i membri coinvolti di Worksheet e Workbook. Quattro moduli di libreria modificati soltanto nei commenti; 198 JSDoc in ciascuna forma delle dichiarazioni pubblicate, AST del contratto invariato. Chiariti i limiti effettivi di blockRange, bound finali, step data, comando fill auto e visualizzazione/selection auto-merge. Aggiunti 2 file/4 test; nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 278 file/6.808 test → 280 file/6.812 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Test mirati 2 file/4 test verdi prima dei gate; nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 882, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 14 — core: controlli DOM (FormulaPanel, FormulaTextBox, NameBox, StatusBar), lookup degli host, ContextMenu e Touch (10 classi, 5 funzioni). JSDoc originali e limiti reali, pubblicazione dei commenti, inventario dei test e copertura dei lookup eterogenei. Baseline: core 280 file/6.812 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 15 simboli B11 documentati (10 classi, 5 funzioni), 10 moduli di libreria modificati soltanto nei commenti. Chiariti i lifecycle, la distinzione dei lookup, i vincoli di binding, gli effetti dei comandi e le opzioni parziali di menu, status bar e touch. Pubblicati 213 JSDoc in ciascuna dichiarazione ESM/CJS, AST identico senza commenti. Aggiunti 2 file/3 test; nessun test preesistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 280 file/6.812 test → 282 file/6.815 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Test mirati 2 file/3 test verdi prima dei gate, nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 882, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 15 — core: slicer di tabelle e pivot, dati e filtri, controlli DOM, stili e manager (14 classi, 4 enum dei namespace Sheets.Slicers e Spread.Slicers). JSDoc originali, limiti effettivi, innesto nei tipi e inventario test; le classi del namespace Pivot verranno trattate separatamente. Baseline: core 282 file/6.815 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessun cambio di firma o comportamento.
  - Esito: 18 simboli B11 documentati (14 classi, 4 enum), 13 moduli di libreria modificati solo nei commenti. Precisati indici, filtri, anteprime, eventi, layout, limitazioni di DOM e rendering degli stili. 231 JSDoc in ciascuna dichiarazione ESM/CJS, AST invariato. Tutti i simboli già coperti da test comportamentali; aggiunto 1 file/1 test documentale, nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (ripetuta per includere le precisazioni finali dei commenti sui bordi).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 282 file/6.815 test → 283 file/6.816 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate falliti, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 882, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 16 — core: GC.Data (DataManager, Table, View e 3 enum). JSDoc originali, vincoli di caricamento, indici, relazione, filtro, modifiche locali/remote e metadati di stato; innesto nei tipi e test mancanti. TableSheet resta per una tranche dedicata. Baseline: core 283 file/6.816 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: documentati 6 simboli B11 (3 classi, 3 enum), 5 moduli di libreria modificati solo nei commenti. Precisati caricamento e cache, relazioni, indici nominali, posizione nella view vs tabella, modifiche e limiti del batch remoto, metadati di stile. 237 JSDoc dichiarativi nelle due forme pubblicate ESM/CJS, AST identico. Nuovi 2 file/2 test, nessun test preesistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (ripetuta dopo precisazioni finali dei commenti).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 283 file/6.816 test → 285 file/6.818 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate falliti, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 883, tablesheet/index.ts 535, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 17 — core: TableSheet, TableSheetPanel, BuiltInRowActions e 6 enum (4 del namespace TableSheet, GroupSort e Sheets.RowColumnStates). JSDoc originali, vincoli della vista e dei gruppi, limiti di layout e azioni, innesto nei tipi e test mancanti. Baseline: core 285 file/6.818 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 9 simboli B11 documentati (3 classi, 6 enum), 4 moduli di libreria modificati soltanto nei commenti. Precisati indici, binding, gerarchie, gruppi, filtri, opzioni e lifecycle del pannello, limiti delle azioni e dei codici enum. 246 JSDoc in ciascuna dichiarazione ESM/CJS, AST identico. Nuovi 2 file/4 test; nessun test preesistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 al retry; primo tentativo TS18048 nel nuovo test sul valore opzionale di getColumnWidth, aggiunto controllo esplicito che fallisce se assente.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 285 file/6.818 test → 287 file/6.822 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Test mirati 2 file/4 test verdi prima dei gate; nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 883, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 18 — core: le 10 classi Pivot (tabella, manager, viste, pannello, temi/stili e slicer pivot/timeline). JSDoc originali, coordinate, lifecycle, effetti sul foglio e limiti effettivi; innesto nel contratto e inventario test. I 26 enum Pivot restano per una tranche dedicata. Baseline: core 287 file/6.822 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 10 classi B11 documentate, 26 moduli di libreria modificati soltanto nei commenti. Precisati coordinate, aggiornamento delle celle, lifecycle, configurazioni delle viste e limiti effettivi di filtri, calcoli, stili e connessioni. JSDoc pubblicati nelle dichiarazioni ESM/CJS (256 ciascuna), confronto AST identico. Un nuovo test documentale; le dieci classi erano già coperte da test comportamentali. Nessun test esistente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 287 file/6.822 test → 288 file/6.823 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry di gate falliti, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 883, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nuova eccezione esclusivamente documentale: pivot/manager.ts (108 righe, prima 97).
- [x] Tranche 19 — core: i 26 enum GC.Pivot e GC.Spread.Pivot (filtri, aggregazioni, raggruppamenti, layout, pannello e aree). JSDoc originali, limiti effettivi e innesto nel contratto; inventario test e nuovi test per i codici non esercitati. Baseline: core 288 file/6.823 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: documentati tutti i 26 enum B11 del namespace Pivot, in un solo catalogo di libreria modificato esclusivamente nei commenti. Precisati supporto e limiti di raggruppamento, filtri (incluso il limite bottom del layout), trasformazioni, aree e opzioni. 282 JSDoc dichiarativi in ESM/CJS, AST invariato. Tre nuovi file/7 test, nessun test precedente modificato.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 288 file/6.823 test → 291 file/6.830 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate completi, nessun server avviato. I due lanci mirati durante la scrittura dei nuovi test hanno evidenziato gli offset del report, la necessità di collocare il campo raggruppato e impostare un tema esplicito, e il limite bottom del layout; i nuovi test caratterizzano il codice reale, senza cambiare codice funzionale o test preesistenti.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 883, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 20 — core: API di calcolo e funzioni personalizzate (23 simboli B11 nei namespace CalcEngine e modalità di calcolo). JSDoc originali, vincoli e limiti effettivi, propagazione nel contratto, inventario e nuovi test per lacune. Baseline: core 291 file/6.830 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 23 simboli B11 documentati (6 classi, 5 enum, 12 funzioni), 14 moduli di libreria modificati solo nei commenti. Esplicitati coordinate, maschere, binding, errori, modalità e limiti delle API async e goal seek. Aggiunti 2 file/3 test; nessun test esistente modificato; AST del contratto e della libreria invariato. Residuo inventario B11 (classi/enum/funzioni): 72 classi, 112 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 291 file/6.830 test → 293 file/6.833 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate completi, nessun server avviato. Il primo lancio mirato dei nuovi test ha evidenziato il limite regular in modalità manuale, descritto nel ledger; la caratterizzazione verifica ora regular e minimal.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 883, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi dati esclusi. Nuova eccezione esclusivamente documentale: calc/custom-function.ts (113 righe, prima 92).
- [x] Tranche 21 — core: modelli di report, template di celle e scenari (5 classi B11). JSDoc originali, esempi dei manager, limiti di espansione, write-back, memorizzazione, lifecycle e cattura dei valori; innesto nel contratto e inventario test. Baseline: core 293 file/6.833 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 5 classi documentate (5 moduli di libreria modificati solo nei commenti); JSDoc dichiarativi nelle forme ESM/CJS, AST della libreria e del contratto invariato. Precisati i limiti di layout, generazione, modifica e paginazione dei report, applicazione dei template, attivazione/cattura degli scenari e refresh del pannello. Aggiunti 2 file/3 test; nessun test esistente modificato. Residuo inventario B11: 67 classi, 112 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 293 file/6.833 test → 295 file/6.836 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato; build ripetuta dopo il completamento dei commenti.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 883, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi dati esclusi. Nuova eccezione esclusivamente documentale: report/template.ts (114 righe, prima 96).
- [x] Tranche 22 — core: stampa e font PDF (3 classi, 5 enum B11), opzioni di paginazione, unità, limiti della resa e innesto nel contratto. Baseline: core 295 file/6.836 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 8 simboli B11 (3 classi e 5 enum) e 3 classi runtime documentati; 8 moduli di libreria modificati soltanto nei commenti. 318 JSDoc nelle dichiarazioni ESM/CJS, confronto AST senza commenti identico a HEAD per la libreria e al contratto generato per i tipi. Esplicitati unità, indici e limiti di paginazione, opzioni solo memorizzate, filtro dei fogli e differenze tra PDF e stampa browser. Aggiunti 2 file/4 test, nessun test esistente modificato. Residuo inventario B11: 64 classi, 107 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 295 file/6.836 test → 297 file/6.840 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato; build/typecheck ripetuti dopo la precisazione documentale del filtro fogli.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.466, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 23 — core: sparklines classiche e formula (27 classi e 4 enum B11). JSDoc originali, limiti di rendering, gruppi, registrazione delle estensioni e configurazioni; innesto nel contratto e test mirati per gli enum non esercitati. Baseline: core 297 file/6.840 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 31 simboli B11 (27 classi e 4 enum), 7 moduli di libreria modificati soltanto nei commenti. 349 JSDoc nelle dichiarazioni ESM/CJS; confronto AST senza commenti identico al sorgente HEAD per la libreria e al contratto generato per i tipi. Chiariti i limiti di ancoraggio, serie, date, gruppi, record formula e rendering delle estensioni. Due nuovi file/3 test; nessun test esistente modificato. Residuo inventario B11: 37 classi, 103 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 297 file/6.840 test → 299 file/6.843 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato; lancio mirato dei 3 nuovi test verde prima dei gate.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi dati esclusi. Nuova eccezione solo documentale: sparkline-model.ts (117 righe, prima 88).
- [x] Tranche 24 — core: DataCharts (3 classi e 27 enum B11). JSDoc originali su configurazione, binding, coordinate, ciclo di vita e limiti dei painter/pannello; test di binding, persistenza delle opzioni non rese e innesto nel contratto. Baseline: core 299 file/6.843 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessun cambio di firma o comportamento.
  - Esito: 30 simboli B11 documentati (3 classi, 27 enum), 4 moduli di libreria modificati soltanto nei commenti; 379 JSDoc nelle dichiarazioni ESM/CJS, confronto AST invariato. Chiariti l'uso dei dati, gli ancoraggi e gli offset, la sostituzione della configurazione, i limiti del canvas e dell'inspector; testate le opzioni supportate e la persistenza di quelle non rese. 2 nuovi file/4 test, nessun test preesistente modificato. Residuo inventario B11: 34 classi, 76 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 299 file/6.843 test → 301 file/6.847 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato; lancio mirato dei 4 nuovi test verde prima dei gate.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nuove eccezioni solo documentali: config-panel.ts (102, prima 93), manager.ts (103, prima 98).
- [x] Tranche 25 — core: namespace GanttSheet (16 classi, 4 enum), pianificazione, calendario, binding e configurazione canvas. JSDoc originali, limiti effettivi, innesto nel contratto e test degli enum mancanti. Baseline: core 301 file/6.847 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 20 simboli B11 documentati (16 classi e 4 enum), 11 moduli di libreria modificati soltanto nei commenti; 399 JSDoc nelle dichiarazioni ESM/CJS con AST invariato. Precisati intervalli di lavoro, numerazione, scheduling e deferral, binding e limiti del canvas e dello zoom. 2 nuovi file/3 test; nessun test preesistente modificato. Esempio Project compilato contro l'entry point pubblicato. Residuo inventario B11: 18 classi, 72 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (ripetuto dopo le ultime rifiniture ai commenti, exit 0).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 301 file/6.847 test → 303 file/6.850 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo, classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Lancio mirato iniziale: 2 test verdi, 1 nuovo test documentale fallito per JSDoc Calendar associato per errore a CalendarSettings; corretto il commento, retry dei 3 nuovi test verde. Nessun retry delle suite esistenti, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 26 — core: metadati workbook (CustomDocPropsManager, SheetTabStyleManager) ed enum di navigazione/layout, intestazioni, selezione e ridimensionamento (17 enum B11). JSDoc originali, limiti effettivi, innesto nel contratto e test mancanti. Baseline: core 303 file/6.850 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessun cambio di firma o comportamento.
  - Esito: 19 simboli B11 (2 classi e 17 enum), 3 moduli di libreria modificati solo nei commenti; 418 JSDoc in ESM/CJS con AST invariato. Documentati i metadati e le preferenze UI, distinguendo i comportamenti parziali e non applicati. 2 nuovi file/5 test; nessun test preesistente modificato. Residuo inventario B11: 16 classi, 55 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (ripetuto dopo rifinitura JSDoc, exit 0).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0; primo tentativo TS2554 nel nuovo test (costruttore Worksheet con 3 argomenti), corretto usando setRowCount/setColumnCount senza toccare test esistenti.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 303 file/6.850 test → 305 file/6.855 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo, classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Lancio mirato iniziale: 5 test verdi; nessun retry delle suite esistenti, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 27 — core: 14 enum di stile, allineamento, posizione di scorrimento, decorazioni e target hyperlink. JSDoc originali, distinzione tra rendering effettivo e codici di solo contratto, innesto nei tipi e test mirati. Baseline: core 305 file/6.855 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 14 enum B11 documentati, catalogo enum modificato soltanto nei commenti; 432 JSDoc in ciascuna dichiarazione ESM/CJS, confronto AST identico. Chiariti allineamento, pattern, bordi, decorazioni, direzione, navigazione, contesto hyperlink e limiti dei codici non interpretati dal painter. Due nuovi file/5 test; nessun test esistente modificato. Residuo inventario B11: 16 classi, 41 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 305 file/6.855 test → 307 file/6.860 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo, classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Lancio mirato iniziale: 5 test verdi; nessun retry e nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 28 — core: 14 enum per clipboard, modifiche di intervalli, stato delle celle e notazione dei riferimenti. JSDoc originali, limiti effettivi, innesto nel contratto, inventario e nuovi test per le lacune. Baseline: core 307 file/6.860 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Coverage API prima: 207/207 classi, 1.796/1.796 metodi, 252/252 enum, 1.369/1.369 dichiarazioni. Nessuna modifica di firma o comportamento.
  - Esito: documentati 14 enum B11, catalogo enum modificato soltanto nei commenti; 446 JSDoc in ciascuna dichiarazione ESM/CJS, confronto AST identico. Chiariti maschere, copy/cut/reset, paste all e percorso separato per paste special, tracking senza revert, bounding range e codici senza dispatch. Aggiunti tre file/5 test; nessun test preesistente modificato. Residuo B11: 16 classi, 27 enum, 4 funzioni.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 307 file/6.860 test → 310 file/6.865 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo, classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Lancio mirato iniziale: 5 test verdi; nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 29 — core: collaborazione offline, integrazione I/O e lookup di tipi legacy (1 classe, 6 enum, 3 funzioni B11). JSDoc originali, limiti di replay, permessi non applicati, parser opzionale, codici di formato e lookup; innesto nel contratto e test mancanti. Baseline: core 310 file/6.865 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 10 simboli documentati, sei moduli di libreria modificati soltanto nei commenti; 456 JSDoc in ciascuna dichiarazione ESM/CJS, confronto AST identico. Chiariti i limiti della collaborazione locale (solo replay di valori, permessi non applicati, nessuna sincronizzazione), del parser opzionale, della cache font e del lookup globale. Aggiunti due file/4 test, nessun test esistente modificato. Residuo B11: 15 classi, 21 enum, 1 funzione (Barcode e Charts, dichiarati nel core ma forniti dagli add-on).
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 310 file/6.865 test → 312 file/6.869 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Lancio mirato: nuovo test documentale inizialmente fallito sulla ricerca di getTypeFromString; estesa l'estrazione alle proprietà funzione annidate, retry 4/4 passati. Nessun retry dei gate completi e nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale.
- [x] Tranche 30 — core: le undici classi Barcode e la base runtime comune. JSDoc originali sui costruttori generati, separazione fra disponibilità delle classi nel core e registrazione delle formule tramite add-on, limiti dei renderer e validazione; pubblicazione dei commenti senza modificare le firme. Baseline: core 312 file/6.869 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. I 26 simboli Charts restano per la tranche seguente.
  - Esito: 11 simboli dell'inventario e BarcodeBase runtime documentati in due moduli di libreria, AST identici. Chiariti i limiti effettivi di validazione, rendering e attivazione delle formule. Aggiunto un test di pubblicazione JSDoc; tutti i costruttori erano già esercitati da barcode46.test.ts. Nessun test esistente modificato. Residuo B11: 4 classi, 21 enum e 1 funzione nel namespace Charts.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 312 file/6.869 test → 313 file/6.870 test passati, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nessuna nuova eccezione dimensionale (barcode-ex.ts 64, barcode-class.ts 80).
- [x] Tranche 31 — core: namespace Charts (4 classi, 21 enum, 1 funzione). JSDoc originali, limiti di rendering e gestione serie, innesto nel contratto e test degli enum mancanti. Baseline: core 313 file/6.870 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di firma o comportamento.
  - Esito: 26 simboli B11 documentati, 6 moduli di libreria modificati solo nei commenti. Chiariti limiti di rendering, modifiche delle serie, orientamento e valori mancanti; 2 nuovi file/7 test, nessun test esistente modificato. Inventario finale: 493/493 classi, enum e funzioni B11 mappati, nessun nome qualificato mancante o duplicato; i 7 export del barrel e tutti i 493 simboli hanno almeno un riferimento a test nel registro.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 al retry; primo tentativo fermato nel finalize per il percorso dell'enum AxisCrossPoint senza prefisso GC, corretto il nome qualificato nell'estrattore della tranche.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 313 file/6.870 test → 315 file/6.877 test passati, 1 file/test skip preesistente invariato; performance incluse. Test mirati: 2 file/7 test, tutti verdi.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato), report root invariato.
    - `git diff --check`: exit 0. Nessun server avviato.
  - File maggiori rimasti (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518; cataloghi di dati esclusi. Nuova eccezione solo documentale: collection.ts (111, prima 96).
- [x] STD-11 concluso per il core: README e inventario B11 completati, 493/493 dichiarazioni classi/enum/funzioni annotate nei tipi pubblicati e 7/7 export del barrel documentati e testati. Nessun cambio di contratto; resta AGT-02, da eseguire in una sessione distinta.

### Inventario export documentati e test associati

Percorsi dei test relativi a `packages/spread-sheets/test/`.

| Export pubblico                                                                                | Test che lo esercita                                                                                                            |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `GC`                                                                                           | `model.test.ts`, `distribution.test.ts`, `public-entry.test.ts`                                                                 |
| `Spread`                                                                                       | `model.test.ts`, `distribution.test.ts`, `public-entry.test.ts`                                                                 |
| `Data`                                                                                         | `data-manager.test.ts`, `public-entry.test.ts`                                                                                  |
| `Pivot`                                                                                        | `public-entry.test.ts` (identità con GC.Pivot e Spread.Pivot); `pivot.test.ts` (comportamento del namespace condiviso)          |
| `designerSerializationMode`                                                                    | `public-entry.test.ts`                                                                                                          |
| `userColor`                                                                                    | `public-entry.test.ts`                                                                                                          |
| `blocksToText`                                                                                 | `public-entry.test.ts`                                                                                                          |
| `GC.Spread.Sheets.Workbook`                                                                    | `model.test.ts`, `task105-workbook.test.ts`, `serialization.test.ts`, `public-entry.test.ts`                                    |
| `GC.Spread.Sheets.Worksheet`                                                                   | `model.test.ts`, `worksheet.test.ts`, `task105-worksheet.test.ts`, `public-entry.test.ts`                                       |
| `GC.Spread.Sheets.CellRange`                                                                   | `range.test.ts`, `task105-cellrange-style.test.ts`                                                                              |
| `GC.Spread.Sheets.Style`                                                                       | `range.test.ts`, `task105-cellrange-style.test.ts`                                                                              |
| `GC.Spread.Sheets.Range`                                                                       | `range.test.ts`                                                                                                                 |
| `GC.Spread.Sheets.LineBorder`                                                                  | `range.test.ts`, `task157-lineborder.test.ts`                                                                                   |
| `GC.Spread.Sheets.Point`                                                                       | `range.test.ts`                                                                                                                 |
| `GC.Spread.Sheets.Rect`                                                                        | `range.test.ts`                                                                                                                 |
| `GC.Spread.Sheets.NameInfo`                                                                    | `names.test.ts` (istanza creata tramite addCustomName/getCustomName, lettura, aggiornamento e rinomina)                         |
| `GC.Spread.Formatter.FormatterBase`                                                            | `task105-features.test.ts` (costruttore, valori base, JSON, sottoclasse)                                                        |
| `GC.Spread.Formatter.GeneralFormatter`                                                         | `formatter.test.ts`, `culture-it.test.ts`, `task116-format-it.test.ts` (fallback con warning)                                   |
| `GC.Spread.Common.CultureInfo`                                                                 | `formatter.test.ts`, `culture-it.test.ts`                                                                                       |
| `GC.Spread.Common.CultureManager`                                                              | `formatter.test.ts`, `culture-it.test.ts`                                                                                       |
| `GC.Spread.Sheets.Theme`                                                                       | `themes.test.ts`, `task105-features.test.ts`                                                                                    |
| `GC.Spread.Sheets.ColorScheme`                                                                 | `themes.test.ts`, `task105-cellrange-style.test.ts`                                                                             |
| `GC.Spread.Sheets.ThemeFont`                                                                   | `themes.test.ts`, `task105-features.test.ts`                                                                                    |
| `GC.Spread.Sheets.ThemeColors`                                                                 | `themes.test.ts` (palette e valori dei colori)                                                                                  |
| `GC.Spread.Sheets.ThemeFonts`                                                                  | `themes.test.ts`, `task105-features.test.ts` (catalogo, font e fallback)                                                        |
| `GC.Spread.Sheets.Themes`                                                                      | `themes.test.ts` (catalogo e font), `wb46.test.ts`                                                                              |
| `GC.Spread.Sheets.CustomThemeManagerBase`                                                      | `task105-features.test.ts` (costruzione diretta fallisce, manager concreto e JSON)                                              |
| `GC.Spread.Commands.CommandManager`                                                            | `commands.test.ts`, `commands-sweep.test.ts` (registrazione, contesto, dispatch, shortcut)                                      |
| `GC.Spread.Commands.UndoManager`                                                               | `commands.test.ts`, `task139-undo-cells.test.ts`, `task139-undo-structure.test.ts`                                              |
| `GC.Spread.Commands.Key`                                                                       | `command-key.test.ts` (codice Enter, registrazione e rimozione shortcut)                                                        |
| `GC.Spread.Common.Events`                                                                      | `commands-sweep.test.ts`, `task105-features.test.ts` (costante CurrentUserChanged)                                              |
| `GC.Spread.Common.UserManager`                                                                 | `task105-features.test.ts` (provider e identità), `threaded-comments.test.ts` (guest)                                           |
| `GC.Spread.Sheets.Events`                                                                      | `selection-user-events.test.ts`, `data-features.test.ts` (binding ed emissione)                                                 |
| `GC.Spread.Sheets.Commands.startTransaction`                                                   | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.Commands.endTransaction`                                                     | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.Commands.undoTransaction`                                                    | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.DataValidation.DefaultDataValidator`                                         | `task100-datavalidation.test.ts`, `task108-validation-edit.test.ts`, `task134-cf-dv.test.ts`                                    |
| `GC.Spread.Sheets.DataValidation.createListValidator`                                          | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.createFormulaListValidator`                                   | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.createFormulaValidator`                                       | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.createNumberValidator`                                        | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.createTextLengthValidator`                                    | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.createDateValidator`                                          | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.createTimeValidator`                                          | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.CriteriaType`                                                 | `task100-datavalidation.test.ts`                                                                                                |
| `GC.Spread.Sheets.DataValidation.DataValidationResult`                                         | `validation-enums.test.ts` (codici pubblici; nessun dispatch implementato nel core)                                             |
| `GC.Spread.Sheets.DataValidation.ErrorStyle`                                                   | `task100-datavalidation.test.ts`, `task108-validation-edit.test.ts`                                                             |
| `GC.Spread.Sheets.DataValidation.HighlightPosition`                                            | `validation-enums.test.ts` (posizione del marker sul canvas)                                                                    |
| `GC.Spread.Sheets.DataValidation.HighlightType`                                                | `validation-enums.test.ts`, `t80-rendering-draw.test.ts`                                                                        |
| `GC.Spread.Sheets.ConditionalFormatting.Condition`                                             | `task100-conditionalformatting.test.ts`, `validation-enums.test.ts`                                                             |
| `GC.Spread.Sheets.ConditionalFormatting.ColorCompareType`                                      | `validation-enums.test.ts`                                                                                                      |
| `GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators`                                   | `task100-datavalidation.test.ts`, `task100-conditionalformatting.test.ts`                                                       |
| `GC.Spread.Sheets.ConditionalFormatting.ConditionType`                                         | `task100-conditionalformatting.test.ts`                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.CustomValueType`                                       | `validation-enums.test.ts`                                                                                                      |
| `GC.Spread.Sheets.ConditionalFormatting.DateCompareType`                                       | `validation-enums.test.ts`                                                                                                      |
| `GC.Spread.Sheets.ConditionalFormatting.GeneralComparisonOperators`                            | `task105-features.test.ts`, `validation-enums.test.ts`                                                                          |
| `GC.Spread.Sheets.ConditionalFormatting.LogicalOperators`                                      | `validation-enums.test.ts`                                                                                                      |
| `GC.Spread.Sheets.ConditionalFormatting.QuarterType`                                           | `validation-enums.test.ts`                                                                                                      |
| `GC.Spread.Sheets.ConditionalFormatting.TextCompareType`                                       | `task100-conditionalformatting.test.ts`                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.ConditionalFormats`                                    | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`, `conditional-formatting-example.test.ts`                      |
| `GC.Spread.Sheets.ConditionalFormatting.ConditionRuleBase`                                     | `task100-conditionalformatting.test.ts` (range, priorità, condizioni, reset)                                                    |
| `GC.Spread.Sheets.ConditionalFormatting.NormalConditionRule`                                   | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.ScaleRule`                                             | `task100-conditionalformatting.test.ts`, `task140-cf-scale.test.ts`                                                             |
| `GC.Spread.Sheets.ConditionalFormatting.ScaleValue`                                            | `cell-types-api.test.ts`, `task100-conditionalformatting.test.ts`                                                               |
| `GC.Spread.Sheets.ConditionalFormatting.DataBarRule`                                           | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.IconCriterion`                                         | `task100-conditionalformatting.test.ts` (soglia e JSON)                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.IconSetRule`                                           | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.SparklineRule`                                         | `task100-conditionalformatting.test.ts` (configurazione e flag; non disegno)                                                    |
| `GC.Spread.Sheets.ConditionalFormatting.StateRule`                                             | `task100-conditionalformatting.test.ts` (tipo e stato; non disegno)                                                             |
| `GC.Spread.Sheets.ConditionalFormatting.AverageConditionType`                                  | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.BarDirection`                                          | `task100-conditionalformatting.test.ts`                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.DataBarAxisPosition`                                   | `task100-conditionalformatting.test.ts`                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.DateOccurringType`                                     | `task100-conditionalformatting.test.ts`, `task99-stubs.test.ts`                                                                 |
| `GC.Spread.Sheets.ConditionalFormatting.IconSetType`                                           | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.IconValueType`                                         | `task100-conditionalformatting.test.ts`                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.RuleType`                                              | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.ScaleValueType`                                        | `task100-conditionalformatting.test.ts`, `task140-cf-scale.test.ts`                                                             |
| `GC.Spread.Sheets.ConditionalFormatting.TextComparisonOperators`                               | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.Top10ConditionType`                                    | `task100-conditionalformatting.test.ts`, `task134-cf-dv.test.ts`                                                                |
| `GC.Spread.Sheets.ConditionalFormatting.DateExConditionExpectType`                             | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ConditionalFormatting.CF_CELL_PLACEHOLDER`                                   | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ConditionalFormatting.CF_RANGE_PLACEHOLDER`                                  | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ConditionalFormatting.SparklineFormulaBuilder`                               | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ConditionalFormatting.normalizeSparklineFormulaPlaceholdersForCollaboration` | `commands-sweep.test.ts` (pass-through)                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.restoreSparklineFormulaPlaceholders`                   | `commands-sweep.test.ts` (pass-through)                                                                                         |
| `GC.Spread.Sheets.ConditionalFormatting.validateSparklineType`                                 | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ConditionalFormatting.validateSparklineOptions`                              | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.Filter.RowFilterBase`                                                        | `task105-features.test.ts` (metodi tramite HideRowFilter e sottoclasse con hook)                                                |
| `GC.Spread.Sheets.Filter.HideRowFilter`                                                        | `data-features.test.ts`, `task105-features.test.ts`                                                                             |
| `GC.Spread.Sheets.Filter.FilterActionType`                                                     | `task105-features.test.ts` (azione ricevuta da onFilter)                                                                        |
| `GC.Spread.Sheets.SortState`                                                                   | `sort-value-order-supervisor.test.ts`, `slicer-object.test.ts`                                                                  |
| `GC.Spread.Sheets.Outlines.Outline`                                                            | `outlines.test.ts`, `task158-outline-strip.test.ts`, `outline-enums.test.ts`                                                    |
| `GC.Spread.Sheets.Outlines.OutlineInfo`                                                        | `outlines.test.ts` (nodi, parent/children e stati)                                                                              |
| `GC.Spread.Sheets.Outlines.OutlineDirection`                                                   | `outline-enums.test.ts` (marker prima/dopo il gruppo)                                                                           |
| `GC.Spread.Sheets.Outlines.OutlineState`                                                       | `outline-enums.test.ts` (stato e visibilità)                                                                                    |
| `GC.Spread.Sheets.OutlineColumn.OutlineColumn`                                                 | `task105-worksheet.test.ts`, `scenarios-data-outlines.test.ts` (gerarchia, checkbox, visibilità e JSON)                         |
| `GC.Spread.Sheets.Tables.Table`                                                                | `task101-tables.test.ts`, `task132-tables.test.ts`, `table-mutations.test.ts`, `task141-tables-calc.test.ts`                    |
| `GC.Spread.Sheets.Tables.TableManager`                                                         | `task101-tables.test.ts`, `table-remove-options.test.ts`                                                                        |
| `GC.Spread.Sheets.Tables.TableColumn`                                                          | `task101-tables.test.ts`, `task132-tables.test.ts`                                                                              |
| `GC.Spread.Sheets.Tables.TableStyle`                                                           | `task101-tables.test.ts`, `table-mutations.test.ts`                                                                             |
| `GC.Spread.Sheets.Tables.TableTheme`                                                           | `task101-tables.test.ts`, `task109-tables.test.ts`                                                                              |
| `GC.Spread.Sheets.Tables.TableThemes`                                                          | `task101-tables.test.ts` (84 temi), `task109-tables.test.ts`                                                                    |
| `GC.Spread.Sheets.Tables.CustomTableThemeManager`                                              | `task101-tables.test.ts`, `task105-features.test.ts`                                                                            |
| `GC.Spread.Sheets.Tables.TableRemoveOptions`                                                   | `table-remove-options.test.ts` (nessun flag, singoli flag e combinazione)                                                       |
| `GC.Spread.Sheets.Bindings.CellBindingSource`                                                  | `task132-binding.test.ts`, `task105-features.test.ts`                                                                           |
| `GC.Spread.Sheets.DataRange.DataRange`                                                         | `scenarios-data-outlines.test.ts`, `task102-datacharts-datarange-menu.test.ts`                                                  |
| `GC.Spread.Sheets.DataRange.DataRangeManager`                                                  | `scenarios-data-outlines.test.ts`, `task102-datacharts-datarange-menu.test.ts`                                                  |
| `GC.Spread.Sheets.Comments.Comment`                                                            | `task101-comments.test.ts`, `data-features.test.ts`, `task157-comment-commands.test.ts`                                         |
| `GC.Spread.Sheets.Comments.CommentManager`                                                     | `task101-comments.test.ts`, `data-features.test.ts`                                                                             |
| `GC.Spread.Sheets.Comments.Padding`                                                            | `task101-comments.test.ts`, `cell-types-api.test.ts`                                                                            |
| `GC.Spread.Sheets.Comments.CommentState`                                                       | `comment-namespace.test.ts` (stati serializzati)                                                                                |
| `GC.Spread.Sheets.Comments.DisplayMode`                                                        | `comment-ui.test.ts` (visibilità e connettore)                                                                                  |
| `GC.Spread.Sheets.MentionContextType`                                                          | `comment-namespace.test.ts` (costante; limite del payload evento)                                                               |
| `GC.Spread.Sheets.ThreadedComments.ContentType`                                                | `threaded-comments.test.ts`, `comment-namespace.test.ts` (blocchi link, testo e menzione)                                       |
| `GC.Spread.Sheets.ThreadedComments.ThreadedComment`                                            | `threaded-comments.test.ts`, `commands-sweep.test.ts`                                                                           |
| `GC.Spread.Sheets.ThreadedComments.ThreadedCommentManager`                                     | `threaded-comments.test.ts`, `commands-sweep.test.ts`                                                                           |
| `GC.Spread.Sheets.ThreadedComments.ThreadedCommentPanel`                                       | `task95-panel.test.ts`, `panel46.test.ts`                                                                                       |
| `GC.Spread.Sheets.Comments.CommentDeleteUndoAction`                                            | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.Comments.CommentPropertyUndoAction`                                          | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.ThreadedCommentFilterType`                                  | `commands-sweep.test.ts`, `panel46.test.ts`                                                                                     |
| `GC.Spread.Sheets.ThreadedComments.Reply`                                                      | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.AddThreadedCommentUndoAction`                               | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.RemoveThreadedCommentUndoAction`                            | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.UpdateThreadedCommentUndoAction`                            | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.AddThreadedCommentReplyUndoAction`                          | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.RemoveThreadedCommentReplyUndoAction`                       | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.UpdateThreadedCommentReplyUndoAction`                       | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.NavigateNextThreadedCommentAction`                          | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.NavigatePreviousThreadedCommentAction`                      | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.cloneContentBlock`                                          | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.fromSJSThreadedComment`                                     | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.replyToIReply`                                              | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.replyToCapabilityCommentText`                               | `commands-sweep.test.ts`                                                                                                        |
| `GC.Spread.Sheets.ThreadedComments.toSJSThreadedComment`                                       | `comment-namespace.test.ts` (primo reply, mapping autore e link)                                                                |
| `GC.Spread.Sheets.CellTypes.Base`                                                              | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.Button`                                                            | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.ButtonList`                                                        | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.CheckBox`                                                          | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.CheckBoxList`                                                      | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.ColumnHeader`                                                      | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.ComboBox`                                                          | `task100-celltypes.test.ts`, `cell-types-api.test.ts`, `cell-type-display.test.ts` (lookup testo/indice/valore)                 |
| `GC.Spread.Sheets.CellTypes.Corner`                                                            | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.DataObject`                                                        | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.Diagonal`                                                          | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.FileUpload`                                                        | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.HyperLink`                                                         | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.RadioButtonList`                                                   | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.RangeTemplate`                                                     | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.RowHeader`                                                         | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.Text`                                                              | `task100-celltypes.test.ts`, `cell-types-api.test.ts`                                                                           |
| `GC.Spread.Sheets.CellTypes.CheckBoxTextAlign`                                                 | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.Direction`                                                         | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.DivergeDirection`                                                  | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.EditorType`                                                        | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.EditorValueType`                                                   | `task100-celltypes.test.ts`, `cell-type-display.test.ts` (lookup testo/indice/valore)                                           |
| `GC.Spread.Sheets.CellTypes.HyperLinkTargetType`                                               | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.SelectionMode`                                                     | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.TextAlign`                                                         | `task100-celltypes.test.ts`                                                                                                     |
| `GC.Spread.Sheets.CellTypes.Picture`                                                           | `cell-type-display.test.ts` (configurazione e ripristino JSON, estensione runtime)                                              |
| `GC.Spread.Sheets.CellState.CellStateManager`                                                  | `tablesheet.test.ts` (template, add, clear, JSON, rendering)                                                                    |
| `GC.Spread.Sheets.CellStatesType`                                                              | `tablesheet.test.ts` (hover applicato dal renderer)                                                                             |
| `GC.Spread.Sheets.ButtonImageType`                                                             | `cell-extra-enums.test.ts` (risoluzione immagine/glyph e visibilità)                                                            |
| `GC.Spread.Sheets.ButtonPosition`                                                              | `cell-extra-enums.test.ts` (layout sinistro/destro)                                                                             |
| `GC.Spread.Sheets.ButtonVisibility`                                                            | `cell-extra-enums.test.ts` (stato selezionato, in editing e inattivo)                                                           |
| `GC.Spread.Sheets.CalendarPage`                                                                | `cell-extra-enums.test.ts` (round-trip delle opzioni, nessuna UI picker)                                                        |
| `GC.Spread.Sheets.CalendarStartDay`                                                            | `cell-extra-enums.test.ts` (round-trip delle opzioni)                                                                           |
| `GC.Spread.Sheets.CaptionAlignment`                                                            | `cell-extra-enums.test.ts` (risoluzione del lato della didascalia)                                                              |
| `GC.Spread.Sheets.CornerPosition`                                                              | `cell-extra-enums.test.ts` (combinazione dei flag e coordinate dei corner fold)                                                 |
| `GC.Spread.Sheets.DropdownListValue`                                                           | `cell-extra-enums.test.ts` (round-trip delle opzioni lista)                                                                     |
| `GC.Spread.Sheets.DropDownType`                                                                | `cell-extra-enums.test.ts`, `cell-extras.test.ts` (round-trip/JSON)                                                             |
| `GC.Spread.Sheets.EditorStatus`                                                                | `worksheet-data-state.test.ts` (ciclo di editing e isEditing)                                                                   |
| `GC.Spread.Sheets.IconPosition`                                                                | `cell-extra-enums.test.ts` (round-trip della posizione nella decorazione)                                                       |
| `GC.Spread.Sheets.ImeMode`                                                                     | `cell-extra-enums.test.ts`, `task105-cellrange-style.test.ts` (metadati dello stile; hook no-op in `task100-celltypes.test.ts`) |
| `GC.Spread.Sheets.LabelAlignment`                                                              | `cell-extra-enums.test.ts` (coordinate della label)                                                                             |
| `GC.Spread.Sheets.LabelVisibility`                                                             | `cell-extra-enums.test.ts`, `cell-extras.test.ts` (paint con/senza valore e visibilità)                                         |
| `GC.Spread.Sheets.LayoutDirection`                                                             | `cell-extra-enums.test.ts` (round-trip del layout lista)                                                                        |
| `GC.Spread.Sheets.LayoutDisplayAs`                                                             | `cell-extra-enums.test.ts` (round-trip del layout lista)                                                                        |
| `GC.Spread.Sheets.InputMask.getNamedPatterns`                                                  | `task100-statusbar-inputmask.test.ts` (elenco e rimozione)                                                                      |
| `GC.Spread.Sheets.InputMask.namedPattern`                                                      | `task100-statusbar-inputmask.test.ts`, `m5-controls.test.ts` (registrazione, lookup e rimozione)                                |
| `GC.Spread.Sheets.InputMask.validatePattern`                                                   | `task100-statusbar-inputmask.test.ts`, `m5-controls.test.ts` (grammatica, quantificatori, date e messaggi di errore)            |
| `GC.Spread.Sheets.FloatingObjects.FloatingObject`                                              | `task101-floating-objects.test.ts` (content, anchor, flags, clone, JSON)                                                        |
| `GC.Spread.Sheets.FloatingObjects.FloatingObjectCollection`                                    | `task101-floating-objects.test.ts` (add/remove, lookup e stacking), `shape-anchors.test.ts`                                     |
| `GC.Spread.Sheets.FloatingObjects.Picture`                                                     | `task101-floating-objects.test.ts` (source, bordi, stretch, dimensioni), `shape-anchors.test.ts`                                |
| `GC.Spread.Sheets.Shapes.CameraShape`                                                          | `task101-shapes.test.ts`, `shapes.test.ts` (range e factory)                                                                    |
| `GC.Spread.Sheets.Shapes.ConnectorShape`                                                       | `task101-shapes.test.ts`, `shapes.test.ts` (tipo, endpoint, formula, factory)                                                   |
| `GC.Spread.Sheets.Shapes.FormControlShape`                                                     | `task101-shapes.test.ts`, `shapes.test.ts` (options, valore e factory)                                                          |
| `GC.Spread.Sheets.Shapes.GroupShape`                                                           | `task81-shape-classes.test.ts`, `shape-base.test.ts`, `task101-shapes.test.ts` (gruppi, spostamenti, stacking e flag)           |
| `GC.Spread.Sheets.Shapes.PictureShape`                                                         | `task101-shapes.test.ts`, `shapes.test.ts` (src, formato, dimensioni originali e factory)                                       |
| `GC.Spread.Sheets.Shapes.Shape`                                                                | `shapes.test.ts`, `task101-shapes.test.ts` (testo, style, formule e rotazione)                                                  |
| `GC.Spread.Sheets.Shapes.ShapeBase`                                                            | `shape-base.test.ts`, `shape-anchors.test.ts`, `task101-shapes.test.ts` (anchor, flag, formule, snapshot)                       |
| `GC.Spread.Sheets.Shapes.ShapeCollection`                                                      | `shapes.test.ts`, `task101-shapes.test.ts` (add, stacking, lookup, group, JSON e hit test)                                      |
| `GC.Spread.Sheets.Shapes.ShapeStyle`                                                           | `task101-shapes.test.ts`, `shapes.test.ts` (fill/line, textEffect/textFrame e merge)                                            |
| `GC.Spread.Sheets.ImageLayout`                                                                 | `style46.test.ts`, `shape-enums.test.ts` (layout immagine DOM e limite zoom)                                                    |
| `GC.Spread.Sheets.Shapes.ArrowheadLength`                                                      | `shape-enums.test.ts` (codici conservati nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.ArrowheadStyle`                                                       | `shape-enums.test.ts` (codici conservati nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.ArrowheadWidth`                                                       | `shape-enums.test.ts` (codici conservati nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.AutoShapeType`                                                        | `shapes.test.ts`, `shape-base.test.ts`, `shape-enums.test.ts` (preset nello stile e factory)                                    |
| `GC.Spread.Sheets.Shapes.CompoundType`                                                         | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.ConnectorType`                                                        | `shape-enums.test.ts` (factory e preset straight/elbow/curve)                                                                   |
| `GC.Spread.Sheets.Shapes.FormControlType`                                                      | `shape-enums.test.ts` (factory ListBox)                                                                                         |
| `GC.Spread.Sheets.Shapes.GradientFillType`                                                     | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.HitTestLineEnd`                                                       | `shape-enums.test.ts` (identificatori pubblici, non esiti di hit test)                                                          |
| `GC.Spread.Sheets.Shapes.HitTestType`                                                          | `shape-enums.test.ts` (identificatori pubblici, non esiti di hit test)                                                          |
| `GC.Spread.Sheets.Shapes.HorizontalAlign`                                                      | `shape-enums.test.ts` (codice in textFrame)                                                                                     |
| `GC.Spread.Sheets.Shapes.LinearGradientFillDirection`                                          | `shape-enums.test.ts` (gradi conservati nello stile raw)                                                                        |
| `GC.Spread.Sheets.Shapes.LineCapStyle`                                                         | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.LineJoinStyle`                                                        | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.ListBoxSelectionType`                                                 | `shape-enums.test.ts` (opzioni del controllo, non interazione)                                                                  |
| `GC.Spread.Sheets.Shapes.PresetLineDashStyle`                                                  | `shape-enums.test.ts` (mapping dash del grafico)                                                                                |
| `GC.Spread.Sheets.Shapes.RadialGradientFillDirection`                                          | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.ResizeHandleType`                                                     | `shape-enums.test.ts` (identificatori pubblici)                                                                                 |
| `GC.Spread.Sheets.Shapes.ResizeMode`                                                           | `shape-enums.test.ts` (codici pubblici, non vincoli di drag)                                                                    |
| `GC.Spread.Sheets.Shapes.ShapeFillType`                                                        | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.SnapMode`                                                             | `shape-enums.test.ts` (lettura e scrittura del flag)                                                                            |
| `GC.Spread.Sheets.Shapes.TextDirection`                                                        | `shape-enums.test.ts` (codice in textFrame)                                                                                     |
| `GC.Spread.Sheets.Shapes.TextureFillAlignment`                                                 | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.TextureFillMirrorType`                                                | `shape-enums.test.ts` (codice conservato nello stile raw)                                                                       |
| `GC.Spread.Sheets.Shapes.VerticalAlign`                                                        | `shape-enums.test.ts` (codice in textFrame)                                                                                     |
| `GC.Spread.Sheets.Search.SearchCondition`                                                      | `search-api.test.ts`, `range-operation-enums.test.ts` (query e limiti delle coordinate)                                         |
| `GC.Spread.Sheets.Search.SearchResult`                                                         | `search-api.test.ts` (risultato e miss)                                                                                         |
| `GC.Spread.Sheets.Search.SearchFlags`                                                          | `search-api.test.ts`, `range-operation-enums.test.ts` (blockRange non limita la scansione)                                      |
| `GC.Spread.Sheets.Search.SearchFoundFlags`                                                     | `search-api.test.ts` (target combinati incluse formule e commenti)                                                              |
| `GC.Spread.Sheets.Search.SearchOrder`                                                          | `search-api.test.ts` (scansione inversa)                                                                                        |
| `GC.Spread.Sheets.Fill.AutoFillType`                                                           | `task139-undo-cells.test.ts`, `task139b-merge.test.ts`, `range-operation-enums.test.ts` (comando auto e undo)                   |
| `GC.Spread.Sheets.Fill.FillDateUnit`                                                           | `range-operation-enums.test.ts` (codici enum, non supporto della granularità calendario)                                        |
| `GC.Spread.Sheets.Fill.FillDirection`                                                          | `task155-excel.test.ts`, `task139-undo-cells.test.ts` (direzione e asse)                                                        |
| `GC.Spread.Sheets.Fill.FillSeries`                                                             | `task105-worksheet.test.ts`, `task155-excel.test.ts` (serie per righe/colonne)                                                  |
| `GC.Spread.Sheets.Fill.FillType`                                                               | `wb46.test.ts`, `task155-excel.test.ts`, `range-operation-enums.test.ts` (tipi di riempimento)                                  |
| `GC.Spread.Sheets.AutoMerge.AutoMergeDirection`                                                | `wb46.test.ts` (registrazione, rimozione e JSON)                                                                                |
| `GC.Spread.Sheets.AutoMerge.AutoMergeMode`                                                     | `wb46.test.ts` (metadati free/restricted)                                                                                       |
| `GC.Spread.Sheets.AutoMerge.SelectionMode`                                                     | `wb46.test.ts` (metadato e round-trip JSON)                                                                                     |
| `GC.Spread.Sheets.ContextMenu.ContextMenu`                                                     | `m5-controls.test.ts`, `task102-datacharts-datarange-menu.test.ts` (menu indipendenti, definizioni e hook)                      |
| `GC.Spread.Sheets.ContextMenu.MenuView`                                                        | `m5-controls.test.ts`, `task102-datacharts-datarange-menu.test.ts` (elementi, opzioni e metadati)                               |
| `GC.Spread.Sheets.FormulaPanel.FormulaEditor`                                                  | `task102-formulapanel-calcengine.test.ts`, `formula-panel-io.test.ts` (binding, formattazione, comandi e distruzione)           |
| `GC.Spread.Sheets.FormulaPanel.findControl`                                                    | `task102-formulapanel-calcengine.test.ts`, `dom-control-lookup.test.ts` (lookup filtrato per tipo)                              |
| `GC.Spread.Sheets.FormulaTextBox.FormulaTextBox`                                               | `m5-controls.test.ts` (binding, commit con undo, refresh e cleanup)                                                             |
| `GC.Spread.Sheets.FormulaTextBox.findControl`                                                  | `m5-controls.test.ts`, `dom-control-lookup.test.ts` (lookup e deregistrazione)                                                  |
| `GC.Spread.Sheets.NameBox.NameBox`                                                             | `m5-controls.test.ts` (navigazione a un range e dispose)                                                                        |
| `GC.Spread.Sheets.NameBox.findControl`                                                         | `dom-control-lookup.test.ts` (lookup per id/elemento, figlio escluso e dispose)                                                 |
| `GC.Spread.Sheets.StatusBar.StatusBar`                                                         | `m5-controls.test.ts`, `task100-statusbar-inputmask.test.ts`, `task103-statusbar-format.test.ts` (riepiloghi, zoom, lifecycle)  |
| `GC.Spread.Sheets.StatusBar.StatusItem`                                                        | `m5-controls.test.ts`, `task100-statusbar-inputmask.test.ts` (item custom, hook di lifecycle e update)                          |
| `GC.Spread.Sheets.StatusBar.findControl`                                                       | `task100-statusbar-inputmask.test.ts`, `dom-control-lookup.test.ts` (lookup per host, registrazione condivisa)                  |
| `GC.Spread.Sheets.Touch.TouchToolStrip`                                                        | `touch.test.ts`, `task101-touch.test.ts` (collezione, apertura, dimensioni, eventi)                                             |
| `GC.Spread.Sheets.Touch.TouchToolStripItem`                                                    | `touch.test.ts`, `task101-touch.test.ts` (label, font, callback e visibilità)                                                   |
| `GC.Spread.Sheets.Touch.TouchToolStripSeparator`                                               | `touch.test.ts`, `task101-touch.test.ts` (nomi, aggiunta e gate)                                                                |
| `GC.Spread.Sheets.findControl`                                                                 | `core46.test.ts`, `dom-control-lookup.test.ts` (lookup workbook esatto, null dopo destroy, esclusione controlli DOM)            |
| `GC.Spread.Sheets.Slicers.CustomSlicerThemeManager`                                            | `slicer-styles.test.ts`, `task102-slicers.test.ts` (registrazione, collisioni, sostituzione, risoluzione)                       |
| `GC.Spread.Sheets.Slicers.CustomTimelineThemeManager`                                          | `slicer-styles.test.ts`, `task102-slicers.test.ts` (creazione TimelineStyle e aggiornamento)                                    |
| `GC.Spread.Sheets.Slicers.DOMTableSlicer`                                                      | `slicer-ui.test.ts`, `task102-slicers.test.ts` (proprietà flottanti e riferimenti alla tabella)                                 |
| `GC.Spread.Sheets.Slicers.ItemSlicer`                                                          | `slicer-ui.test.ts`, `task102-slicers.test.ts` (DOM, click, filtri, lifecycle)                                                  |
| `GC.Spread.Sheets.Slicers.Slicer`                                                              | `slicer-object.test.ts`, `slicer-ui.test.ts`, `task102-slicers.test.ts` (geometria, eventi, stili, selezione e JSON)            |
| `GC.Spread.Sheets.Slicers.SlicerBorder`                                                        | `slicer-styles.test.ts`, `task102-slicers.test.ts` (attributi, clonazione, JSON)                                                |
| `GC.Spread.Sheets.Slicers.SlicerCollection`                                                    | `slicer-object.test.ts`, `task102-slicers.test.ts` (add/get/all/remove, serializzazione)                                        |
| `GC.Spread.Sheets.Slicers.SlicerStyle`                                                         | `slicer-styles.test.ts`, `slicer-object.test.ts` (slot, JSON e risoluzione)                                                     |
| `GC.Spread.Sheets.Slicers.SlicerStyleInfo`                                                     | `slicer-styles.test.ts`, `task102-slicers.test.ts` (font, bordi, colori e JSON)                                                 |
| `GC.Spread.Sheets.Slicers.SlicerStyles`                                                        | `slicer-styles.test.ts` (factory statiche e istanze indipendenti)                                                               |
| `GC.Spread.Sheets.Slicers.SlicerType`                                                          | `slicer-styles.test.ts`, `task102-pivot-slicers.test.ts` (codici e factory per pivot/timeline)                                  |
| `GC.Spread.Sheets.Slicers.TableSlicerData`                                                     | `slicer-data.test.ts` (visibilità, selezione e aggiornamento tabella)                                                           |
| `GC.Spread.Sheets.Slicers.TimelineLevel`                                                       | `slicer-styles.test.ts`, `task102-pivot-slicers.test.ts` (livelli della timeline)                                               |
| `GC.Spread.Sheets.Slicers.TimelineStyle`                                                       | `slicer-styles.test.ts`, `task102-slicers.test.ts` (slot e JSON)                                                                |
| `GC.Spread.Sheets.Slicers.TimelineStyles`                                                      | `slicer-styles.test.ts` (factory statiche e nomi)                                                                               |
| `GC.Spread.Slicers.GeneralSlicerData`                                                          | `slicer-data.test.ts`, `task102-slicers.test.ts` (distinti, filtri, aggregati e listener)                                       |
| `GC.Spread.Slicers.FilteredOutDataType`                                                        | `slicer-data.test.ts` (esclusioni per colonna corrente/altra/tutte)                                                             |
| `GC.Spread.Slicers.SlicerAggregateType`                                                        | `slicer-data.test.ts` (11 aggregati numerici e conteggi)                                                                        |
| `GC.Data.DataManager`                                                                          | `data-manager.test.ts` (registro e relazioni), `tablesheet.test.ts`                                                             |
| `GC.Data.Table`                                                                                | `data-manager.test.ts` (fetch, schema, ricerca, indici, modifiche e remoto), `tablesheet.test.ts`                               |
| `GC.Data.View`                                                                                 | `data-manager.test.ts` (proiezione, filtri, formule, gruppo, modifiche), `tablesheet.test.ts`                                   |
| `GC.Data.RowColumnStates`                                                                      | `tablesheet.test.ts` (hasRowState), `data-state-enums.test.ts` (metadati)                                                       |
| `GC.Data.StateRuleDirection`                                                                   | `data-state-enums.test.ts` (metadati delle regole)                                                                              |
| `GC.Data.ViewArea`                                                                             | `data-state-enums.test.ts` (metadati delle aree)                                                                                |

| `GC.Spread.Sheets.TableSheet.TableSheet` | `tablesheet.test.ts`, `tablesheet-interchange.test.ts`, `tablesheet-print.test.ts`, `tablesheet-enums.test.ts` (binding, gruppi, gerarchie, modifiche, JSON e stampa) |
| `GC.Spread.Sheets.TableSheet.TableSheetPanel` | `tablesheet-panel.test.ts` (campi, gruppi, summary, sorveglianza della vista, detach/destroy) |
| `GC.Spread.Sheets.TableSheet.BuiltInRowActions` | `commands-sweep.test.ts` (descrittori, codici e registrazione nelle opzioni riga) |
| `GC.Spread.Sheets.TableSheet.ActionType` | `tablesheet-enums.test.ts` (codici pubblici; nessun dispatcher attraverso l'enum) |
| `GC.Spread.Sheets.TableSheet.GroupLayoutMode` | `tablesheet-enums.test.ts`, `tablesheet-interchange.test.ts` (codici pubblici e default JSON tabular) |
| `GC.Spread.Sheets.TableSheet.GroupOutlinePosition` | `tablesheet-enums.test.ts`, `tablesheet.test.ts` (posizione e cambio larghezza header) |
| `GC.Spread.Sheets.TableSheet.ShowSourceOptions` | `tablesheet-enums.test.ts`, `tablesheet-panel.test.ts` (codici e rendering delle etichette con showSource) |
| `GC.Spread.Sheets.GroupSort` | `tablesheet-enums.test.ts` (codici e conservazione del descrittore, non ordinamento per modalità) |
| `GC.Spread.Sheets.RowColumnStates` | `tablesheet-enums.test.ts` (bit attivo/dirty e hover non supportato) |

| `GC.Spread.Pivot.PivotTable` | `pivot.test.ts`, `task102-pivot.test.ts`, `task116-pivot-core.test.ts`, `pivot42.test.ts` (layout, aggregazione, cache, filtri, calcoli e raggruppamenti) |
| `GC.Spread.Pivot.PivotTable.PivotTableViewManager` | `task102-pivot.test.ts`, `pivot42.test.ts` (save/add/get/remove/apply, ripristino configurazione) |
| `GC.Spread.Sheets.PivotTableManager` | `task102-pivot.test.ts`, `pivot.test.ts` (add/get/find/remove, customList, aree) |
| `GC.Spread.Pivot.PivotPanel` | `pivot42-panel.test.ts`, `task102-pivot.test.ts` (campi, sezioni, defer, lookup, lifecycle) |
| `GC.Spread.Pivot.PivotTableStyle` | `pivot.test.ts`, `task102-pivot.test.ts` (font e JSON) |
| `GC.Spread.Pivot.PivotTableTheme` | `task102-pivot.test.ts`, `pivot.test.ts` (slot, dimensioni, JSON e applicazione) |
| `GC.Spread.Pivot.PivotTableThemes` | `task102-pivot.test.ts`, `pivot.test.ts` (85 temi, contenuto e lookup) |
| `GC.Spread.Pivot.CustomPivotTableThemeManager` | `task102-pivot.test.ts`, `pivot.test.ts` (registrazione, lookup, rimozione e update) |
| `GC.Spread.Pivot.PivotTableItemSlicer` | `pivot42-slicer.test.ts`, `task102-pivot-slicers.test.ts` (binding, filtri, connessioni, stile e JSON) |
| `GC.Spread.Pivot.PivotTableTimelineSlicer` | `pivot42-slicer.test.ts`, `task102-pivot-slicers.test.ts` (selezioni date, connessioni, livelli, scroll, stile e JSON) |

| `GC.Pivot.DataPosition` | `pivot.test.ts` (posizione valori) |
| `GC.Pivot.DateGroupType` | `pivot-enums.test.ts`, `pivot42.test.ts` (gruppi date) |
| `GC.Pivot.PivotAdvancedDateFilterBy` | `pivot-enums.test.ts` (codici pubblici, non implementato) |
| `GC.Pivot.PivotCaptionFilterOperator` | `pivot-enums.test.ts` (filtro prefisso) |
| `GC.Pivot.PivotConditionType` | `pivot-enums.test.ts` (caption, value, top10; data non implementata) |
| `GC.Pivot.PivotDataType` | `pivot.test.ts`, `pivot42.test.ts` (inferenza tipo) |
| `GC.Pivot.PivotDateFilterOperator` | `pivot-enums.test.ts` (codici pubblici, non implementato) |
| `GC.Pivot.PivotShowDataAs` | `pivot-enums.test.ts`, `task116-pivot-core.test.ts` (rapporti e modalità relative non implementate) |
| `GC.Pivot.PivotShowDataAsBaseItemType` | `pivot-enums.test.ts` (conservazione descrittore, non valutato) |
| `GC.Pivot.PivotSourceFieldType` | `pivot-enums.test.ts`, `pivot42.test.ts` (campo raggruppato) |
| `GC.Pivot.PivotTop10FilterOperator` | `pivot-enums.test.ts` (evaluator bottom, descrittore e limite del layout) |
| `GC.Pivot.PivotTop10FilterType` | `pivot-enums.test.ts` (count e limite bottom) |
| `GC.Pivot.PivotValueFilterOperator` | `pivot-enums.test.ts`, `pivot.test.ts` (filtro aggregato e JSON) |
| `GC.Pivot.SortType` | `pivot.test.ts` (ordinamento) |
| `GC.Pivot.SubtotalType` | `pivot.test.ts`, `task116-pivot-core.test.ts` (aggregazioni) |
| `GC.Spread.Pivot.CalcItemAggregation` | `pivot-enums.test.ts`, `pivot42.test.ts` (esclusione calcoli) |
| `GC.Spread.Pivot.DisplayFields` | `pivot-enums.test.ts` (flag JSON, non layout) |
| `GC.Spread.Pivot.GrandTotalPosition` | `pivot.test.ts` (totali) |
| `GC.Spread.Pivot.PivotAreaAxisType` | `pivot-enums.test.ts` (codici pubblici, non implementato) |
| `GC.Spread.Pivot.PivotAreaReference` | `pivot-enums.test.ts` (codici pubblici, non implementato) |
| `GC.Spread.Pivot.PivotAreaType` | `pivot-enums.test.ts` (lookup temi ed esclusione button) |
| `GC.Spread.Pivot.PivotPanelLayoutType` | `pivot-panel-enums.test.ts`, `pivot42-panel.test.ts` (classe layout senza rimontaggio) |
| `GC.Spread.Pivot.PivotPanelSection` | `pivot-panel-enums.test.ts`, `pivot42-panel.test.ts` (bitmask visibilità) |
| `GC.Spread.Pivot.PivotTableFieldType` | `pivot.test.ts`, `pivot-enums.test.ts` (ruoli) |
| `GC.Spread.Pivot.PivotTableLayoutType` | `pivot.test.ts`, `pivot42.test.ts` (layout e viste) |
| `GC.Spread.Pivot.SubtotalsPosition` | `pivot.test.ts`, `task102-pivot.test.ts` (posizioni subtotali) |

| `GC.Spread.CalcEngine.AsyncEvaluateContext` | `task102-formulapanel-calcengine.test.ts` (callback del risultato; non integrato nell'evaluator) |
| `GC.Spread.CalcEngine.CalcArray` | `task102-formulapanel-calcengine.test.ts` (dimensioni e valori) |
| `GC.Spread.CalcEngine.CalcError` | `task102-formulapanel-calcengine.test.ts`, `calc/engine.test.ts` (parse, errori di formula) |
| `GC.Spread.CalcEngine.Expression` | `task102-formulapanel-calcengine.test.ts`, `calc/engine.test.ts` (costruzione, nodi e round-trip) |
| `GC.Spread.CalcEngine.ExpressionType` | `calc/engine.test.ts` (tag funzione) |
| `GC.Spread.CalcEngine.Functions.AsyncFunction` | `task102-formulapanel-calcengine.test.ts`, `calc-public-modes.test.ts` (hook di base; chiamata sincrona e hook async non invocato) |
| `GC.Spread.CalcEngine.Functions.AsyncFunctionEvaluateMode` | `calc-public-modes.test.ts` (codici di scheduling; non implementato) |
| `GC.Spread.CalcEngine.Functions.Function` | `calc/engine.test.ts`, `formula-api.test.ts`, `task102-formulapanel-calcengine.test.ts` (registrazione, valutazione, lazy branch e contesto) |
| `GC.Spread.CalcEngine.Functions.defineGlobalCustomFunction` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (registrazione e formula) |
| `GC.Spread.CalcEngine.Functions.findGlobalFunction` | `task102-formulapanel-calcengine.test.ts` (lookup case-insensitive ed elenco) |
| `GC.Spread.CalcEngine.Functions.removeGlobalFunction` | `task102-formulapanel-calcengine.test.ts`, `calc/engine.test.ts` (rimozione dal registro) |
| `GC.Spread.CalcEngine.LanguagePackages.languagePackages` | `calc/language-package.test.ts`, `task114-win-it.test.ts` (attivazione, localizzazione e reset) |
| `GC.Spread.Sheets.CalcEngine.evaluateFormula` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (valore scalare e matrice) |
| `GC.Spread.Sheets.CalcEngine.evaluateFormulaAsync` | `task102-formulapanel-calcengine.test.ts`, `calc-public-modes.test.ts` (risoluzione Promise, valutazione immediata) |
| `GC.Spread.Sheets.CalcEngine.expressionToFormula` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (testo della formula) |
| `GC.Spread.Sheets.CalcEngine.formulaToExpression` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (struttura dei nodi) |
| `GC.Spread.Sheets.CalcEngine.formulaToRanges` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (range e sheetName) |
| `GC.Spread.Sheets.CalcEngine.goalSeek` | `task102-formulapanel-calcengine.test.ts` (convergenza scrivendo l'input) |
| `GC.Spread.Sheets.CalcEngine.RangeReferenceRelative` | `calc/engine.test.ts` (maschera endRowRelative nella formattazione) |
| `GC.Spread.Sheets.CalcEngine.rangesToFormula` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (unione di riferimenti) |
| `GC.Spread.Sheets.CalcEngine.rangeToFormula` | `calc/engine.test.ts`, `task102-formulapanel-calcengine.test.ts` (A1, R1C1 e dollari) |
| `GC.Spread.Sheets.CalculationMode` | `calc-public-modes.test.ts`, `task159-calc-mode.test.ts` (modalità auto/manual/partial) |
| `GC.Spread.Sheets.CalculationType` | `calc/recalc-order.test.ts`, `task159-calc-mode.test.ts`, `calc-public-modes.test.ts` (all, rebuild, minimal e limite regular) |

| `GC.Spread.Report.ReportSheet` | `report.test.ts`, `report-parameters.test.ts`, `report-chrome.test.ts`, `task105-features.test.ts`, `task99-stubs.test.ts`, `report-template-limits.test.ts` (espansione, filtri, pagine, conversione, parametri, collasso, modifiche e limite layout) |
| `GC.Spread.Report.TemplateSheet` | `report.test.ts`, `task105-features.test.ts`, `report-template-limits.test.ts` (binding, settings, JSON, layout non implementato) |
| `GC.Spread.Sheets.NamedCellTemplates.NamedCellTemplatesManager` | `task105-features.test.ts`, `range.test.ts`, `task105-worksheet.test.ts` (registro, cattura e applicazione) |
| `GC.Spread.Sheets.Scenarios.ScenarioManager` | `scenarios-data-outlines.test.ts`, `task105-workbook.test.ts` (materializzazione, cattura, applicazione, ripristino, snapshot, eventi assenti e JSON) |
| `GC.Spread.Sheets.Scenarios.ScenarioPanel` | `panel46.test.ts` (binding del workbook, refresh, lista, badge e lifecycle) |

| `GC.Spread.Sheets.Print.PaperSize` | `print.test.ts`, `pdf.test.ts` (dimensioni standard/custom, unità, orientamento) |
| `GC.Spread.Sheets.Print.PrintInfo` | `print.test.ts`, `pdf.test.ts`, `task105-worksheet.test.ts`, `print-public-options.test.ts` (accessor, range, serializzazione, pagination, flag parziali) |
| `GC.Spread.Sheets.PDF.PDFFontsManager` | `pdf-truetype.test.ts` (registro, dati font validi/non validi, fallback e font incorporati) |
| `GC.Spread.Sheets.Print.PaperKind` | `print.test.ts`, `pdf.test.ts` (tabella delle dimensioni) |
| `GC.Spread.Sheets.Print.PrintCentering` | `print-public-options.test.ts` (offset di tutte le quattro modalità) |
| `GC.Spread.Sheets.Print.PrintPageOrder` | `print.test.ts` (ordine delle pagine) |
| `GC.Spread.Sheets.Print.PrintPageOrientation` | `print.test.ts`, `pdf.test.ts` (orientamento e dimensioni PDF) |
| `GC.Spread.Sheets.Print.PrintVisibilityType` | `pdf.test.ts`, `print-public-options.test.ts` (header mostrati/nascosti) |
| `GC.Spread.Sheets.Print.WorksheetPaginator` (runtime) | `print.test.ts`, `print-public-options.test.ts` (pagine e geometria) |
| `GC.Spread.Sheets.Print.WorkbookPaginator` (runtime) | `print-public-options.test.ts` (ordine dei fogli e omissione dei fogli hidden) |
| `GC.Spread.Sheets.Print.SheetPageInfo` (runtime) | `print-public-options.test.ts` (snapshot, dimensioni e numerazione) |

| `GC.Spread.Sheets.Sparklines.Sparkline` | `task101-sparklines.test.ts`, `task116-sparklines.test.ts`, sparkline-public-options.test.ts (range, posizione, gruppi, clone, JSON, canvas) |
| `GC.Spread.Sheets.Sparklines.SparklineGroup` | `task101-sparklines.test.ts`, `task116-sparklines.test.ts`, sparkline-public-options.test.ts (membership, impostazioni, clone, JSON e assi condivisi) |
| `GC.Spread.Sheets.Sparklines.SparklineSetting` | `task101-sparklines.test.ts`, `task116-sparklines.test.ts`, sparkline-public-options.test.ts (default, clone, JSON e opzioni painter) |
| `GC.Spread.Sheets.Sparklines.SparklineEx` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (base, hook, registro custom e JSON) |
| `GC.Spread.Sheets.Sparklines.DataOrientation` | `task116-sparklines.test.ts`, sparkline-public-options.test.ts (serie verticale/orizzontale) |
| `GC.Spread.Sheets.Sparklines.EmptyValueStyle` | sparkline-public-options.test.ts (gap, zero, connect e chiamate di disegno) |
| `GC.Spread.Sheets.Sparklines.SparklineAxisMinMax` | sparkline-public-options.test.ts (coordinate canvas con scala individuale, condivisa e manuale) |
| `GC.Spread.Sheets.Sparklines.SparklineType` | `task116-sparklines.test.ts`, sparkline-public-options.test.ts (line, column, winloss) |
| `GC.Spread.Sheets.Sparklines.AreaSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.BoxPlotSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.BulletSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.CascadeSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.ColumnSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.GaugeKPISparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.HBarSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.HistogramSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.LineSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.LollipopVariSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.MonthSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.ParetoSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.PieSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.ProgressSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.RangeBlockSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.ScatterSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.SpreadSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.StackedSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.VariSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.VBarSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.WinlossSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.YearSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome, arità, record formula e disegno) |
| `GC.Spread.Sheets.Sparklines.ImageSparkline` | `task101-sparklines.test.ts`, sparklines-ex.test.ts (costruttore, nome IMAGE e createFunction nullo) |

| `GC.Spread.Sheets.DataCharts.DataChart` | `datacharts.test.ts`, `task102-datacharts-datarange-menu.test.ts`, `t80-datacharts-surface.test.ts`, `datachart-public-options.test.ts` (coordinate, ancoraggi, configurazione, rendering e JSON) |
| `GC.Spread.Sheets.DataCharts.DataChartManager` | `datacharts.test.ts`, `task102-datacharts-datarange-menu.test.ts` (nomi, ordine, rimozione, JSON) |
| `GC.Spread.Sheets.DataCharts.DataChartConfigPanel` | `task102-datacharts-datarange-menu.test.ts` (host, attach/detach/destroy, lookup) |
| `GC.Spread.Sheets.DataCharts.Aggregate` | `datacharts-binding.test.ts`, `datachart-public-options.test.ts` (riduzione di gruppi) |
| `GC.Spread.Sheets.DataCharts.AnimationEasing` | `datachart-public-options.test.ts` (metadati easing persistiti) |
| `GC.Spread.Sheets.DataCharts.AxisPosition` | `datachart-public-options.test.ts` (metadati posizione asse persistiti) |
| `GC.Spread.Sheets.DataCharts.AxisType` | `datachart-public-options.test.ts` (asse y nel JSON) |
| `GC.Spread.Sheets.DataCharts.ComparisonOperator` | `datacharts-binding.test.ts`, `datachart-public-options.test.ts` (filtri record) |
| `GC.Spread.Sheets.DataCharts.DataChartType` | `datacharts.test.ts`, `t80-datacharts-surface.test.ts`, `datachart-public-options.test.ts` (famiglie, rendering e configurazione) |
| `GC.Spread.Sheets.DataCharts.DateMode` | `datacharts-binding.test.ts`, `datachart-public-options.test.ts` (raggruppamento per data) |
| `GC.Spread.Sheets.DataCharts.EncodingField` | `datachart-public-options.test.ts` (serie VALUE_NAMES e ordinamento) |
| `GC.Spread.Sheets.DataCharts.FontStyle` | `datachart-public-options.test.ts` (font canvas italic) |
| `GC.Spread.Sheets.DataCharts.FormatType` | `datachart-public-options.test.ts` (divisore e suffisso) |
| `GC.Spread.Sheets.DataCharts.FunnelType` | `datachart-public-options.test.ts` (metadati forma funnel persistiti) |
| `GC.Spread.Sheets.DataCharts.HAlign` | `datachart-public-options.test.ts` (metadati allineamento orizzontale persistiti) |
| `GC.Spread.Sheets.DataCharts.LegendPosition` | `datachart-public-options.test.ts` (metadati posizione legenda persistiti) |
| `GC.Spread.Sheets.DataCharts.LegendType` | `datachart-public-options.test.ts` (metadati legenda size persistiti) |
| `GC.Spread.Sheets.DataCharts.LineAspect` | `datachart-public-options.test.ts` (metadati interpolazione persistiti) |
| `GC.Spread.Sheets.DataCharts.LogicalOperation` | `datacharts-binding.test.ts`, `datachart-public-options.test.ts` (AND/OR fra filtri) |
| `GC.Spread.Sheets.DataCharts.OrderType` | `datacharts-binding.test.ts`, `datachart-public-options.test.ts` (ordinamento categorie per aggregato) |
| `GC.Spread.Sheets.DataCharts.Orientation` | `datachart-public-options.test.ts` (metadati orientamento funnel persistiti) |
| `GC.Spread.Sheets.DataCharts.OverlappingLabels` | `datachart-public-options.test.ts` (metadati collisione etichette persistiti) |
| `GC.Spread.Sheets.DataCharts.StringOperator` | `datacharts-binding.test.ts`, `datachart-public-options.test.ts` (filtri testuali) |
| `GC.Spread.Sheets.DataCharts.SymbolShape` | `datachart-public-options.test.ts` (metadati simbolo persistiti) |
| `GC.Spread.Sheets.DataCharts.TextOverflow` | `datachart-public-options.test.ts` (metadati overflow persistiti) |
| `GC.Spread.Sheets.DataCharts.TextPosition` | `datachart-public-options.test.ts` (metadati posizione etichette persistiti) |
| `GC.Spread.Sheets.DataCharts.TickMark` | `datachart-public-options.test.ts` (metadati tacche persistiti) |
| `GC.Spread.Sheets.DataCharts.ValueOptionType` | `datachart-public-options.test.ts` (tipo di limite asse persistito) |
| `GC.Spread.Sheets.DataCharts.ValueScaleType` | `datachart-public-options.test.ts` (tipo scala asse persistito) |
| `GC.Spread.Sheets.DataCharts.VAlign` | `datachart-public-options.test.ts` (metadati allineamento verticale persistiti) |

| `GC.Spread.Sheets.GanttSheet.Calendar` | `gantt-calendar.test.ts`, `gantt-work-time.test.ts`, `task102-gantt-model.test.ts` (preset, copia, intervalli, override) |
| `GC.Spread.Sheets.GanttSheet.CalendarSettings` | `gantt-calendar.test.ts`, `task102-gantt-model.test.ts`, `gantt-mapping.test.ts` (default e conversioni) |
| `GC.Spread.Sheets.GanttSheet.Collection` | `gantt-collection.test.ts`, `gantt-scheduling.test.ts`, `task102-gantt-model.test.ts` (inserimento, mutazione, lookup e array live) |
| `GC.Spread.Sheets.GanttSheet.CustomWorkWeek` | `gantt-work-time.test.ts`, `task102-gantt-model.test.ts` (intervalli datati e limiti) |
| `GC.Spread.Sheets.GanttSheet.DayOfWeek` | `gantt-public-options.test.ts` (schedulazione al primo intervallo del martedì) |
| `GC.Spread.Sheets.GanttSheet.GanttGridlines` | `task102-gantt-view.test.ts`, `gantt-sheet.test.ts`, `gantt-public-options.test.ts` (configurazione e rendering della data corrente) |
| `GC.Spread.Sheets.GanttSheet.GanttGridlineType` | `gantt-public-options.test.ts` (pattern tratteggiato e assenza della linea corrente) |
| `GC.Spread.Sheets.GanttSheet.GanttMapping` | `gantt-mapping.test.ts`, `task102-gantt-model.test.ts` (booleani, date, interi, durata e modalità) |
| `GC.Spread.Sheets.GanttSheet.GanttSheet` | `gantt-sheet.test.ts`, `task102-gantt-view.test.ts` (binding, griglia, modifiche, repaint e JSON) |
| `GC.Spread.Sheets.GanttSheet.NonWorkingTimeStyle` | `gantt-calendar.test.ts`, `task102-gantt-model.test.ts` (default e mutazione dei metadati) |
| `GC.Spread.Sheets.GanttSheet.Project` | `gantt-project.test.ts`, `gantt-anchor.test.ts`, `gantt-scheduling.test.ts`, `task102-gantt-model.test.ts` (gerarchia, sort e dipendenze) |
| `GC.Spread.Sheets.GanttSheet.Task` | `gantt-project.test.ts`, `gantt-scheduling.test.ts`, `task102-gantt-model.test.ts` (date, durate, modalità, progresso e link) |
| `GC.Spread.Sheets.GanttSheet.TaskbarLayout` | `gantt-calendar.test.ts`, `task102-gantt-model.test.ts` (default e mutazione dei metadati) |
| `GC.Spread.Sheets.GanttSheet.TaskbarStyleRule` | `gantt-style-rule.test.ts`, `gantt-scheduling.test.ts`, `task102-gantt-model.test.ts` (match, date e JSON) |
| `GC.Spread.Sheets.GanttSheet.TaskDependency` | `gantt-scheduling.test.ts`, `task102-gantt-model.test.ts` (tipi di link, lag memorizzato e scheduling) |
| `GC.Spread.Sheets.GanttSheet.Timescale` | `gantt-tiers.test.ts`, `task102-gantt-view.test.ts` (zoom, warning dei metodi non implementati) |
| `GC.Spread.Sheets.GanttSheet.TimescaleTier` | `gantt-tiers.test.ts`, `task102-gantt-view.test.ts` (formati, callback, unità e conteggio) |
| `GC.Spread.Sheets.GanttSheet.TimescaleTierMode` | `gantt-public-options.test.ts` (selezione delle bande dipinte) |
| `GC.Spread.Sheets.GanttSheet.TimescaleUnit` | `gantt-public-options.test.ts`, `gantt-tiers.test.ts` (unità calendario e tick) |
| `GC.Spread.Sheets.GanttSheet.WorkWeek` | `gantt-calendar.test.ts`, `gantt-work-time.test.ts`, `task102-gantt-model.test.ts` (sette giorni, intervalli e validazione) |

| `GC.Spread.Sheets.CustomDocPropsManager` | task105-workbook.test.ts, workbook-metadata-options.test.ts (inserimento, link ignorati, round-trip, rimozione) |
| `GC.Spread.Sheets.SheetTabStyleManager` | task105-workbook.test.ts, workbook-metadata-options.test.ts (stili clonati, round-trip, rimozione) |
| `GC.Spread.Sheets.AllowDragHeaderToMove` | workbook-metadata-options.test.ts (persistenza opzione non applicata) |
| `GC.Spread.Sheets.AllSheetsListVisibility` | workbook-metadata-options.test.ts (persistenza opzione) |
| `GC.Spread.Sheets.AutoFitType` | workbook-metadata-options.test.ts (persistenza opzione non applicata) |
| `GC.Spread.Sheets.HeaderAutoText` | workbook-metadata-options.test.ts (persistenza opzione non applicata) |
| `GC.Spread.Sheets.HeaderOptions` | range.test.ts, workbook-metadata-options.test.ts (inclusione/esclusione intestazioni HTML) |
| `GC.Spread.Sheets.ResizeMode` | workbook-metadata-options.test.ts (persistenza opzione non applicata) |
| `GC.Spread.Sheets.ResizeZeroIndicator` | workbook-metadata-options.test.ts (persistenza opzione non applicata) |
| `GC.Spread.Sheets.ScrollbarAppearance` | workbook-metadata-options.test.ts (persistenza opzione non applicata) |
| `GC.Spread.Sheets.SelectionPolicy` | task105-worksheet.test.ts, workbook-metadata-options.test.ts (setter/getter e selezione programmatica) |
| `GC.Spread.Sheets.SelectionUnit` | task105-worksheet.test.ts, workbook-metadata-options.test.ts (setter/getter e selezione programmatica) |
| `GC.Spread.Sheets.SheetArea` | range.test.ts, workbook-metadata-options.test.ts (aree indipendenti e HTML) |
| `GC.Spread.Sheets.SheetTabState` | workbook-metadata-options.test.ts (chiave dello stile nel manager e nel JSON) |
| `GC.Spread.Sheets.SheetTabVisible` | workbook-metadata-options.test.ts (visible/hidden/veryHidden e attivazione) |
| `GC.Spread.Sheets.SheetType` | workbook-sheet-tabs.test.ts, gantt-sheet.test.ts, task99-stubs.test.ts (creazione di TableSheet, GanttSheet e ReportSheet) |
| `GC.Spread.Sheets.ShowResizeTip` | workbook-metadata-options.test.ts (persistenza opzione) |
| `GC.Spread.Sheets.ShowScrollTip` | workbook-metadata-options.test.ts (persistenza opzione) |
| `GC.Spread.Sheets.TabStripPosition` | rendering.test.ts, workbook-metadata-options.test.ts (geometria della banda e round-trip) |

| `GC.Spread.Sheets.HorizontalAlign` | style46.test.ts, style-enum-options.test.ts (serializzazione e ripristino) |
| `GC.Spread.Sheets.HorizontalPosition` | task158-geometry.test.ts (posizionamento orizzontale dopo scorrimento e zoom) |
| `GC.Spread.Sheets.Hyperlink.HyperlinkTargetType` | style-enum-options.test.ts (record hyperlink e mapping contesto browser) |
| `GC.Spread.Sheets.HyperlinkTargetType` | style-enum-options.test.ts, task136-clipboard.test.ts (target espliciti e default nuova finestra) |
| `GC.Spread.Sheets.LineStyle` | task134-shifts.test.ts, t80-rendering-draw.test.ts, task112-gridline-device.test.ts (bordi, rendering e pixel device) |
| `GC.Spread.Sheets.ListType` | style-enum-options.test.ts (codici pubblici, renderer non implementato) |
| `GC.Spread.Sheets.NumbersFitMode` | style-enum-options.test.ts (codici pubblici, non interpretati dal painter) |
| `GC.Spread.Sheets.PatternType` | style-enum-options.test.ts, task111-fill-objects.test.ts (pittura pattern solido e ripetuto) |
| `GC.Spread.Sheets.TextDecorationType` | task105-cellrange-style.test.ts, style-enum-options.test.ts (flag e combinazione bitwise round-trip) |
| `GC.Spread.Sheets.TextDirectionType` | style-enum-options.test.ts (direzione memorizzata nel JSON, non resa) |
| `GC.Spread.Sheets.VertAlign` | style-enum-options.test.ts (codici pubblici, baseline non applicata) |
| `GC.Spread.Sheets.VerticalAlign` | style46.test.ts, style-enum-options.test.ts (serializzazione e ripristino) |
| `GC.Spread.Sheets.VerticalPosition` | task158-geometry.test.ts (posizionamento verticale e geometria viewport) |
| `GC.Spread.Sheets.VisualState` | style-enum-options.test.ts (codici pubblici, selezione visual style non implementata) |

| `GC.Spread.Sheets.ClearPendingChangeType` | cell-mutation-options.test.ts (acknowledge selettivo e combinazione OR, valore invariato) |
| `GC.Spread.Sheets.ClipboardActionType` | clipboard-public-options.test.ts (copy, cut e reset negli eventi) |
| `GC.Spread.Sheets.ClipboardPasteOptions` | clipboard-public-options.test.ts (paste all e spostamento dei valori) |
| `GC.Spread.Sheets.CopyPasteHeaderOptions` | cell-mutation-options.test.ts (intestazioni whole-axis HTML), task136-clipboard.test.ts (clipboard interattiva) |
| `GC.Spread.Sheets.CopyToOptions` | task136-clipboard.test.ts, task134-ranges.test.ts (maschere, riferimenti e trasferimento stili) |
| `GC.Spread.Sheets.InsertShiftCell` | cell-mutation-options.test.ts (codici pubblici, inserimento clipboard non implementato) |
| `GC.Spread.Sheets.InvalidOperationType` | cell-mutation-options.test.ts (codici pubblici; dispatch completo non implementato) |
| `GC.Spread.Sheets.PasteOperationOptions` | cell-mutation-options.test.ts (codici pubblici, operazioni non implementate) |
| `GC.Spread.Sheets.RangeChangedAction` | sort-search-perf-contract.test.ts (azione sort) |
| `GC.Spread.Sheets.ReferenceStyle` | calc/engine.test.ts, task140-sweep-repro.test.ts (riferimenti R1C1 e ricalcolo) |
| `GC.Spread.Sheets.StorageType` | worksheet-data-state.test.ts, task134-ranges.test.ts, threaded-comments.test.ts (clear selettivo) |
| `GC.Spread.Sheets.TransformScope` | cell-mutation-options.test.ts (codici pubblici, transform non implementato) |
| `GC.Spread.Sheets.UsedRangeType` | worksheet-data-state.test.ts, task79-style-store.test.ts (bounding box per tipo, whole-axis e combinazioni) |
| `GC.Spread.Sheets.ValueType` | model.test.ts (richText restituisce null) |

| `GC.Spread.Sheets.Collaboration.Collaboration` | collaboration.test.ts, integration-public-options.test.ts (batch, snapshot, replay, permessi non applicati) |
| `GC.Spread.Sheets.Collaboration.BrowsingMode` | collaboration.test.ts, integration-public-options.test.ts (modo view senza blocco scritture) |
| `GC.Spread.Sheets.Collaboration.OpType` | collaboration.test.ts, integration-public-options.test.ts (replay valori, operazioni strutturali ignorate) |
| `GC.Spread.Sheets.Collaboration.PermissionTypes` | collaboration.test.ts, integration-public-options.test.ts (maschera memorizzata) |
| `GC.Spread.Sheets.FileType` | integration-public-options.test.ts (codici pubblici, import non disponibile nel core) |
| `GC.Spread.Sheets.OpenMode` | integration-public-options.test.ts (codici pubblici, open non disponibile nel core) |
| `GC.Spread.Sheets.IO.ErrorCode` | integration-public-options.test.ts, formula-panel-io.test.ts (codice errore formato per parser assente o fallito) |
| `GC.Spread.Sheets.IO.getPartialValues` | formula-panel-io.test.ts, integration-public-options.test.ts (callback, range, parser opzionale) |
| `GC.Spread.Sheets.IO.registerMaxDigitWidth` | formula-panel-io.test.ts (cache senza effetti su auto-fit) |
| `GC.Spread.Sheets.getTypeFromString` | core46.test.ts (lookup globale limitato e case-sensitive) |

| `GC.Spread.Sheets.Barcode.Codabar` | barcode46.test.ts (costruttore, descrittore, record, alfabeto e rapporto) |
| `GC.Spread.Sheets.Barcode.Code128` | barcode46.test.ts (costruttore, descrittore, record e codeSet) |
| `GC.Spread.Sheets.Barcode.Code39` | barcode46.test.ts (costruttore, descrittore, alfabeto e fullASCII) |
| `GC.Spread.Sheets.Barcode.Code49` | barcode46.test.ts (costruttore, descrittore, record e validazione; non prova scansione) |
| `GC.Spread.Sheets.Barcode.Code93` | barcode46.test.ts (costruttore, descrittore, alfabeto e fullASCII) |
| `GC.Spread.Sheets.Barcode.DataMatrix` | barcode46.test.ts (costruttore, descrittore, record e limiti ECC) |
| `GC.Spread.Sheets.Barcode.EAN13` | barcode46.test.ts (costruttore, descrittore, valutazione diretta, cifra di controllo e addOn) |
| `GC.Spread.Sheets.Barcode.EAN8` | barcode46.test.ts (costruttore, descrittore, record e cifra di controllo) |
| `GC.Spread.Sheets.Barcode.GS1_128` | barcode46.test.ts (costruttore, descrittore, record e validazione) |
| `GC.Spread.Sheets.Barcode.PDF417` | barcode46.test.ts (costruttore, descrittore, record, dimensioni e capacità) |
| `GC.Spread.Sheets.Barcode.QRCode` | barcode46.test.ts (costruttore, descrittore, record, versioni e mask) |
| `GC.Spread.Sheets.Barcode.BarcodeBase` | barcode46.test.ts (base runtime, funzioni e descrittore nulli) |

| `GC.Spread.Sheets.Charts.Chart` | charts.test.ts, chart-accessors.test.ts, chart-frame.test.ts, chart-selection.test.ts (dati, formati, geometria, lifecycle) |
| `GC.Spread.Sheets.Charts.ChartCollection` | charts.test.ts, task116-delete-chart.test.ts (add, get, remove, clear, ordine) |
| `GC.Spread.Sheets.Charts.SeriesCollection` | chart-series.test.ts (get, add, set, remove e gruppi) |
| `GC.Spread.Sheets.Charts.ColorSchemes` | task102-charts.test.ts (tuple delle palette) |
| `GC.Spread.Sheets.Charts.getColor` | task102-charts.test.ts, chart-public-options.test.ts (ciclo e tinta) |
| `GC.Spread.Sheets.Charts.AxisCrossPoint` | chart-public-options.test.ts (crossPoint persistito) |
| `GC.Spread.Sheets.Charts.AxisGroup` | chart-series.test.ts, charts-family-stock.test.ts (scale secondarie) |
| `GC.Spread.Sheets.Charts.AxisOrientation` | chart-public-options.test.ts (orientamento configurato) |
| `GC.Spread.Sheets.Charts.ChartType` | charts.test.ts, charts-family-stacked.test.ts, charts-family-scatter.test.ts, charts-family-stock.test.ts, charts-family-data.test.ts (famiglie e costruzione) |
| `GC.Spread.Sheets.Charts.ColorRule` | chart-public-options.test.ts (ciclo e rampe) |
| `GC.Spread.Sheets.Charts.DataLabelPosition` | chart-public-options.test.ts (normalizzazione per famiglia) |
| `GC.Spread.Sheets.Charts.DisplayBlanksAs` | chart-public-options.test.ts (celle mancanti, valori null e zero) |
| `GC.Spread.Sheets.Charts.DisplayUnit` | chart-public-options.test.ts (codice pubblico; non implementato) |
| `GC.Spread.Sheets.Charts.ErrorBarType` | chart-trend-api.test.ts (direzioni delle barre) |
| `GC.Spread.Sheets.Charts.ErrorBarValueType` | chart-trend-api.test.ts, chart-trendlines.test.ts (tipi e quantità) |
| `GC.Spread.Sheets.Charts.LegendPosition` | charts-family-scatter.test.ts (posizione legenda) |
| `GC.Spread.Sheets.Charts.LineType` | chart-public-options.test.ts (tratteggio memorizzato e mappatura canvas) |
| `GC.Spread.Sheets.Charts.PatternType` | chart-public-options.test.ts (codice pubblico; non implementato) |
| `GC.Spread.Sheets.Charts.RowCol` | chart-public-options.test.ts (orientamento serie e switch) |
| `GC.Spread.Sheets.Charts.SymbolShape` | chart-public-options.test.ts (forma marker) |
| `GC.Spread.Sheets.Charts.TextDirection` | chart-public-options.test.ts (codice pubblico; non implementato) |
| `GC.Spread.Sheets.Charts.TextUnderlineType` | chart-public-options.test.ts (codice pubblico; non implementato) |
| `GC.Spread.Sheets.Charts.TickLabelPosition` | chart-public-options.test.ts (posizione configurata) |
| `GC.Spread.Sheets.Charts.TickMark` | chart-public-options.test.ts (tacche configurate, non rese) |
| `GC.Spread.Sheets.Charts.TimeUnit` | chart-public-options.test.ts (codice pubblico; non implementato) |
| `GC.Spread.Sheets.Charts.TrendlineType` | chart-trend-api.test.ts, chart-trendlines.test.ts (tipi e calcolo regressioni) |

Per le dichiarazioni pubblicate: `scripts/contract-docs.ts` estrae solo i JSDoc scritti sulle classi della nostra implementazione, con una mappa classe → sorgente, e li inserisce nel contratto già privato dei commenti in `scripts/finalize.ts`. Applicato a nove classi del modello in ESM e CJS. Il test `contract-docs.test.ts` controlla la selezione per namespace e l'identità della sintassi priva di commenti. Verifica sul prodotto di build: 9 JSDoc di classe per ciascuno di `.d.ts` e `.d.cts`; confronto AST con il contratto generato senza commenti identico. Per le prossime tranche aggiungere mappe per le aree residue e combinarle con quella del modello, senza attingere a commenti esterni.

Tranche 2: `scripts/formatting-contract-docs.ts` aggiunge 11 nomi qualificati alla mappa del modello; l'estrazione usa esclusivamente i JSDoc della nostra dichiarazione (classe o statement di variabile per i valori costruttori). I commenti dei membri restano in sorgente. Confermato dal prodotto di build: 20 JSDoc di classe in ciascuna delle dichiarazioni pubblicate, AST del contratto senza commenti identico; 11 file di libreria identici al commit precedente al netto dei commenti. Il test `formatting-contract-docs.test.ts` copre il nuovo innesto.

Tranche 3: `scripts/command-contract-docs.ts` estende la mappa con 9 nomi qualificati, distinti anche per le due classi Events. L'estrattore accetta dichiarazioni enum annidate e funzioni; l'innesto consulta solo i nomi qualificati. Il prodotto di build contiene 29 JSDoc in ciascuna delle dichiarazioni ESM/CJS; il confronto AST senza commenti conferma identità del contratto, e i 7 moduli di libreria sono identici al commit precedente al netto dei commenti.

Tranche 4: `scripts/validation-contract-docs.ts` aggiunge 23 nomi qualificati. Il prodotto di build contiene 52 JSDoc nelle dichiarazioni ESM e CJS; il confronto AST senza commenti conferma identità del contratto e dei 6 file di libreria.

Tranche 5: `scripts/conditional-formatting-contract-docs.ts` aggiunge 20 nomi qualificati, completando le 11 classi e i 19 enum di ConditionalFormatting dell’inventario B11. Il prodotto di build contiene 72 JSDoc in ciascuna dichiarazione ESM/CJS; sintassi priva di commenti invariata, come quella dei 12 moduli di libreria. Gli otto helper aggiuntivi esposti solo a runtime sono documentati nel sorgente: nessun nuovo simbolo dichiarato.

Tranche 6: `scripts/filter-outline-contract-docs.ts` aggiunge 9 nomi qualificati. I tipi pubblicati ESM/CJS contengono 81 JSDoc ciascuno: confronto AST al netto dei commenti identico al contratto generato; anche i 5 moduli di libreria sono identici al commit precedente al netto dei commenti.

Tranche 7: `scripts/table-binding-contract-docs.ts` aggiunge 11 nomi qualificati; i tipi pubblicati ESM/CJS contengono 92 JSDoc ciascuno, con AST identico al contratto privo di commenti (inclusi extra e named export). Anche gli 11 moduli di libreria hanno AST identico a HEAD precedente.

Tranche 8: `scripts/comment-contract-docs.ts` aggiunge 10 nomi qualificati; i tipi pubblicati ESM/CJS contengono 102 JSDoc ciascuno, con AST identico al contratto privo di commenti (extra e named export inclusi). I 16 moduli di libreria modificati hanno AST identico a HEAD precedente.

Tranche 9: `scripts/cell-type-contract-docs.ts` aggiunge 26 nomi qualificati; l'estrattore accetta il percorso completo della dichiarazione sorgente per gli enum omonimi. I tipi pubblicati ESM/CJS contengono 128 JSDoc ciascuno: AST identico al contratto privo di commenti, extras ed export inclusi; i 17 moduli di libreria modificati hanno AST identico a HEAD precedente. Picture rimane un'estensione runtime senza nuovo tipo pubblicato.

Tranche 10: `scripts/cell-extras-contract-docs.ts` aggiunge 19 nomi qualificati; 147 JSDoc nelle due dichiarazioni pubblicate ESM/CJS, AST identico al contratto privo di commenti inclusi extras e named export. I quattro moduli di libreria modificati hanno AST identico a HEAD precedente. I membri CellRange restano documentati nel sorgente. Le configurazioni dropdown non hanno un editor implementato nel core: i test verificano il round-trip, non ne implicano il supporto UI.

Tranche 11: `scripts/drawing-contract-docs.ts` aggiunge 12 classi qualificate, distinguendo FloatingObjects.Picture da CellTypes.Picture runtime. I tipi pubblicati ESM/CJS contengono 159 JSDoc ciascuno, AST identico al contratto senza commenti inclusi extras e named export. Anche i 12 moduli di libreria sono identici al commit precedente al netto dei commenti. Gli enum Shapes e ImageLayout restano da documentare in una tranche successiva.

Tranche 12: `scripts/shape-enum-contract-docs.ts` aggiunge 26 nomi qualificati. I tipi pubblicati ESM/CJS contengono 185 JSDoc ciascuno; confronto AST identico al contratto privo di commenti, inclusi extras e named export. Anche il catalogo enum ha AST identico a HEAD precedente. Completata l’area Shapes e immagini; restano da trattare le altre aree del namespace.

Tranche 13: `scripts/range-operations-contract-docs.ts` aggiunge 13 nomi qualificati. Le dichiarazioni ESM/CJS contengono 198 JSDoc ciascuna; confronto AST identico al contratto privo di commenti, incluse le aggiunte e i named export. Anche i 4 moduli di libreria modificati hanno AST identico a HEAD precedente.

Tranche 14: `scripts/dom-controls-contract-docs.ts` aggiunge 15 nomi qualificati (cinque lookup distinti per namespace); le dichiarazioni ESM/CJS contengono 213 JSDoc ciascuna, AST identico al contratto privo di commenti inclusi extras e named export. I 10 moduli di libreria modificati hanno AST identico a HEAD precedente.

Tranche 15: `scripts/slicer-contract-docs.ts` aggiunge 18 nomi qualificati, coprendo integralmente GC.Spread.Sheets.Slicers e GC.Spread.Slicers (le classi Pivot restano per altra tranche). Le dichiarazioni ESM/CJS contengono 231 JSDoc ciascuna, AST identico al contratto privo di commenti inclusi extras e named export. I 13 moduli di libreria modificati hanno AST identico a HEAD precedente.

Tranche 16: `scripts/data-contract-docs.ts` aggiunge 6 nomi qualificati, coprendo le tre classi e i tre enum di GC.Data e distinguendo RowColumnStates da quello di Sheets. Entrambe le dichiarazioni ESM/CJS contengono 237 JSDoc ciascuna, AST identico al contratto privo di commenti inclusi extras e named export. Anche i 5 moduli di libreria hanno AST identico a HEAD precedente.

Tranche 17: `scripts/tablesheet-contract-docs.ts` aggiunge 9 nomi qualificati, completando il namespace TableSheet e distinguendo RowColumnStates da GC.Data. Le dichiarazioni ESM/CJS contengono 246 JSDoc ciascuna: confronto AST identico al contratto privo di commenti inclusi extras e named export. I 4 moduli di libreria hanno AST identico a HEAD precedente.

Tranche 18: `scripts/pivot-class-contract-docs.ts` aggiunge 10 nomi qualificati, incluso il namespace unito PivotTable.PivotTableViewManager. Le dichiarazioni ESM/CJS contengono 256 JSDoc ciascuna; confronto AST identico al contratto privo di commenti inclusi extras e named export. I 26 moduli di libreria hanno AST identico a HEAD precedente. I 26 enum GC.Pivot e GC.Spread.Pivot restano da documentare.

Tranche 19: `scripts/pivot-enum-contract-docs.ts` aggiunge 26 nomi qualificati (15 GC.Pivot, 11 GC.Spread.Pivot). Le dichiarazioni ESM/CJS contengono 282 JSDoc ciascuna; confronto AST identico al contratto privo di commenti, inclusi extras e named export. Il catalogo enum ha AST identico a HEAD precedente. Completati gli enum e le classi del namespace Pivot.

Tranche 20: `scripts/calc-contract-docs.ts` aggiunge 23 nomi qualificati. Le dichiarazioni ESM/CJS contengono 305 JSDoc ciascuna, con confronto AST identico al contratto privo di commenti, incluse le aggiunte e i named export. I 14 moduli di libreria hanno AST identico a HEAD precedente. Completate le aree CalcEngine e le modalità di ricalcolo.

Tranche 21: `scripts/report-scenario-contract-docs.ts` aggiunge 5 nomi qualificati; 310 JSDoc in ciascuna dichiarazione ESM/CJS, confronto AST identico al contratto privo di commenti inclusi extras e named export. Anche i cinque moduli di libreria hanno AST identico a HEAD precedente.

Tranche 22: `scripts/print-contract-docs.ts` aggiunge 8 nomi qualificati. Le dichiarazioni ESM/CJS contengono 318 JSDoc ciascuna; confronto AST identico al contratto privo di commenti inclusi extras e named export; anche gli otto moduli di libreria hanno AST identico a HEAD precedente. Le tre classi runtime di paginazione non introducono nuovi tipi nel contratto.

Tranche 23: `scripts/sparkline-contract-docs.ts` aggiunge 31 nomi qualificati; 349 JSDoc in ciascuna dichiarazione ESM/CJS, confronto AST identico al contratto privo di commenti inclusi extras e named export. I sette moduli di libreria hanno AST identico a HEAD precedente.

Tranche 24: `scripts/datachart-contract-docs.ts` aggiunge 30 nomi qualificati, completando il namespace DataCharts. Le dichiarazioni ESM/CJS contengono 379 JSDoc ciascuna; confronto AST identico al contratto privo di commenti inclusi extras e named export. Anche i quattro moduli di libreria hanno AST identico a HEAD precedente.

Tranche 25: `scripts/gantt-contract-docs.ts` aggiunge 20 nomi qualificati; 399 JSDoc in ciascuna dichiarazione ESM/CJS, confronto AST identico al contratto privo di commenti inclusi extras e named export. Anche gli 11 moduli di libreria modificati hanno AST identico a HEAD precedente. Completato il namespace GanttSheet.

Tranche 26: `scripts/workbook-metadata-contract-docs.ts` aggiunge 19 nomi qualificati, distinguendo Sheets.ResizeMode dall’omonimo Shapes.ResizeMode. Entrambe le dichiarazioni pubblicate ESM/CJS contengono 418 JSDoc; AST identico al contratto privo di commenti, extras e named export inclusi. I tre moduli di libreria modificati hanno AST identico a HEAD precedente.

Tranche 27: `scripts/style-enum-contract-docs.ts` aggiunge 14 nomi qualificati, distinguendo i due HyperlinkTargetType e gli enum di stile omonimi di altri namespace. Le dichiarazioni ESM/CJS contengono 432 JSDoc ciascuna; confronto AST identico al contratto senza commenti, inclusi extras e named export. Il catalogo enum ha AST identico a HEAD precedente.

Tranche 28: `scripts/cell-mutation-contract-docs.ts` aggiunge 14 nomi qualificati. Le dichiarazioni ESM/CJS contengono 446 JSDoc ciascuna; confronto AST identico al contratto privo di commenti, inclusi extras e named export. Il catalogo enum ha AST identico a HEAD precedente.

Tranche 29: `scripts/integration-contract-docs.ts` aggiunge 10 nomi qualificati; l’estrattore accetta anche proprietà con arrow function documentata. Le dichiarazioni pubblicate ESM/CJS contengono 456 JSDoc ciascuna; confronto AST identico al contratto privo di commenti, inclusi extras e named export. I sei moduli di libreria hanno AST identico a HEAD precedente.

Tranche 30: `scripts/barcode-contract-docs.ts` aggiunge 11 nomi qualificati; l’estrattore riconosce anche le proprietà inizializzate da una factory. Le dichiarazioni pubblicate ESM/CJS contengono 467 JSDoc ciascuna; confronto AST identico al contratto privo di commenti, inclusi extras e named export. Anche i due moduli di libreria hanno AST identico a HEAD precedente.

Tranche 31: `scripts/chart-contract-docs.ts` aggiunge i 26 nomi qualificati Charts, completando l'inventario B11. Verifica incrociata con `packages/compat/api-inventory.json`: 493 dichiarazioni class/enum/function, 493 voci nelle mappe, nessun residuo o duplicato. Le dichiarazioni ESM/CJS contengono 493 JSDoc ciascuna; confronto AST identico al contratto privo di commenti, extras e named export inclusi. I sei moduli di libreria hanno AST identico a HEAD precedente.

## AGT-02

- [x] Tranche unica — skill consumer del core e pack: setup senza peer, lifecycle canvas, uso delle API reali, formati/indici/batch, serializzazione e integrazione con wrapper/add-on/I/O; Failure Modes con esempi verificati. Solo documentazione e campo `files` del manifest, nessuna modifica a runtime, tipi o export. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Confronto del pack prima/dopo.
  - Esito: aggiunta `packages/spread-sheets/skills/spread-sheets/SKILL.md` con frontmatter, setup/lifecycle, API principali, tre Failure Modes, batch, JSON, I/O, barcode, peer e provider React; terminologia neutra secondo la risposta del supervisore. Inclusa `skills` nel solo campo `files`; nessun cambio di tipi, comportamento, export, dipendenze o versione.
  - Verifiche sequenziali:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente immutato (performance incluse).
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test prima e dopo.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - Compilazione dei 7 esempi TS/TSX estratti dalla skill, con TypeScript 6.0.3 strict, `skipLibCheck: false`, risoluzione Bundler, JSX React e tipi `vite/client`: exit 0, fixture temporanee rimosse. Al primo tentativo senza tipi Vite il solo import CSS segnalava TS2882; esplicitato il requisito Vite nella guida, nessuna modifica a configurazioni o gate.
    - `npm pack --dry-run --json -w @sheetsmith/spread-sheets`: exit 0 prima/dopo; 23 → 24 file, 12.153.165 → 12.160.380 byte unpacked. Unica aggiunta: `skills/spread-sheets/SKILL.md` (7.201 byte); manifest +14 byte per `files`. Tutti gli altri path, dimensioni e mode identici; manifest confrontato strutturalmente, unico campo cambiato `files`.
    - `git diff --check`: exit 0. Nessun retry delle suite, nessun server avviato, nessun test modificato.
  - File maggiori di codice rimasti, invariati (eccezioni STD-07): worksheet.ts 1.471, workbook.ts 884, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Cataloghi di dati esclusi; nessuna nuova eccezione dimensionale.
- [x] AGT-02 concluso per il core: skill presente nell'artefatto npm, esempi compilati e gate verdi.

## Ripasso italiano — decisione 2026-12-05 00:00

- [x] Ripasso 1 — ingresso nel core (tranche STD-11 n. 1): README, sette export del barrel, primitive e JSDoc dei membri Workbook/Worksheet/CellRange. Solo documentazione, nessuna modifica a firme o comportamento. Baseline sul ramo integrato: core 315 file/6.877 test passati + 1 skip preesistente, Designer 202/1.451 (piano, STD-05), compat 4/255. I due JSDoc di classe Workbook/Worksheet sono vincolati a frasi inglesi letterali in `contract-docs.test.ts`: restano temporaneamente invariati in attesa della decisione richiesta sotto; non si aggira il gate. Skill e aree successive da ripassare nelle prossime tranche.
  - Esito: README italiano secondo i riferimenti tofu/bento/guacamole, con titolo `spread-sheets`, quick start con percorso CSS reale, catalogo, contratti e migrazione. Tradotti i JSDoc dei sette export del barrel, delle primitive e dei membri introdotti nella tranche 1 (12 sorgenti, 3.175 righe); tag tipizzati ed esempi per le funzioni del barrel. Nessuna firma o comportamento modificati: confronto AST senza commenti identico per tutti i 12 file; nessuna nuova eccezione dimensionale. I due commenti di classe Workbook/Worksheet restano da tradurre per il vincolo documentale descritto sotto.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test, invariati rispetto al ramo integrato.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - Compilazione strict degli esempi README e JSDoc del barrel con tipi pubblicati per GC/Spread/Data/Pivot, e in sorgente per i tre helper solo runtime: exit 0. Al primo tentativo questi ultimi non risultavano dichiarati nel pacchetto, come già registrato in docs-exceptions.md; la fixture in sorgente richiede inoltre i tipi ambientali Node (esplicitati nella verifica). Fixture temporanee rimosse, configurazioni e tipi invariati.
    - `git diff --check`: exit 0. Nessun test modificato, nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Residuo ripasso 1 — JSDoc di classe Workbook e Worksheet (vincolo asserzioni documentali risolto nella tranche residui 1–3).
- [x] Ripasso 2 — formattazione, culture e temi (tranche STD-11 n. 2): 11 sorgenti (718 righe), JSDoc di classi, gallerie e membri non ovvi secondo lo stile aziendale. Solo commenti, firme e comportamento invariati. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255. Le descrizioni di dichiarazione di FormatterBase e ThemeColors sono vincolate a stringhe inglesi in `formatting-contract-docs.test.ts`: restano invariate in attesa del supervisore, come il residuo del ripasso 1.
  - Esito: tradotti i JSDoc di 9 dichiarazioni pubbliche su 11, dei membri di formattazione, culture, temi e manager introdotti nella tranche 2, nonché della mappa documentale. Conservati contenuto, esempi e limitazioni; aggiunti tipi nei tag `@param`/`@returns` e `@throws` per gli errori effettivi. Confronto AST senza commenti identico per tutti i 12 file TypeScript (11 sorgenti e 1 mappa), nessuna firma o comportamento modificati. Nessuna nuova eccezione dimensionale (formatter-base.ts già esentato, 104 righe).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun test modificato, nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Residuo ripasso 2 — JSDoc di dichiarazione FormatterBase e ThemeColors (vincolo asserzioni documentali risolto nella tranche residui 1–3).
- [x] Ripasso 3 — comandi, storico undo/redo, transazioni, eventi e identità utente (tranche STD-11 n. 3). Traduzione dei JSDoc originali e delle mappe documentali; solo commenti, firme e comportamento invariati. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255. I quattro commenti di dichiarazione vincolati alle stringhe inglesi di `command-contract-docs.test.ts` restano temporaneamente invariati in attesa della decisione del supervisore.
  - Esito: tradotti i JSDoc di 5 dichiarazioni pubbliche su 9, dei membri del dispatch, dello storico, della selezione interattiva e dell'identità utente, nonché dei due helper documentali. Conservati esempi, contenuto e limiti; tipi aggiunti nei tag `@param` e `@returns`. Confronto AST senza commenti identico per tutti i 7 file TypeScript (5 sorgenti, 2 script); nessuna firma o comportamento modificati. Eccezione esclusivamente documentale per command-manager.ts (100 → 101 righe), user-manager.ts già esentato (117 → 118).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun test modificato, nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Residuo ripasso 3 — JSDoc di dichiarazione Key, startTransaction, CommonEvents ed Events (vincolo asserzioni documentali risolto nella tranche residui 1–3).
- [x] Ripasso residui 1–3 — completare gli otto JSDoc di dichiarazione rimasti in inglese (Workbook, Worksheet, FormatterBase, ThemeColors, Key, startTransaction, CommonEvents ed Events) e tradurre le sole otto stringhe attese nei tre test documentali, come autorizzato dal supervisore il 2026-12-05 alle 00:50. Tranche coerente dedicata alla chiusura del vincolo comune; nessun cambio di firma, comportamento, selettore o struttura dei test. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255.
  - Esito: tutti gli otto JSDoc residui tradotti, mantenendo esempi, limiti e tag di contratto (parametri tipizzati per startTransaction). Confronto AST senza commenti identico per gli 8 sorgenti; righe invariate, nessuna nuova eccezione dimensionale. Aggiornate esclusivamente le stringhe letterali attese autorizzate: `contract-docs.test.ts` (2), `formatting-contract-docs.test.ts` (2), `command-contract-docs.test.ts` (4). Verificato che le altre righe dei tre file siano identiche; numero di test, selettori, verifiche di presenza/contenuto e AST invariati. Dettagli nel test ledger.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Ripasso 4 — validazione dati e condizioni condivise (tranche STD-11 n. 4): traduzione dei JSDoc dei 23 simboli, dei membri non ovvi e della mappa documentale; adeguamento delle tre sole stringhe attese in `validation-contract-docs.test.ts` secondo la decisione delle 00:50. Solo documentazione, nessuna modifica di firma o comportamento. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255.
  - Esito: tradotti i JSDoc dei 23 simboli pubblici (2 classi, 7 factory e 14 enum), dei membri non ovvi e della mappa documentale, conservando esempi, limiti e significato (relazioni OR, notBetween, uniqueCondition e codici di esito non gestiti). Tag `@param` e `@returns` tipizzati per le sette factory. Confronto AST senza commenti identico per tutti i 7 file TypeScript (6 sorgenti e 1 mappa); nessuna modifica a firme o comportamento. Tradotte le sole 3 attese letterali di `validation-contract-docs.test.ts`, tutte le altre righe identiche; dettagli nel test ledger. Nessuna nuova eccezione dimensionale: conditions.ts 216 righe e default-data-validator.ts 202 già esentati; il catalogo enum resta invariato nelle dimensioni (3.979 righe).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Ripasso 5 — formattazione condizionale, regole e visualizzazioni (tranche STD-11 n. 5): traduzione dei JSDoc dei 20 simboli B11, degli 8 helper runtime, dei membri non ovvi e della mappa documentale; traduzione delle sole tre attese letterali di `conditional-formatting-contract-docs.test.ts` secondo la decisione delle 00:50. Solo documentazione, firme e comportamento invariati. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255.
  - Esito: tradotti i JSDoc dei 20 simboli B11 (10 classi, 10 enum) e degli 8 helper runtime, dei membri delle regole e della mappa documentale, preservando esempi, limiti di valutazione e rendering, priorità e serializzazione. Tag `@param` e `@returns` tipizzati nei quattro helper di normalizzazione e validazione. Confronto AST senza commenti identico per 13 file TypeScript (12 sorgenti e 1 mappa); firme e comportamento invariati. Tradotte le sole 3 attese letterali di `conditional-formatting-contract-docs.test.ts`, tutte le altre righe identiche; dettagli nel test ledger. Eccezione esclusivamente documentale per cf-sparkline-helpers.ts (94 → 113 righe); gli altri file conservano le dimensioni precedenti.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Ripasso 6–8 — filtri, outline, tabelle, binding, note e conversazioni (tranche STD-11 6–8): traduzione dei JSDoc originali e delle mappe documentali, sole attese letterali autorizzate dei test documentali. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255. Nessun cambio di firma o comportamento.
  - Esito: tradotti i JSDoc dei 30 simboli B11 (21 classi e 9 enum), dei membri non ovvi, delle 17 azioni/helper/enum runtime associati e delle tre mappe documentali. Conservati esempi, indici assoluti/relativi, vincoli di binding, visibilità, eventi, serializzazione, undo e limiti parziali/non implementati. Aggiunti tag tipizzati per parametri e ritorni degli helper di conversione e tag di errore per binding e provider. Confronto AST senza commenti identico per 33 file TypeScript (30 sorgenti, 3 mappe; 2.912 righe di sorgente escluse le 3.979 del catalogo enum). Tradotte soltanto 6 attese letterali (2 ciascuna) nei tre test documentali di filtri/outline, tabelle/binding e commenti; tutte le altre righe identiche, dettagli nel test ledger. Nessuna firma o comportamento modificati e nessuna nuova eccezione dimensionale (data-range-manager.ts già esentato, 122 → 126 righe).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Ripasso 9–11 — tipi e stati di cella, accessori e maschere, oggetti flottanti e classi Shapes: traduzione dei JSDoc delle tre aree e delle mappe documentali, sole attese letterali autorizzate dei test documentali. Baseline: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255. Solo documentazione, nessun cambio di firma o comportamento.
  - Esito: tradotti i JSDoc dei 57 simboli B11 (29 classi, 25 enum, 3 funzioni), di Picture runtime, dei membri non ovvi, dei sei accessor CellRange e delle tre mappe documentali. Conservati esempi, unità, indici, limiti di rendering e interazione, serializzazione, ancoraggi, raggruppamenti e formule. Aggiunti i tipi dei parametri e dei ritorni delle funzioni InputMask. Confronto AST senza commenti identico per 35 file TypeScript (32 sorgenti, 3 mappe; 2.966 righe di sorgente escluse le 3.979 del catalogo enum). Tradotte soltanto 8 attese letterali nei tre test documentali (3 tipi di cella, 2 accessori/maschere, 3 oggetti grafici), dettagli nel test ledger; tutte le altre righe identiche. Nessuna nuova eccezione dimensionale.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (ripetuta dopo le ultime precisazioni documentali).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry delle suite, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- Aree STD-11 12–31, skill consumer e README: assegnate a docsB/docsC/docsD (decisione supervisore 2026-12-05 01:55); nessun ulteriore intervento in questa traccia.

## Richieste al supervisore

Risposte 13:00 e 13:20: risolte quanto a criteri B11 e perimetro esclusivo del core; applicate dalla tranche 1. Risposta 22:05: applicata la terminologia neutra nei nuovi JSDoc della tranche 30; revisione dei README già esistenti demandata al supervisore come da risposta, poi recepita nel merge ff18c3dd. Risposte 23:20, 23:40, 23:50 e 00:00: risolte per il perimetro della traccia con il ripasso 1–11; le ulteriori aree, la skill consumer e il README sono assegnati a docsB/docsC/docsD dalla risposta del 2026-12-05 alle 01:55.

- [x] Ripasso italiano — richiesta sulle attese letterali dei test documentali: **risolta** con risposta del supervisore del 2026-12-05 alle 00:50. Applicata nella tranche residui 1–3: due stringhe in `contract-docs.test.ts`, due in `formatting-contract-docs.test.ts` e quattro in `command-contract-docs.test.ts`. I relativi otto JSDoc sono ora in italiano; per le tranche successive resta valida la stessa autorizzazione limitata alle traduzioni delle stringhe attese.

STATO: TRACCIA COMPLETATA
