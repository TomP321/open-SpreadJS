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
- [ ] 04 — spread-sheets-barcode
- [ ] 05 — spread-sheets-charts
- [ ] 06 — spread-sheets-ganttsheet
- [ ] 07 — spread-sheets-languagepackages
- [ ] 08 — spread-sheets-pdf
- [ ] 09 — spread-sheets-pivot-addon
- [ ] 10 — spread-sheets-print
- [ ] 11 — spread-sheets-reportsheet-addon
- [ ] 12 — spread-sheets-resources-it
- [ ] 13 — spread-sheets-shapes
- [ ] 14 — spread-sheets-slicers
- [ ] 15 — spread-sheets-tablesheet

## AGT-02
- [ ] Tutti i 15 workspace sopra elencati (dopo STD-11).

## Richieste al supervisore

- [ ] STD-11 — `packages/compat/scripts/generate.ts` genera `packages/spread-sheets-react/lib/props.ts` senza commenti; per rispettare il vincolo precedente di non modificarlo manualmente, i JSDoc originali di SpreadSheetsProp, WorksheetProp, ColumnProp e IEventTypeObj sono sul barrel, ma non compaiono nei tipi bundlati. Richiesta: integrare nel generatore i quattro commenti originali già presenti in `packages/spread-sheets-react/lib/main.tsx` sulle rispettive dichiarazioni, senza modificare le firme né leggere commenti del fornitore; verificare build e conformità, quindi segnare risolta. Il resto della tranche è concluso.
