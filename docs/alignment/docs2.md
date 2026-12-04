# Traccia docs2 — STD-11 / AGT-02

Branch `align/docs2`, base 1c4fb04e. Decisioni B11 e risposta del supervisore del 2026-12-04 13:20: solo i 15 workspace della ripartizione docs2; core e compat non si modificano. Una tranche = un pacchetto. Nessuna modifica di comportamento o firma.

## STD-11
- [x] 01 — spread-sheets-react (2026-12-04): JSDoc originale dei componenti, context, provider e hook (già completo); documentazione dei tipi generati sui re-export (eccezione e richiesta sotto), README con peer core via alias, esempio senza prop inesistente `index`, API principali e migrazione classe → FC. Nessun cambio di firma o comportamento.
  - 11/11 export del barrel documentati nel sorgente; 7/11 con JSDoc nelle dichiarazioni pubblicate (verificato `dist/index.d.ts` nostro); per i quattro tipi generati restano i commenti sul barrel, README e richiesta al supervisore. Eccezione in `docs2-exceptions.md` conforme a `wrappers-exceptions.md`.
  - Inventario export → test (percorsi relativi a `packages/spread-sheets-react/test/`, tipi esercitati con dichiarazioni esplicite verificate anche dal typecheck):

    | Export | Test |
    | --- | --- |
    | SpreadSheets | lifecycle.test.tsx, strict-mode.test.tsx, public-exports.test.tsx |
    | Worksheet | lifecycle.test.tsx, strict-mode.test.tsx, public-exports.test.tsx |
    | Column | lifecycle.test.tsx, public-exports.test.tsx |
    | SpreadSheetsProp | public-exports.test.tsx — host, inizializzatore, evento |
    | WorksheetProp | public-exports.test.tsx — nome e conteggio righe |
    | ColumnProp | public-exports.test.tsx — larghezza e intestazione |
    | IEventTypeObj | public-exports.test.tsx — nome evento effettivo dopo editCell |
    | SpreadSheetsContext | public-exports.test.tsx — undefined/null/workbook condiviso |
    | SpreadSheetsProvider | provider.test.tsx, public-exports.test.tsx |
    | SpreadSheetsProviderProps | public-exports.test.tsx — children tipizzati e ciclo di vita |
    | useSpreadSheets | provider.test.tsx, public-exports.test.tsx |

  - Test prima 3 file / 12 test verdi; dopo 4 file / 14 test verdi. Due test aggiunti e nessun test esistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-react`, `npm run typecheck -w @opensheets/spread-sheets-react`, `npm test -w @opensheets/spread-sheets-react -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (`wc -l`, lib/test): `lib/props.ts` 166 (generato), `test/lifecycle.test.tsx` 118 (intatto), `lib/WorkbookController.tsx` 87, `test/public-exports.test.tsx` 82, `test/strict-mode.test.tsx` 74. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 02 — spread-sheets-designer-react.
- [x] 02 — spread-sheets-designer-react (2026-12-04): JSDoc originale dei sei export, con esempi per host, provider e hook e descrizione dei vincoli di lifecycle e aggiornamento delle prop (config aggiornabile, spreadOptions solo al mount). README con installazione tramite alias dei due peer, esempio TSX con altezza definita, tabella API, accesso programmatico e prima/dopo classe → FC. Nessun cambio di firma o comportamento.
  - 6/6 export del barrel documentati nel sorgente e nelle dichiarazioni pubblicate ESM/CJS (verificati i nostri `dist/gc.spread.sheets.designer.react.d.ts` e `.d.cts`). Nessuna eccezione nuova; richiesta relativa ai tipi generati del pacchetto React della tranche 01 ancora in attesa di risposta.
  - Inventario export → test (percorsi relativi a `packages/spread-sheets-designer-react/test/`, tipi espliciti verificati dal typecheck):

    | Export | Test |
    | --- | --- |
    | Designer | lifecycle.test.tsx, provider.test.tsx, public-exports.test.tsx |
    | DesignerProp | public-exports.test.tsx — config, opzioni core, host e callback |
    | DesignerContext | public-exports.test.tsx — undefined/null/istanza condivisa |
    | DesignerProvider | provider.test.tsx, public-exports.test.tsx |
    | DesignerProviderProps | public-exports.test.tsx — children tipizzati e mount/unmount |
    | useDesigner | provider.test.tsx, public-exports.test.tsx |

  - Test prima 2 file / 3 test verdi; dopo 3 file / 4 test verdi. Un test nuovo del contratto React con controllo simulato (come nei test preesistenti); nessun test esistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-designer-react`, `npm run typecheck -w @opensheets/spread-sheets-designer-react`, `npm test -w @opensheets/spread-sheets-designer-react -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (`wc -l`, lib/test): `test/public-exports.test.tsx` 83, `lib/Designer.tsx` 68, `test/provider.test.tsx` 54, `test/lifecycle.test.tsx` 53, `lib/providers/DesignerProvider.tsx` 26. Nessun file di codice >100 righe.
  - Prossima tranche: 03 — spread-sheets-io.
- [x] 03 — spread-sheets-io (2026-12-04): JSDoc originale di modulo sul barrel e sull'installazione, README con setup peer mediante alias, esempio TS di round-trip XLSX, API callback, limiti dei formati aggiornati (SJS, cifratura XLSX ed estensioni macro-enabled hanno implementazione parziale, non sono più del tutto assenti), migrazione del default import del core. Nessun cambio di firme o comportamento.
  - Il barrel non esporta simboli (0 export nominati/default): registra il plugin sul Workbook del peer. JSDoc di modulo nel sorgente, contratto e metodi descritti nel README; le nostre dichiarazioni ESM/CJS pubblicate restano entrambe `import '@mescius/spread-sheets'; export {};`. I tipi dei metodi appartengono al core (traccia docs), non si aggiungono export artificiali.
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-io/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto e round-trip sui tipi del peer |
    | Entry CJS e browser globale | plugin.test.ts — assenza pre-caricamento, registrazione sullo stesso costruttore e round-trip XLSX browser |
    | Workbook.import | public-entry.test.ts — XLSX/SSJSON/CSV, valori e payload callback, NotImplemented; plugin.test.ts, task128-csv-import.test.ts |
    | Workbook.export | public-entry.test.ts — XLSX/SSJSON/CSV, Blob e valori; plugin.test.ts, task128-csv-import.test.ts |
    | Workbook.open | public-entry.test.ts — SJS ed estensione XLSX, callback e valori |
    | Workbook.save | public-entry.test.ts — archivio SJS, ricaricato tramite open; sjs.test.ts — codec |

  - Test prima 10 file / 55 test verdi; dopo 11 file / 61 test verdi. Sei casi aggiunti, nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-io`, `npm run typecheck -w @opensheets/spread-sheets-io`, `npm test -w @opensheets/spread-sheets-io -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (`wc -l`, lib/test): `test/task115-xlsx.test.ts` 235, `test/task115-drawings.test.ts` 216, `test/task128-csv-import.test.ts` 108 (preesistenti, intatti), `lib/install.ts` 106 (da 99, solo JSDoc: eccezione B11.5), `lib/xlsx-write.ts` 98, `lib/xlsx-write-rows.ts` 97, `lib/xlsx-read.ts` 93.
  - Prossima tranche: 04 — spread-sheets-barcode.
- [x] 04 — spread-sheets-barcode (2026-12-04, ripresa): primo tentativo bloccato da comportamento del core rilevato dai nuovi test del package ESM pubblico. Tentativo: JSDoc originale di modulo, README con peer alias e migrazione del default del core, esempio TS, limiti di rendering (CODE49 placeholder); il barrel è side-effect-only (0 export) e le dichiarazioni ESM/CJS contengono solo import del peer ed `export {};`. Modifiche ripristinate integralmente, nessun test preesistente modificato.
  - Baseline: 2 file / 6 test verdi; coverage API 207/207 classi, 1796/1796 metodi, 252/252 enum, 1369/1369 dichiarazioni (100%). Build e typecheck della tranche exit 0. Test della tranche: 2 file verdi / 1 fallito, 7 test verdi / 11 falliti (exit 1); tutti i 6 precedenti verdi e il nuovo caso EAN-13 non valido verde. Lint e coverage non raggiunti dalla catena seriale della tranche; eseguiti dopo il ripristino, entrambi exit 0, coverage identica alla baseline.
  - Evidenza: nuovo `test/public-entry.test.ts`, casi `registers BC_<...> through the public package entry and evaluates a referenced payload`. Import di namespace del package ESM e peer tipizzato, namespace del plugin vuoto; `sheet.setValue(0, 0, payload); sheet.setFormula(0, 1, '=BC_...(A1)')`. Atteso record con nome della formula, typeName SparklineExValue, `value: { text: payload, type: symbology, isBarcode: true }`; ottenuto:
    | Caso | Payload atteso | Ottenuto |
    | --- | --- | --- |
    | BC_QRCODE | Inventory-42 | record QRCode con text vuoto |
    | BC_EAN13 | 4006381333931 | CalcError #VALUE! |
    | BC_EAN8 | 96385074 | CalcError #VALUE! |
    | BC_CODABAR | 1234-5678 | CalcError #VALUE! |
    | BC_CODE39 | STOCK-42 | record Code39 con text vuoto |
    | BC_CODE93 | STOCK-42 | record Code93 con text vuoto |
    | BC_CODE128 | Item-42 | CalcError #VALUE! |
    | BC_GS1_128 | 00310279198643 | record GS1_128 con text vuoto |
    | BC_CODE49 | STOCK42 | record Code49 con text vuoto |
    | BC_PDF417 | Warehouse 42 | CalcError #VALUE! |
    | BC_DATAMATRIX | Bin 42 | record DataMatrix con text vuoto |
  - Nessun adattamento dei test falliti, come richiesto. Il nuovo file di test è rimosso esclusivamente per ripristinare l'intera tranche fallita; i test preesistenti restano identici. Richiesta al supervisore sotto.
  - Inventario baseline: 0 export; `test/addon.test.ts` verifica registrazione CommonJS, ESM, script-tag, idempotenza, QRCode/Code128 con letterali, errore Codabar e host incompatibile; `test/core-only.test.ts` verifica #NAME? prima della registrazione per tutte le 11 formule e hook non pubblico.
  - File maggiori rimasti (lib/test, wc -l): `test/addon.test.ts` 111 (preesistente, intatto), `test/core-only.test.ts` 39, `lib/install.ts` 30, `lib/browser.ts` 23, `lib/main.ts` 23.
  - Ripresa autorizzata dalla risposta del supervisore 2026-12-04 14:25: tranche unica di questa sessione, documentazione del comportamento reale con esempi di soli argomenti letterali verificati, nuovi test positivi del package pubblico e limite dei riferimenti a cella in README e docs2-status.md. Nessun fix del core, nessun test che cristallizzi il difetto. La tranche 07 resta la prossima.
  - **Esito ripresa:** JSDoc originale di modulo e installazione, README con peer alias, esempio TS QR/Code128 a letterali, API e struttura del record, migrazione del default import core, Known limitations (riferimenti a cella singola e placeholder CODE49). Il barrel è side-effect-only (0 export), dichiarazioni ESM/CJS verificate (solo import peer ed `export {};`); eccezione annotata. Nessun cambio di firma o comportamento.
  - Inventario aggiornato della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-barcode/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto e formule tipizzate del peer |
    | Entry ESM/CJS e browser globale | addon.test.ts — registrazione sullo stesso core, idempotenza, diagnostica host |
    | BC_QRCODE, BC_CODE128 | public-entry.test.ts — esempio README: record, payload e testo cella; addon.test.ts |
    | BC_EAN13, BC_EAN8, BC_CODABAR, BC_CODE39, BC_CODE93, BC_GS1_128, BC_CODE49, BC_PDF417, BC_DATAMATRIX | public-entry.test.ts — record e payload letterali effettivi; Code49 solo record, non conformità encoder |
    | Payload Codabar non valido | public-entry.test.ts, addon.test.ts — #VALUE! |
    | Core senza add-in | core-only.test.ts — #NAME? per tutte le 11 formule e handshake non pubblico |

  - Baseline ripresa 2 file / 6 test verdi; dopo 3 file / 17 test verdi (11 test nuovi, nessuna modifica ai test preesistenti). Nessun test che fissa come atteso il difetto dei riferimenti; riproduzione manuale confermata con comando Node documentato in docs2-status.md (#VALUE! per EAN13 e payload vuoto per QRCode).
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-barcode`, `npm run typecheck -w @opensheets/spread-sheets-barcode`, `npm test -w @opensheets/spread-sheets-barcode -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 111 (preesistente, intatto), `test/public-entry.test.ts` 64, `test/core-only.test.ts` 39, `lib/install.ts` 30, `lib/browser.ts` 23, `lib/main.ts` 18. Nessun nuovo file di codice >100 righe.
  - Decisione del supervisore applicata; richiesta risolta (sotto). Fix core separato e tracciato in docs2-status.md. Per AGT-02 conservare esempi letterali e Known limitations. Prossima tranche effettiva 07 — spread-sheets-languagepackages.
- [x] 05 — spread-sheets-charts (2026-12-04): JSDoc originale di modulo e della verifica host, README con peer via alias, esempio TypeScript di creazione e rimozione del grafico su dati reali, API principali, vincoli di nome/tipo, caricamento browser e migrazione del default import del core. Nessun cambio di firme o comportamento.
  - Il barrel non esporta simboli (0 export nominati/default). L'add-in verifica soltanto l'esistenza del costruttore Workbook; il core espone già le chart. JSDoc di modulo nel sorgente; le dichiarazioni ESM/CJS pubblicate contengono il solo import del peer e `export {};`, senza nuovi export artificiali.
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-charts/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto, esempio README con tipi del peer e chart effettivo |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, chart collection e namespace stabile |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 5 test verdi. Un nuovo test di creazione, recupero, nome duplicato e rimozione chart dalla superficie tipizzata pubblica; nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-charts`, `npm run typecheck -w @opensheets/spread-sheets-charts`, `npm test -w @opensheets/spread-sheets-charts -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (`wc -l`, lib/test): `test/addon.test.ts` 112 (preesistente, intatto), `test/public-entry.test.ts` 31, `lib/install.ts` 31, `lib/browser.ts` 23, `lib/main.ts` 17. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 06 — spread-sheets-ganttsheet.
- [x] 06 — spread-sheets-ganttsheet (2026-12-04): JSDoc originale di modulo e della verifica host, README con peer via alias, esempio TypeScript di creazione di un Gantt tab e binding di una vista dati, API di progetto, vincolo del grid non bound, ordine script-tag e migrazione del default import del core. Nessun cambio di firma o comportamento.
  - Il barrel non esporta simboli (0 export nominati/default); l'add-in verifica il costruttore Workbook, mentre il core contiene già il modello e il rendering Gantt. JSDoc di modulo nel sorgente; le dichiarazioni aggregate ESM/CJS pubblicate contengono solamente l'import del peer e `export {};` (verificate entrambe, eccezione registrata).
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-ganttsheet/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto, esempio README con tipi del peer e binding effettivo |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, costruttore Gantt e namespace stabile |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 5 test verdi. Un nuovo test di Gantt tab, binding, righe, task e durate; nessun test preesistente modificato. Il primo typecheck del nuovo test segnalava TS2339 per getRowCount/getColumnCount, presenti a runtime ma non dichiarati sul tipo pubblico GanttSheet: narrowing esplicito delle due funzioni, senza cast, senza rimuovere alcuna asserzione e senza modificare le dichiarazioni del core.
  - Gate seriali finali exit 0: `npm run build -w @opensheets/spread-sheets-ganttsheet`, `npm run typecheck -w @opensheets/spread-sheets-ganttsheet`, `npm test -w @opensheets/spread-sheets-ganttsheet -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 96 (preesistente, intatto), `test/public-entry.test.ts` 51, `lib/install.ts` 32, `lib/browser.ts` 23, `lib/main.ts` 19. Nessun file di codice >100 righe.
  - Prossima tranche: 07 — spread-sheets-languagepackages.
- [x] 07 — spread-sheets-languagepackages (2026-12-04): JSDoc originale di modulo e della verifica host, README con peer via alias, esempio TypeScript di formula italiana con virgola decimale e punto e virgola, selezione esplicita e reset della lingua condivisa, limiti dei dati localizzati, caricamento browser e migrazione del default import del core. Corretto il README: la query senza argomento restituisce la lingua attiva, non un elenco dei pacchetti installati. Nessun cambio di firma o comportamento.
  - Il barrel è side-effect-only (0 export nominati/default); l'add-in verifica esclusivamente il costruttore Workbook. Il core include già il pacchetto italiano e mantiene lo stato della lingua a livello di istanza del modulo. JSDoc di modulo nel sorgente; le dichiarazioni aggregate ESM/CJS pubblicate contengono il solo import del peer e `export {};` (verificate entrambe, eccezione registrata).
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-languagepackages/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto e nessuna attivazione automatica |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, italianizzazione e namespace stabile |
    | `GC.Spread.CalcEngine.LanguagePackages.languagePackages` | public-entry.test.ts — query, selezione italiana, formula localizzata e valore, nome non registrato, reset in inglese; addon.test.ts — round-trip italiano |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 5 test verdi. Un nuovo test del contratto dalla superficie ESM tipizzata, nessun test preesistente modificato. Reset con stringa vuota (ammesso dal tipo pubblico; il runtime ammette anche null).
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-languagepackages`, `npm run typecheck -w @opensheets/spread-sheets-languagepackages`, `npm test -w @opensheets/spread-sheets-languagepackages -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 133 (preesistente, intatto), `lib/install.ts` 33, `test/public-entry.test.ts` 32, `lib/browser.ts` 23, `lib/main.ts` 18. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 08 — spread-sheets-pdf.
- [x] 08 — spread-sheets-pdf (2026-12-04): JSDoc originale di modulo e verifica host; README con peer via alias, esempio TypeScript di esportazione PDF asincrona di un foglio popolato con metadati, API di stampa e font, limiti di rendering e copertura caratteri, ordine script-tag e migrazione del default import del core. Nessun cambio di firma o comportamento.
  - Il barrel è side-effect-only (0 export nominati/default); l'add-in verifica il costruttore Workbook, il core contiene già il PDF writer e il registro font. JSDoc di modulo nel sorgente; le dichiarazioni aggregate ESM/CJS contengono il solo import del peer e `export {};` (verificate entrambe, eccezione registrata).
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-pdf/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto ed esempio README con tipi del peer |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, metodi PDF e namespace stabile |
    | `Workbook.savePDF` | public-entry.test.ts — Blob, MIME, header, titolo, numero pagine, EOF e callback di errore per indice non valido; addon.test.ts — esistenza metodo |
    | `Sheets.PDF.PDFFontsManager` | public-entry.test.ts — fallback, rifiuto registrazione senza facce, reset; addon.test.ts — esistenza manager |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 7 test verdi. Tre nuovi test, nessun test preesistente modificato. Prima esecuzione: 6 verdi / 1 fallito (solo regex del nuovo test font, refuso nelle virgolette del diagnostico; correzione con messaggio più specifico, nessuna asserzione indebolita; evidenza nel test ledger).
  - Gate seriali finali exit 0: `npm run build -w @opensheets/spread-sheets-pdf`, `npm run typecheck -w @opensheets/spread-sheets-pdf`, `npm test -w @opensheets/spread-sheets-pdf -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 106 (preesistente, intatto), `test/public-entry.test.ts` 55, `lib/install.ts` 31, `lib/browser.ts` 23, `lib/main.ts` 19. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 09 — spread-sheets-pivot-addon.
- [x] 09 — spread-sheets-pivot-addon (2026-12-04, ripresa): tentativo STD-11 con JSDoc originale di modulo e verifica host, README con peer alias, migrazione del default import, esempio TS di aggregazione per regione, aggiornamento e rimozione, inventario e nuovo test ESM tipizzato. Il barrel è side-effect-only (0 export): il core contiene già il motore pivot.
  - Baseline: 1 file / 4 test verdi; coverage classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - Build e typecheck della tranche exit 0. Test: 1 file verde / 1 fallito, 4 test verdi / 1 fallito (exit 1); tutti i test preesistenti verdi. Il nuovo `test/public-entry.test.ts` — `summarizes and refreshes the README sales data through the public package entry` — importa le entry pubbliche, crea Sales con intestazioni Region/Amount e tre righe East 10, West 20, East 5; crea RegionalTotals a (0,4) con layout compact, campo riga Region e valore Sum of Amount. Atteso `pivot.getRange().content` con `{ row: 0, col: 4, rowCount: 4, colCount: 2 }`, ottenuto `Range { row: 1, col: 4, rowCount: 4, colCount: 2 }`. Le precedenti asserzioni su namespace vuoto, collection, campi e sorgente passano; quelle successive sulle somme e sul refresh non sono state raggiunte.
  - Evidenza sorgente (sola lettura): `packages/spread-sheets/lib/pivot/pivot-table-layout.ts` calcola `contentTop = Math.max(0, pageRows + 1 - this.row)`; `pivot-table-node-values.ts` aggiunge `contentTop` alla riga dell'ancora per `getRange().content`. L'ipotesi iniziale dell'esempio non tiene conto dello spazio di layout riservato sopra il contenuto; non si assume che sia un bug del core. In applicazione del vincolo sui fallimenti, nessun adattamento del test e nessun fix fuori perimetro.
  - Ripristino integrale della tranche: README e due file lib riportati byte per byte a HEAD (git checkout impedito da index in sola lettura, ripristino con git show); eliminato esclusivamente il nuovo test della tranche fallita. Nessun test preesistente modificato. Nessuna voce di changelog o eccezione nuova perché il codice resta invariato.
  - Inventario baseline: 0 export; `test/addon.test.ts` esercita entry CJS, ESM e script-tag (due caricamenti, formule, creazione pivot con due campi, namespace stabile), diagnostica del core mancante.
  - File maggiori rimasti (wc -l, lib/test): `test/addon.test.ts` 118 (preesistente, intatto), `lib/install.ts` 32, `lib/main.ts` 24, `lib/browser.ts` 23.
  - Lint e coverage API (raggiunti dopo il ripristino, exit 0); coverage identica alla baseline: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - Richiesta al supervisore sotto. Prossima tranche: 10 — spread-sheets-print.
  - Ripresa autorizzata il 2026-12-04 alle 16:00: unica tranche della sessione, JSDoc di modulo/handshake, README con esempio reale e Behaviour notes sulla geometria, nuovo test positivo tramite entry ESM tipizzata e registro STATUS. Nessuna modifica al core o ai test preesistenti. La risposta sul generatore compat è registrata sotto ma resta da applicare dal supervisore, perché il perimetro esplicito della sessione non comprende packages/compat.
  - **Esito ripresa:** JSDoc originale di modulo e verifica host, README con peer alias, esempio di aggregazione/refresh/rimozione, API principali, migrazione default import e Behaviour notes sul range effettivo. Riproduzione manuale con entry pubblica prima di scrivere il test: ancora (0,4), range page null, content (1,4,4,2); griglia con East 15, West 20, totale 35; dopo modifica B2 a 40 e refresh East 45, West 20, totale 65. Nota per STATUS in docs2-status.md (confronto black-box non ancora eseguito). Nessuna modifica di firme o comportamento.
  - Barrel side-effect-only (0 export nominati/default); entrambe le dichiarazioni ESM/CJS aggregate verificate: solo import del peer ed `export {};`. Eccezione registrata.
  - Inventario della superficie pubblica side-effect → test (relativi a `packages/spread-sheets-pivot-addon/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto e API tipizzate del peer |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, formule, creazione pivot, namespace stabile |
    | `sheet.pivotTables.add`, `get`, `all`, `remove`; `pivot.add`, `PivotTableLayoutType`, `PivotTableFieldType`, `SubtotalType.sum` | public-entry.test.ts — esempio README con aggregazione effettiva, lookup e rimozione |
    | `pivot.getRange()`, `refresh()` | public-entry.test.ts — range riservato, griglia completa prima/dopo la modifica e refresh |
    | Diagnostica host incompatibile | addon.test.ts — warning senza costruttore |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 5 test verdi. Un nuovo test autorizzato B11.4 / risposta 16:00; nessun test esistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-pivot-addon`, `npm run typecheck -w @opensheets/spread-sheets-pivot-addon`, `npm test -w @opensheets/spread-sheets-pivot-addon -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 118 (preesistente, intatto), `test/public-entry.test.ts` 52, `lib/browser.ts` 23, `lib/main.ts` 20, `lib/install.ts` 20. Nessun nuovo file di codice >100 righe.
  - Richiesta pivot risolta; prossima tranche effettiva: ripresa STD-11 11 — spread-sheets-reportsheet-addon, autorizzata alle 16:00, poi AGT-02.
- [x] 10 — spread-sheets-print (2026-12-04): JSDoc originale di modulo e verifica host; README con peer via alias, esempio TypeScript di impostazioni e paginazione senza DOM, API principali, unità, indici, filtro di stampa, lifecycle della stampa browser, ordine script-tag e migrazione del default import del core. Nessun cambio di firma o comportamento.
  - Il barrel è side-effect-only (0 export nominati/default); l'add-in verifica il costruttore Workbook, mentre il core contiene già il motore di stampa. JSDoc originale di modulo nel sorgente; le dichiarazioni aggregate ESM/CJS pubblicate contengono il solo import del peer e `export {};` (verificate entrambe, eccezione registrata). I paginator sono presenti a runtime ma non dichiarati nel contratto TS del core: l'esempio usa `workbook.pageInfo()`, senza cast o modifiche ai tipi.
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-print/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto ed esempio README con tipi del peer |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, paginazione e namespace stabile |
    | `Print.PrintInfo`, `Worksheet.printInfo`, `setRowPageBreak` / `getRowPageBreak`, `Workbook.pageInfo` | public-entry.test.ts — impostazioni applicate e due rettangoli di pagina esatti; rimozione dell'interruzione e ricalcolo a una pagina |
    | `Print.WorksheetPaginator`,  `Workbook.print` | addon.test.ts — due pagine con interruzione manuale ed esistenza metodo; public-entry.test.ts — indice non valido rifiutato sincronicamente |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 6 test verdi. Due nuovi test, nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-print`, `npm run typecheck -w @opensheets/spread-sheets-print`, `npm test -w @opensheets/spread-sheets-print -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 116 (preesistente, intatto), `test/public-entry.test.ts` 52, `lib/install.ts` 31, `lib/browser.ts` 23, `lib/main.ts` 16. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 11 — spread-sheets-reportsheet-addon.
- [x] 11 — spread-sheets-reportsheet-addon (2026-12-04, ripresa): primo tentativo di JSDoc originale di modulo/handshake e README con peer alias, esempio di report tab collegato a tabella dati, paginazione, migrazione default import del core e warning sulla rigenerazione del preview. Barrel side-effect-only (0 export); le dichiarazioni ESM/CJS della build contenevano solo l'import del peer ed `export {};`. Ripristinate integralmente le modifiche al pacchetto; nessun test preesistente toccato.
  - Baseline: 1 file / 4 test verdi; coverage API 207/207 classi, 1796/1796 metodi, 252/252 enum, 1369/1369 dichiarazioni (100%). Gate della tranche: build e typecheck exit 0; test exit 1 (1 file / 4 test preesistenti verdi, 1 file / 1 test nuovo fallito); lint e coverage non raggiunti in quella catena.
  - Evidenza: `test/public-entry.test.ts`, caso `expands a fetched table and generates report pages through the public package entry`, riga 49: `expect(workbook.getSheetCount()).toBe(0)` dopo `report.generatePageSheets(false)`: atteso 0, ottenuto 1. Le asserzioni precedenti erano verdi (namespace vuoto, ReportSheet/TemplateSheet, espansione ['Pen','Pen','Pad'], due pagine con valori e dimensioni esatte, nomi e contenuti dei fogli generati). Nessuna asserzione adattata.
  - Diagnosi: non è un'inserzione indebita delle pagine. Riproduzione Node ESM dalla cartella del pacchetto: import core peer/add-in, workbook con `sheetCount: 0`, tabella Orders con item Pen/Pen/Pad e `await table.fetch()`, `addSheetTab(0,'Orders',SheetType.reportSheet)`, template List `Orders[item]` in A1, paginazione A1/2 record, modalità PaginatedPreview. Misurando [getSheetCount(), getSheetTabCount()] prima/dopo generatePageSheets(false) si ottiene [1,1] → [1,1], pagine Orders-1, Orders-2. Il core `lib/workbook.ts:getSheetCount` restituisce `this.sheets.length`, che include i report tab; `test/workbook-sheet-tabs.test.ts` documenta già questa differenza architetturale. L'aspettativa assoluta del nuovo test non era compatibile con tale modello. Richiesta di ripresa al supervisore sotto.
  - Dopo il ripristino, gate seriali tutti exit 0: `npm run build -w @opensheets/spread-sheets-reportsheet-addon`, `npm run typecheck -w @opensheets/spread-sheets-reportsheet-addon`, `npm test -w @opensheets/spread-sheets-reportsheet-addon -- --maxWorkers=4` (1 file / 4 test verdi), `npm run lint`, `npm run coverage:api` (coverage identica alla baseline). Un primo lint avviato durante il ripristino aveva restituito ENOENT sul nuovo test rimosso; il rilancio seriale dopo il ripristino è verde.
  - Inventario baseline: 0 export nominati/default. `test/addon.test.ts` verifica entry ESM/CJS/browser, doppio caricamento, calcolo del core, presenza ReportSheet/TemplateSheet e diagnostica host incompatibile.
  - File maggiori rimasti (lib/test, wc -l): `test/addon.test.ts` 96, `lib/install.ts` 32, `lib/main.ts` 24, `lib/browser.ts` 23.
  - **Esito ripresa autorizzata alle 16:00:** JSDoc originale di modulo e handshake, README con installazione peer via alias, esempio TypeScript host-free di espansione e paginazione con dati effettivi, API principali, modalità di rendering, indici zero-based, generazione delle pagine e migrazione del default import del core. Il barrel è side-effect-only (0 export): le dichiarazioni pubblicate ESM/CJS sono identiche e contengono soltanto l'import del peer e `export {};` (eccezione registrata). Nessun cambio di firma o comportamento.
  - Inventario aggiornato della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-reportsheet-addon/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto, esempio README tipizzato |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, costruttori e namespace stabile |
    | ReportSheet, TemplateSheet, dataManager/addSheetTab | public-entry.test.ts — tab da dati caricati, binding List, range e valori espansi |
    | setPaginationSetting, renderMode, getPagesCount, currentPage, generatePageSheets | public-entry.test.ts — preview e due pagine esatte, generazione fuori modalità paginata vuota, nomi/dimensioni/contenuti dei fogli statici, conteggi invariati e ripristino della pagina selezionata |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Riproduzione Node ESM prima del nuovo test: preview (0,0,3,1) con Pen/Pen/Pad, pagine (0,0,2,1) e (0,0,1,1), conteggi [1,1] → [1,1], pagina selezionata 1 ripristinata. Il nuovo test confronta i due conteggi con i rispettivi valori pre-generazione, senza assumere che il report sia escluso dal conteggio dei fogli.
  - Baseline ripresa 1 file / 4 test verdi; dopo 2 file / 5 test verdi. Un test nuovo, nessuna modifica ai test preesistenti; test verde alla prima esecuzione.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-reportsheet-addon`, `npm run typecheck -w @opensheets/spread-sheets-reportsheet-addon`, `npm test -w @opensheets/spread-sheets-reportsheet-addon -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 96 (preesistente, intatto), `test/public-entry.test.ts` 55, `lib/install.ts` 32, `lib/browser.ts` 23, `lib/main.ts` 19. Nessun file di codice >100 righe.
  - Decisione applicata, richiesta risolta (sotto).
  - Prossima tranche: 12 — spread-sheets-resources-it.
- [x] 12 — spread-sheets-resources-it (2026-12-04): JSDoc originale dei cinque export, README con installazione del peer via alias, esempio TypeScript verificato, API, ordine script-tag e migrazione default import del core. Distinte la registrazione automatica, la scelta esplicita della cultura UI e la selezione automatica della lingua delle formule; corretto il contratto di `getFormula()` (testo localizzato quando attivo, canonico dopo reset). Nessun cambio di firme o comportamento.
  - JSDoc sia sulle dichiarazioni sorgente sia nel testo delle dichiarazioni pubblicate in `scripts/finalize.ts` (solo commenti della stringa, invariati script e tipi). Confermate le cinque righe `export declare` identiche alla baseline e le dichiarazioni ESM/CJS identiche fra loro.
  - Inventario export → test (percorsi relativi a `packages/spread-sheets-resources-it/test/`):

    | Export | Test |
    | --- | --- |
    | `cultureName` | resources-it.test.ts, public-entry.test.ts — chiave e lookup sul core |
    | `cultureDisplayName` | public-entry.test.ts — valore, lookup case-insensitive e cultura attiva |
    | `culture` | resources-it.test.ts, public-entry.test.ts — id, formati, separatori e valuta |
    | `resources` | resources-it.test.ts, public-entry.test.ts — namespace e stringhe, risorse registrate |
    | `registerItalian` | resources-it.test.ts — host reale, host senza cultura, doppia registrazione e warning; public-entry.test.ts — registrazione esplicita dopo reset, conservazione dell'istanza e lingua riattivata |

  - Nuovo test aggiuntivo della entry ESM compilata: cinque export esatti, registrazione automatica all'import (lingua calc attiva senza cambiare UI), esempio README con risultato 2.5, display italiano, reset della lingua calc e formula canonica inglese mentre la cultura UI resta italiana. Test prima 1 file / 6 test verdi; dopo 2 file / 7 test verdi. Nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-resources-it`, `npm run typecheck -w @opensheets/spread-sheets-resources-it`, `npm test -w @opensheets/spread-sheets-resources-it -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l): `test/resources-it.test.ts` 120 (preesistente, intatto), `lib/register.ts` 89, `test/public-entry.test.ts` 57, `scripts/finalize.ts` 31, `lib/browser.ts` 24, `lib/main.ts` 18. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 13 — spread-sheets-shapes.
- [x] 13 — spread-sheets-shapes (2026-12-04): JSDoc originale del modulo e handshake, README con peer alias, migrazione del default import del core, esempio TypeScript di creazione/modifica/ricerca/rimozione della forma, unità in pixel, nomi univoci, stacking e ordine script-tag. Nessun cambio di firme o comportamento.
  - Il barrel è side-effect-only (0 export nominati/default): verifica il costruttore Workbook; il core contiene già le API della collection. JSDoc di modulo nel sorgente e dichiarazioni aggregate ESM/CJS verificate (solo import del peer ed `export {};`), eccezione registrata. Il getter di `zIndex` a un argomento e `bringToFront` esistono a runtime ma non sono dichiarati nel contratto TS: il README e il nuovo test usano la firma pubblicata `zIndex(name, index)`, verificata al typecheck prima di eseguire il test. Nessun cast o modifica dei tipi.
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-shapes/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto e peer tipizzato |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, formule e creazione shape, namespace stabile |
    | `Shapes.AutoShapeType`, `sheet.shapes.add`, `get`, `all`, `remove`, `Shape.text`, `width`, `type`, `name`, geometria | public-entry.test.ts — esempio README, proprietà esatte prima/dopo, rimozione effettiva |
    | `sheet.shapes.zIndex(name, index)`, `clear` | public-entry.test.ts — nome duplicato rifiutato, ordine iniziale e finale, svuotamento |
    | Diagnostica host incompatibile | addon.test.ts — warning senza costruttore |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 6 test verdi. Due test aggiunti, nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-shapes`, `npm run typecheck -w @opensheets/spread-sheets-shapes`, `npm test -w @opensheets/spread-sheets-shapes -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 110 (preesistente, intatto), `test/public-entry.test.ts` 49, `lib/browser.ts` 23, `lib/main.ts` 20, `lib/install.ts` 20. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 14 — spread-sheets-slicers.
- [x] 14 — spread-sheets-slicers (2026-12-04): JSDoc originale del modulo e del controllo host, README con peer alias, esempio TypeScript di slicer di tabella con filtro e reset su dati reali, API di raccolta, tipi di slicer, indici dei valori distinti e migrazione del default import del core. Nessun cambio di firma o comportamento.
  - Barrel side-effect-only (0 export): verifica il costruttore Workbook, mentre il core contiene già slicer, modelli dati e timeline. Le dichiarazioni aggregate ESM/CJS contengono soltanto l'import del peer ed `export {};` (verificate entrambe; eccezione registrata).
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-slicers/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto e API tipizzate del peer |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, creazione slicer pivot e stabilità del namespace |
    | `sheet.slicers.add`, `get`, `all`, `remove`, `clear`, accessor di caption, larghezza e sorgente | public-entry.test.ts — creazione, proprietà, lookup, aggiornamento e rimozione |
    | `table.getSlicerData()`, `getExclusiveData`, `doFilter`, `doUnfilter` | public-entry.test.ts — valori distinti e verifica delle righe visibili prima/dopo il reset |
    | `Slicers.SlicerType.pivotTable`, `pivotTimeline` | public-entry.test.ts — istanze reali, binding ai campi, collection e sorgenti non esistenti |
    | Diagnostica host incompatibile | addon.test.ts — warning senza costruttore Workbook |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 6 test verdi. Due test nuovi, nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-slicers`, `npm run typecheck -w @opensheets/spread-sheets-slicers`, `npm test -w @opensheets/spread-sheets-slicers -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 116 (preesistente, intatto), `test/public-entry.test.ts` 66, `lib/browser.ts` 23, `lib/main.ts` 22, `lib/install.ts` 21. Nessun nuovo file di codice >100 righe.
  - Prossima tranche: 15 — spread-sheets-tablesheet.
- [x] 15 — spread-sheets-tablesheet (2026-12-04): JSDoc originale del modulo e verifica host, README con peer alias, esempio TypeScript di vista dati associata a una TableSheet, ordinamento e filtro, API principali, vincolo della riga di inserimento, ordine script-tag e migrazione del default import del core. Nessun cambio di firma o comportamento.
  - Il barrel è side-effect-only (0 export nominati/default); l'add-in verifica il costruttore Workbook, mentre il core implementa TableSheet e DataManager. JSDoc di modulo nel sorgente; le dichiarazioni aggregate ESM/CJS contengono soltanto l'import del peer e `export {};` (verificate entrambe, eccezione registrata).
  - Inventario della superficie pubblica side-effect → test (percorsi relativi a `packages/spread-sheets-tablesheet/test/`):

    | Superficie | Test |
    | --- | --- |
    | Entry ESM senza export | public-entry.test.ts — namespace vuoto, esempio README con tipi del peer e vista dati effettiva |
    | Entry ESM/CJS e browser globale | addon.test.ts — doppio caricamento, valutazione formula, costruttori TableSheet e TableSheetPanel, namespace stabile |
    | Diagnostica host incompatibile | addon.test.ts — warning su CJS senza host valido |

  - Test prima 1 file / 4 test verdi; dopo 2 file / 5 test verdi. Un nuovo test di creazione tab, binding, ordinamento e filtro sui record, reset e rimozione del tab; nessun test preesistente modificato. Il primo typecheck del nuovo test segnalava TS2339 per `View.getRowData`, disponibile a runtime ma assente dal tipo pubblicato: narrowing esplicito senza cast, mantenute tutte le asserzioni sui record; README usa la query tipizzata `sheet.sort()` per mostrare l'ordine impostato.
  - Gate seriali finali exit 0: `npm run build -w @opensheets/spread-sheets-tablesheet`, `npm run typecheck -w @opensheets/spread-sheets-tablesheet`, `npm test -w @opensheets/spread-sheets-tablesheet -- --maxWorkers=4`, `npm run lint`, `npm run coverage:api` (anche prima, exit 0). Coverage identica: classi 207/207, metodi 1796/1796, enum 252/252, dichiarazioni 1369/1369 (100%).
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 96 (preesistente, intatto), `test/public-entry.test.ts` 53, `lib/browser.ts` 23, `lib/install.ts` 21, `lib/main.ts` 12. Nessun file di codice >100 righe.
  - STD-11: tutte le 15 tranche concluse [x] dopo le riprese autorizzate. Resta la richiesta sul generatore compat fuori perimetro, affidata al supervisore (sotto); nessun lavoro STD-11 ulteriore eseguibile in docs2. Prossima sessione: AGT-02, tranche 01 — spread-sheets-react.

## AGT-02
- [x] 01 — spread-sheets-react (2026-12-04): pubblicata `skills/spread-sheets-react/SKILL.md` con frontmatter, setup peer/alias, API degli undici export, composizione e dimensionamento, esempio TSX completo con provider, inizializzatore, callback e comando di edit, lifecycle e tre Failure Mode Wrong/Correct (wrapper classe, hook fuori dal provider, argomento evento), contratto script-tag. Aggiunto solo `"skills"` a `files` del manifest; nessuna modifica a runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un file TSX temporaneo sotto `test/`, compilati con `npm run typecheck -w @opensheets/spread-sheets-react` contro l'entry pubblica costruita (exit 0); file temporaneo rimosso. Comportamenti coperti da `test/public-exports.test.tsx` (callback e prop, contesto), `test/provider.test.tsx` (hook, mancato provider, null/unmount e assenza di re-render su edit), `test/lifecycle.test.tsx` (inizializzazione, marker, styling, binding e aggiornamenti) e `test/strict-mode.test.tsx` (lifecycle StrictMode). Nessun nuovo test permanente necessario; nessun test esistente toccato.
  - Baseline e verifiche finali seriali, exit 0: `npm run build -w @opensheets/spread-sheets-react` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-react`, `npm test -w @opensheets/spread-sheets-react -- --maxWorkers=4` (prima e dopo: 4 file / 14 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-react` prima/dopo exit 0: 8 → 9 file, dimensione unpacked 61.198 → 66.234 byte. Unico nuovo percorso `skills/spread-sheets-react/SKILL.md` (5.022 byte); manifest modificato solo in files (+14 byte), tutti gli altri sette file identici per percorso, dimensione e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l): `lib/props.ts` 166 (generato, invariato), `test/lifecycle.test.tsx` 118 (intatto), `lib/WorkbookController.tsx` 87; nuova skill 147 righe di documentazione. Nessun nuovo file di codice.
  - Prossima tranche: 02 — spread-sheets-designer-react.
- [x] 02 — spread-sheets-designer-react (2026-12-04): pubblicata `skills/spread-sheets-designer-react/SKILL.md` con frontmatter, setup peer/alias core e Designer, API dei sei export, lifecycle del controllo e del provider, sizing, esempio TSX con inizializzatore e accesso al workbook e tre Failure Mode Wrong/Correct (classe React, hook fuori dal provider, spreadOptions dopo mount), contratto script-tag. Aggiunto solo `"skills"` a `files` del manifest; nessuna modifica di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un file TSX temporaneo in `test/` e compilati contro l'entry pubblica costruita (exit 0). Primo typecheck: TS2882 sui due import CSS nel contesto Node-only del workspace; risolto con i tipi ambientali `vite/client` nel solo file temporaneo, come in un'app Vite consumer (documentato nella skill), e verificata l'esistenza dei due CSS locali senza leggerli. File temporaneo rimosso; nessuna modifica a configurazione o test esistenti. Contratti del wrapper coperti da `test/lifecycle.test.tsx` (mount, config, opzioni iniziali, destroy), `test/provider.test.tsx` (StrictMode, unmount, provider mancante) e `test/public-exports.test.tsx` (prop, callback e contesto).
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-designer-react` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-designer-react`, `npm test -w @opensheets/spread-sheets-designer-react -- --maxWorkers=4` (prima e dopo: 3 file / 4 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-designer-react` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 25.518 → 30.897 byte. Unico nuovo percorso `skills/spread-sheets-designer-react/SKILL.md` (5.365 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/public-exports.test.tsx` 83, `lib/Designer.tsx` 68, `test/provider.test.tsx` 54, `test/lifecycle.test.tsx` 53. Nuova skill 156 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 03 — spread-sheets-io.
- [x] 03 — spread-sheets-io (2026-12-04): pubblicata `skills/spread-sheets-io/SKILL.md` con frontmatter, setup peer/alias, entry side-effect e script-tag, API callback delle quattro operazioni, esempio TS di round-trip XLSX, integrazione con il workbook React, limiti dei formati e tre Failure Mode Wrong/Correct (export non restituisce il Blob, CSV richiede FileType, SJS richiede save/open). Aggiunto solo `"skills"` a `files` del manifest; nessuna modifica a runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un file TS temporaneo sotto `test/` e compilati contro l'entry pubblica costruita (typecheck exit 0); file temporaneo rimosso. Comportamenti coperti da `test/public-entry.test.ts` (round-trip XLSX/SSJSON/CSV, save/open SJS, open XLSX, opzione non implementata), `test/plugin.test.ts` (registrazione, return void, callback/errori e script-tag) e `test/task128-csv-import.test.ts` (CSV). Nessun test preesistente modificato, nessun test permanente aggiunto.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-io` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-io`, `npm test -w @opensheets/spread-sheets-io -- --maxWorkers=4` (prima e dopo: 11 file / 61 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-io` prima/dopo exit 0: 10 → 11 file, dimensione unpacked 718.419 → 724.254 byte. Unico nuovo percorso `skills/spread-sheets-io/SKILL.md` (5.821 byte); manifest modificato solo in files (+14 byte), gli altri nove file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/task115-xlsx.test.ts` 235, `test/task115-drawings.test.ts` 216, `test/task128-csv-import.test.ts` 108 (preesistenti, intatti), `lib/install.ts` 106 (eccezione STD-11 già registrata), `lib/xlsx-write.ts` 98, `lib/xlsx-write-rows.ts` 97, `lib/xlsx-read.ts` 93. Nuova skill 162 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 04 — spread-sheets-barcode (rispettare la risposta del supervisore sui riferimenti a cella singola).
- [x] 04 — spread-sheets-barcode (2026-12-04): pubblicata `skills/spread-sheets-barcode/SKILL.md` con frontmatter, core peer/alias, registrazione side-effect e ordine script-tag, API per le 11 formule con payload letterali verificati, record, esempio TS, uso con workbook React e tre Failure Mode Wrong/Correct (registrazione mancante, testo visualizzato distinto dal payload, input non valido per la codifica). Known limitations conformi alla risposta del supervisore 14:25: riferimenti a cella singola con payload vuoto o #VALUE!, CODE49 con rendering placeholder; nessun esempio operativo con riferimento e nessun test che cristallizzi il difetto. Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un file TS temporaneo sotto `test/` (import condivisi, worksheet inizializzato per i frammenti), compilati contro l'entry pubblica costruita (typecheck exit 0); poi rimosso. Comportamenti coperti da `test/public-entry.test.ts` (11 formule letterali, record, testo vuoto, Codabar non valido), `test/addon.test.ts` (registrazione CJS/ESM/browser, idempotenza e warning host) e `test/core-only.test.ts` (tutte le 11 formule non registrate). Nessun test preesistente modificato, nessun test permanente aggiunto.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-barcode` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-barcode`, `npm test -w @opensheets/spread-sheets-barcode -- --maxWorkers=4` (prima e dopo: 3 file / 17 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-barcode` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 10.330 → 15.567 byte. Unico nuovo percorso `skills/spread-sheets-barcode/SKILL.md` (5.223 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 111 (preesistente, intatto), `test/public-entry.test.ts` 64, `test/core-only.test.ts` 39, `lib/install.ts` 30, `lib/browser.ts` 23. Nuova skill 149 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 05 — spread-sheets-charts.
- [x] 05 — spread-sheets-charts (2026-12-04): pubblicata `skills/spread-sheets-charts/SKILL.md` con frontmatter, setup peer/alias, entry side-effect di sola verifica e ordine script-tag, API della raccolta chart, esempio TS con dati e creazione/rimozione, integrazione con workbook React e tre Failure Mode Wrong/Correct (import dal package errato, nome duplicato, enum combo non costruibile). Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati (typecheck exit 0) e verificati con due test Vitest temporanei (2/2 verdi: creazione, riuso per nome senza duplicati, tipo concreto, rimozione/clear e rifiuto combo). Primo controllo runtime extra via tsx e Vitest: l'alias consumer dell'add-in risolveva il pacchetto di riferimento già installato a root anziché il workspace OpenSheets, errore di caricamento `ReferenceError: self is not defined` prima delle asserzioni; lo stack Node ha emesso accidentalmente una riga del bundle, non usata per la documentazione. Verifica ripetuta con il self-import `@opensheets/spread-sheets-charts` come in `test/public-entry.test.ts` e il peer del workspace, senza adattare asserzioni né modificare configurazioni. Fixture rimosso; nessun test preesistente modificato. Contratti coperti anche da `test/public-entry.test.ts` (namespace vuoto, creazione/recupero, nome duplicato, rimozione) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza, warning host).
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-charts` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-charts`, `npm test -w @opensheets/spread-sheets-charts -- --maxWorkers=4` (prima e dopo: 2 file / 5 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-charts` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 9.483 → 14.785 byte. Unico nuovo percorso `skills/spread-sheets-charts/SKILL.md` (5.288 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 112 (preesistente, intatto), `test/public-entry.test.ts` 31, `lib/install.ts` 31, `lib/browser.ts` 23, `lib/main.ts` 17. Nuova skill 144 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 06 — spread-sheets-ganttsheet.
- [x] 06 — spread-sheets-ganttsheet (2026-12-04): pubblicata `skills/spread-sheets-ganttsheet/SKILL.md` con frontmatter, setup peer/alias, entry side-effect, API della vista e del progetto, esempio TS con binding di task, scheduling, integrazione React, ordine script-tag e tre Failure Mode Wrong/Correct (import dal package errato, progetto non associato a una vista, riga zero di riepilogo). Aggiunto solo `"skills"` a `files` del manifest; nessun cambio a runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati contro l'entry pubblica costruita (typecheck exit 0), usando il self-import `@opensheets/spread-sheets-ganttsheet` al posto dell'alias consumer per risolvere il workspace locale. Fixture rimosso. Contratti coperti da `test/public-entry.test.ts` (namespace vuoto, tab Gantt, binding, grid assente prima del binding, conteggi, summary, task e durate) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza e warning host). Nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-ganttsheet` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-ganttsheet`, `npm test -w @opensheets/spread-sheets-ganttsheet -- --maxWorkers=4` (prima e dopo: 2 file / 5 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-ganttsheet` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 10.637 → 16.314 byte. Unico nuovo percorso `skills/spread-sheets-ganttsheet/SKILL.md` (5.663 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 96, `test/public-entry.test.ts` 51, `lib/install.ts` 32, `lib/browser.ts` 23, `lib/main.ts` 19. Nuova skill 162 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 07 — spread-sheets-languagepackages.
- [x] 07 — spread-sheets-languagepackages (2026-12-04): pubblicata `skills/spread-sheets-languagepackages/SKILL.md` con frontmatter, setup peer/alias, entry side-effect di sola verifica e ordine script-tag, API di selezione e reset della lingua condivisa, esempio TS di formula italiana e ritorno alla rappresentazione inglese, integrazione React e tre Failure Mode Wrong/Correct (import senza attivazione, separatori, query della lingua attiva). Documentati i limiti dei dati localizzati. Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati contro l'entry pubblica costruita (typecheck exit 0), con self-import `@opensheets/spread-sheets-languagepackages` per risolvere il workspace locale. Fixture rimosso. Comportamenti coperti da `test/public-entry.test.ts` (namespace vuoto, selezione esplicita, formula italiana, valore, lingua non registrata, reset e testo inglese) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza e warning host). Nessun test preesistente modificato.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-languagepackages` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-languagepackages`, `npm test -w @opensheets/spread-sheets-languagepackages -- --maxWorkers=4` (prima e dopo: 2 file / 5 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-languagepackages` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 10.153 → 15.428 byte. Unico nuovo percorso `skills/spread-sheets-languagepackages/SKILL.md` (5.261 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 133 (preesistente, intatto), `lib/install.ts` 33, `test/public-entry.test.ts` 32, `lib/browser.ts` 23, `lib/main.ts` 18. Nuova skill 152 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 08 — spread-sheets-pdf.
- [x] 08 — spread-sheets-pdf (2026-12-04): pubblicata `skills/spread-sheets-pdf/SKILL.md` con frontmatter, setup peer/alias, entry side-effect di sola verifica e ordine script-tag, API di esportazione asincrona e configurazione stampa/font, esempio TS con Blob e cleanup, integrazione React, limiti di rendering e tre Failure Mode Wrong/Correct (return void, indice foglio fuori range, font senza facce). Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati contro l'entry pubblica costruita (typecheck exit 0), con self-import `@opensheets/spread-sheets-pdf` al posto dell'alias consumer. Fixture rimosso. Comportamenti coperti da `test/public-entry.test.ts` (namespace vuoto, Blob, MIME, metadati, pagina ed EOF, callback di errore per indice non valido, fallback condiviso e rifiuto di font senza facce) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza e warning host). Nessun test preesistente modificato, nessun test permanente aggiunto.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-pdf` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-pdf`, `npm test -w @opensheets/spread-sheets-pdf -- --maxWorkers=4` (prima e dopo: 2 file / 7 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-pdf` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 10.016 → 15.810 byte. Unico nuovo percorso `skills/spread-sheets-pdf/SKILL.md` (5.780 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 106 (preesistente, intatto), `test/public-entry.test.ts` 55, `lib/install.ts` 31, `lib/browser.ts` 23, `lib/main.ts` 19. Nuova skill 155 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 09 — spread-sheets-pivot-addon.
- [x] 09 — spread-sheets-pivot-addon (2026-12-04): pubblicata `skills/spread-sheets-pivot-addon/SKILL.md` con frontmatter, setup peer/alias, entry side-effect di sola verifica, API dei campi e aggregazione, esempio TS con tabella sorgente e refresh, integrazione React, ordine script-tag e tre Failure Mode Wrong/Correct (import dal package errato, anchor diverso dal contenuto, refresh dopo modifica sorgente). Documentata la geometria reale con ancora E1 e contenuto E2:F5, conforme alla risposta supervisore 16:00. Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati contro l'entry pubblica costruita (typecheck exit 0), con self-import `@opensheets/spread-sheets-pivot-addon` per risolvere il workspace locale. Fixture rimosso. Comportamenti coperti da `test/public-entry.test.ts` (namespace vuoto, campi, range effettivo e riga riservata, valori e totali prima/dopo refresh, lookup e rimozione) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza e warning host). Nessun test preesistente modificato, nessun test permanente aggiunto.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-pivot-addon` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-pivot-addon`, `npm test -w @opensheets/spread-sheets-pivot-addon -- --maxWorkers=4` (prima e dopo: 2 file / 5 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-pivot-addon` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 10.554 → 16.520 byte. Unico nuovo percorso `skills/spread-sheets-pivot-addon/SKILL.md` (5.952 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 118 (preesistente, intatto), `test/public-entry.test.ts` 52, `lib/browser.ts` 23, `lib/install.ts` 20, `lib/main.ts` 20. Nuova skill 162 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 10 — spread-sheets-print.
- [x] 10 — spread-sheets-print (2026-12-04): pubblicata `skills/spread-sheets-print/SKILL.md` con frontmatter, setup peer/alias, entry side-effect di sola verifica, API di configurazione e paginazione, esempio TS con inserimento/rimozione di un'interruzione di riga, stampa browser e lifecycle React, unità e selezione delle pagine, ordine script-tag e tre Failure Mode Wrong/Correct (import dal package errato, indice della riga, indice del foglio). Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati contro l'entry pubblica costruita (typecheck exit 0), con self-import `@opensheets/spread-sheets-print` per risolvere il workspace locale. Fixture rimosso. Comportamenti coperti da `test/public-entry.test.ts` (namespace vuoto, PrintInfo, geometria prima/dopo rimozione del break, rifiuto indice foglio non valido) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza e warning host). Nessun test preesistente modificato, nessun test permanente aggiunto.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-print` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-print`, `npm test -w @opensheets/spread-sheets-print -- --maxWorkers=4` (prima e dopo: 2 file / 6 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-print` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 10.203 → 15.995 byte. Unico nuovo percorso `skills/spread-sheets-print/SKILL.md` (5.778 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 116 (preesistente, intatto), `test/public-entry.test.ts` 52, `lib/install.ts` 31, `lib/browser.ts` 23, `lib/main.ts` 16. Nuova skill 163 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 11 — spread-sheets-reportsheet-addon.
- [x] 11 — spread-sheets-reportsheet-addon (2026-12-04): pubblicata `skills/spread-sheets-reportsheet-addon/SKILL.md` con frontmatter, setup peer/alias, entry side-effect di sola verifica, API report/template, binding List da dati caricati, preview e paginazione, esempio TS di espansione e generazione pagine statiche, integrazione React, ordine script-tag e tre Failure Mode Wrong/Correct (import dal package errato, modalità non paginata, conteggi dei fogli). Conforme alla risposta supervisore 16:00: con `generatePageSheets(false)` i conteggi restano invariati rispetto alla baseline, non necessariamente zero; ripristino della pagina selezionata. Aggiunto solo `"skills"` a `files` del manifest; nessun cambio di runtime o firme.
  - Esempio completo e tre snippet Correct estratti dalla skill in un fixture TS temporaneo sotto `test/`, compilati contro l'entry pubblica costruita (typecheck exit 0), con self-import `@opensheets/spread-sheets-reportsheet-addon` per risolvere il workspace locale. Fixture rimosso. Comportamenti coperti da `test/public-entry.test.ts` (namespace vuoto, espansione, range/valori, paginazione, array vuoto in Preview, pagine statiche e conteggi invariati) e `test/addon.test.ts` (CJS/ESM/browser, idempotenza e warning host). Nessun test preesistente modificato, nessun test permanente aggiunto.
  - Gate seriali exit 0: `npm run build -w @opensheets/spread-sheets-reportsheet-addon` (prima e dopo), `npm run typecheck -w @opensheets/spread-sheets-reportsheet-addon`, `npm test -w @opensheets/spread-sheets-reportsheet-addon -- --maxWorkers=4` (prima e dopo: 2 file / 5 test verdi), `npm run lint`.
  - `npm pack --dry-run --json -w @opensheets/spread-sheets-reportsheet-addon` prima/dopo exit 0: 9 → 10 file, dimensione unpacked 11.257 → 17.906 byte. Unico nuovo percorso `skills/spread-sheets-reportsheet-addon/SKILL.md` (6.635 byte); manifest modificato solo in files (+14 byte), gli altri otto file identici per percorso, dimensione, modalità e SHA-256. Nessun altro contenuto pubblicato modificato.
  - File maggiori (wc -l, lib/test): `test/addon.test.ts` 96, `test/public-entry.test.ts` 55, `lib/install.ts` 32, `lib/browser.ts` 23, `lib/main.ts` 19. Nuova skill 171 righe di documentazione; nessun nuovo file di codice.
  - Prossima tranche: 12 — spread-sheets-resources-it.
- [ ] 12–15 — restanti workspace nell'ordine STD-11.

## Richieste al supervisore

- [ ] STD-11 — `packages/compat/scripts/generate.ts` genera `packages/spread-sheets-react/lib/props.ts` senza commenti; per rispettare il vincolo precedente di non modificarlo manualmente, i JSDoc originali di SpreadSheetsProp, WorksheetProp, ColumnProp e IEventTypeObj sono sul barrel, ma non compaiono nei tipi bundlati. Richiesta: integrare nel generatore i quattro commenti originali già presenti in `packages/spread-sheets-react/lib/main.tsx` sulle rispettive dichiarazioni, senza modificare le firme né leggere commenti del fornitore; verificare build e conformità, quindi segnare risolta. Il resto della tranche è concluso. Risposta del 2026-12-04 16:00: autorizzata la modifica dei soli quattro commenti nel generatore, diff dei tipi vuoto e test compat/wrapper verdi. Da eseguire dal supervisore: il perimetro esplicito della sessione vieta modifiche a packages/compat; non segnata risolta finché la modifica non è applicata.

- [x] STD-11 — barcode (risolta 2026-12-04, risposta 14:25): valutare nel core il comportamento delle formule con riferimento a una cella singola (evidenza tranche 04: payload ignorato o #VALUE! dopo registrazione ESM). La correzione del calcolo non compete a docs2; indicare se riprendere la tranche dopo un fix separato o documentare il limite con esempi di soli letterali. Nessuna correzione del core o dei test esistenti eseguita. Risposta applicata nella ripresa 04: esempi letterali verificati, limite nel README e riproduzione in docs2-status.md; fix separato dal supervisore. Da richiamare nella skill AGT-02.


- [x] STD-11 — pivot-addon (risolta 2026-12-04, risposta 16:00): autorizzare una ripresa che documenti la geometria effettiva dell'ancora e del contenuto (una riga riservata sopra il contenuto anche senza filtri quando l'ancora è 0), con esempio e nuovo test che usano `getRange().content` o un'ancora dalla riga 1, senza cambi al core né ai test preesistenti. Evidenza e riproduzione nella tranche 09; il primo tentativo è stato ripristinato come richiesto, senza adattare l'asserzione fallita. Risposta applicata nella ripresa 09: test nuovo sul range effettivo, Behaviour notes e nota STATUS; nessun cambio al core.


- [x] STD-11 — reportsheet-addon (risolta 2026-12-04, risposta 16:00): autorizzare una ripresa con esempio verificato di espansione e paginazione e un nuovo test che controlli che `generatePageSheets(false)` non aumenti i conteggi rispetto al pre-generazione (entrambi osservati a 1 per il solo report tab), anziché assumere che `getSheetCount()` escluda il report. Nessuna correzione del core richiesta; mantenere intatte le verifiche su valori, geometria e pagine, senza adattare test preesistenti. L'intero tentativo fallito è stato ripristinato come richiesto. Risposta applicata nella ripresa 11: esempio e test nuovo verificati, confronto dei conteggi precedenti, valori e geometria conservati.
