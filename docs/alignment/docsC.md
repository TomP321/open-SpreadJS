# Traccia docsC — ripasso italiano core (STD-11)

Perimetro vincolante: risposta del supervisore 2026-12-05 01:55, aree 19–25 del registro `docs/alignment/docs.md` (sola lettura).
Branch `align/docsC`, partenza `93bff0d8`, working tree pulito. Stile italiano secondo tofu, bento e guacamole; clean-room, firme e comportamento invariati.
Baseline documentata nel registro docs (ripasso 4): core 315 file/6.877 test passati + 1 file/test skip preesistente; Designer 202 file/1.451 test; compat 4 file/255 test.

- [x] Ripasso aree 19–21 — enum Pivot, API CalcEngine e funzioni personalizzate, report/template/scenari. Traduzione dei soli JSDoc introdotti nelle rispettive tranche (commit c85d87ad, b4900333, 3c40214d), incluse le mappe documentali e le sole attese letterali dei tre test documentali. Nessun cambiamento di codice o API.
  - Esito: 54 simboli pubblici (26 enum Pivot, 23 simboli CalcEngine, 5 classi report/template/scenari), tradotti mantenendo limiti, esempi e contenuto; tag `@param`/`@returns` tipizzati. 19 moduli di libreria e 3 mappe documentali: confronto AST senza commenti identico a HEAD per tutti i 22 file. Verifica delle aggiunte originali dei tre commit: restano identici solo i delimitatori, i tag e il codice degli esempi. Tre test documentali: tradotte esclusivamente 8 stringhe letterali, come da test ledger; conteggi invariati. Nessuna nuova eccezione dimensionale (righe invariate).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Il catalogo generated/enums.ts resta a 3.979 righe.
- [x] Ripasso aree 22–23 — stampa/PDF e sparkline. Tradotti i JSDoc introdotti dai commit 04c706cd e c43ec2c2 (compresi quelli dei tre helper runtime di paginazione), le mappe documentali e le sole attese letterali autorizzate. Nessun cambiamento di codice o API.
  - Esito: 39 simboli B11 (3 classi e 5 enum di stampa/PDF, 27 classi e 4 enum sparkline), 14 moduli di libreria e 2 mappe documentali; confronto AST senza commenti identico a HEAD per tutti i 16 file, diff di sorgente limitato alle righe JSDoc. Conservati esempi, unità, indici, limiti e comportamento parziale. Controllo delle aggiunte originali: nessuna frase JSDoc introdotta dalle due tranche è rimasta in inglese. Due test documentali: tradotte esclusivamente 6 stringhe letterali, come da test ledger; conteggi invariati. Nessuna nuova eccezione dimensionale (righe invariate).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Il catalogo generated/enums.ts resta a 3.979 righe.
- [x] Ripasso aree 24–25 — DataCharts e GanttSheet. Tradotti i JSDoc delle tranche 8bd097d4 e 472ab468, le mappe documentali e le sole attese letterali autorizzate. Nessun cambiamento di codice o API.
  - Esito: 50 simboli B11 (3 classi e 27 enum DataCharts, 16 classi e 4 enum GanttSheet), 14 moduli di libreria e 2 mappe documentali. Tradotto anche il JSDoc di classe TaskDependency, già presente nel sorgente ma pubblicato dalla tranche 25 nella mappa: nessun altro commento preesistente interessato, salvo il blocco di classe GanttSheet che quella tranche aveva esteso. Conservati esempi, vincoli di coordinate, binding, pianificazione e limiti del rendering. Confronto AST senza commenti identico a HEAD per tutti i 16 file; diff limitato ai commenti e controllo delle aggiunte originali senza residui in inglese (a parte il codice degli esempi). Due test documentali: tradotte esclusivamente 6 stringhe letterali, come da test ledger; conteggi invariati. Nessuna nuova eccezione dimensionale (righe invariate).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry dei gate, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi dati): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Il catalogo generated/enums.ts resta a 3.979 righe.

## Richieste al supervisore

Decisioni del 2026-12-04 23:20 e 2026-12-05 01:55: perimetro, forma italiana e autorizzazione delle attese documentali recepiti e applicati, **risolta** l’autorizzazione sulle sole attese letterali documentali; nessun quesito aperto.

STATO: TRACCIA COMPLETATA
