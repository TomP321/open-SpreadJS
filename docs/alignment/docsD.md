# Traccia docsD — ripasso italiano del core

Branch `align/docsD`. Perimetro vincolante (risposta 2026-12-05 01:55): aree STD-11 26–31, README e skill consumer del core. La traccia `docs` resta in sola lettura. Riferimenti di stile consultati: tofu, bento e guacamole.

## STD-11 — ripasso italiano

- [x] Aree 26–28: metadati workbook, enum layout/navigazione, stile, clipboard e mutazioni celle. Traduzione dei JSDoc originali e delle sole attese letterali documentali, secondo la risposta del supervisore. Nessun cambio di API o comportamento. Baseline consolidata: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255.
  - Esito: tradotti i JSDoc di 47 simboli B11 (2 classi, 45 enum), i membri non ovvi dei due manager e i tre helper delle mappe documentali. Conservati esempi, contenuto, limiti e riferimenti alle API. Confronto AST senza commenti identico per tutti i 6 sorgenti/script TypeScript; tradotte le sole 9 attese letterali autorizzate nei 3 test documentali (dettagli in `docsD-test-ledger.md`), resto dei file di test identico. Nessuna nuova eccezione dimensionale; catalogo enum invariato (3.979 righe).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test invariati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test invariati.
    - `npm run lint`: exit 0.
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471 righe, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Aree 29–31: collaborazione/I/O, Barcode, Charts. Traduzione dei JSDoc introdotti nelle tre tranche e delle sole attese letterali dei test documentali autorizzati. Nessuna modifica a firme o comportamento. Baseline consolidata: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255.
  - Esito: tradotti i JSDoc di 47 simboli B11 (16 classi, 27 enum, 4 funzioni), dei membri non ovvi di collaborazione e grafici, della base Barcode e dei tre helper documentali. Conservati esempi, contenuto e limiti; tipizzati i tag di contratto delle funzioni. Confronto AST senza commenti identico per tutti i 16 sorgenti/script TypeScript; il diff senza righe di commento è vuoto. Tradotte esclusivamente le 10 attese letterali autorizzate nei 3 test documentali (dettagli in `docsD-test-ledger.md`), tutte le altre righe dei test identiche. Nessuna nuova eccezione dimensionale; catalogo enum invariato (3.979 righe).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test prima e dopo.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471 righe, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] README del core: rifinitura del README già tradotto nella traccia `docs` (commit `fb8851c1`), confrontato con tofu/bento/guacamole; stile delle caratteristiche, istruzioni per i peer e caricamento dell’add-on I/O, mantenendo struttura, esempio principale e migrazione. Nessuna modifica a codice, tipi o test. Baseline consolidata: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255.

  - Esito: mantenuto il titolo `# spread-sheets`, il testo italiano e la struttura già allineata, senza GIF; uniformate le caratteristiche allo stile bento e chiariti installazione, condivisione del core e import per side effect dell’add-on I/O. Contratto verificato in `lib/namespace.ts` e nel README dell’add-on; quick start e migrazione named import conservati (tradotto il solo messaggio di errore nell’esempio). Nessun sorgente, tipo, test o configurazione toccato; nessuna nuova eccezione.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test prima e dopo.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471 righe, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Catalogo enum invariato (3.979 righe).

## AGT-02 — ripasso italiano

- [x] Skill consumer del core: ripasso in italiano del corpo, frontmatter in inglese, sezioni Failure Mode con Wrong/Correct ed esempi; nessuna modifica a codice, API, test o manifest (campo `files` già conforme). Baseline consolidata: core 315 file/6.877 test passati + 1 skip preesistente; Designer 202/1.451; compat 4/255. Verifica degli esempi TS/TSX e confronto pack prima/dopo.

  - Esito: tradotto integralmente il corpo della skill `skills/spread-sheets/SKILL.md` (frontmatter inglese, descrizione «Use when …»); conservati setup, ciclo di vita, API, batch, persistenza, alias/add-on, I/O, peer e provider React. Tre sezioni Failure Mode in italiano con Wrong/Correct ed esempi TS espliciti. Nessuna modifica a sorgenti, tipi, test, dipendenze o manifest; nessuna nuova eccezione.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato, performance incluse.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test prima e dopo.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - Compilazione dei 10 blocchi TS/TSX (7 esempi corretti e 3 frammenti Wrong con dichiarazioni di contesto) con TypeScript 6.0.3 strict, `skipLibCheck: false`, risoluzione Bundler, JSX React e tipi `vite/client`: exit 0; fixture temporanee rimosse.
    - `npm pack --dry-run --json -w @sheetsmith/spread-sheets`: exit 0 prima/dopo e dopo build; 24 file invariati, 12.176.885 → 12.177.934 byte unpacked. Solo la skill cambia dimensione (7.201 → 8.250 byte); tutti gli altri path, dimensioni e mode identici. Il campo `files` già comprende `skills`.
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, esclusi cataloghi di dati): worksheet.ts 1.471 righe, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Catalogo enum invariato (3.979 righe).

## Richieste al supervisore

Nessuna richiesta aperta. Risposta 01:55 applicata alle aree 26–31 (**risolta** quanto alle attese documentali di tutte e sei le aree); le attese documentali possono essere tradotte senza modificare selettori o verifiche.

STATO: TRACCIA COMPLETATA
