# Traccia docs — core

Branch `align/docs`, perimetro esclusivo `packages/spread-sheets` (risposta supervisore 2026-12-04 13:20). B11: documentazione originale, nessuna modifica al contratto né ai test esistenti; le altre librerie spettano a docs2.

## STD-11
- [x] Tranche 1 — ingresso nel core: README, export del barrel, Workbook/Worksheet/CellRange e primitive del modello (Style, Range, LineBorder, Point, Rect, NameInfo). Documentare i vincoli e i limiti reali; verificare l'uso degli export e la trasmissione dei JSDoc alle dichiarazioni senza cambiare i tipi. Baseline consolidata delle tracce core: 256 file/6.768 test passati + 1 skip preesistente; Designer 125/1.106; compat 4/255. Nessuna modifica di comportamento.
  - Esito: README con setup senza peer, esempio valore/formula, API principali e migrazione named import; JSDoc dei 7 simboli del barrel e 9 classi del modello, inclusi vincoli e opzioni non implementate. 12 moduli di libreria modificati soltanto nei commenti (confronto AST senza commenti identico); nessuna nuova eccezione dimensionale. Propagazione documentale nelle dichiarazioni pubblicate senza modifica delle firme; 2 nuovi file di test (5 test). Eccezioni e ledger nei rispettivi registri della traccia.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @opensheets/spread-sheets`: exit 0.
    - `npm run typecheck -w @opensheets/spread-sheets`: exit 0.
    - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4`: exit 0; 256 file/6.768 test → 258 file/6.773 test passati, 1 file/test skip preesistente immutato, inclusi i test di performance.
    - `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4`: exit 0; 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @opensheets/compat -- --maxWorkers=4`: exit 0; 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0 prima e dopo, classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato). Report di root invariato.
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato. Nessun test esistente modificato.
  - File maggiori di codice rimasti (eccezioni STD-07): worksheet.ts 1.457, workbook.ts 879, tablesheet/index.ts 535, rendering.ts 522; file di dati generati esclusi.
- [ ] Tranche successive: inventario namespace residuo (classi/enum/funzioni, membri parziali); documentazione per aree e coperture, completare la verifica B11.

### Inventario export documentati e test associati

Percorsi dei test relativi a `packages/spread-sheets/test/`.

| Export pubblico | Test che lo esercita |
| --- | --- |
| `GC` | `model.test.ts`, `distribution.test.ts`, `public-entry.test.ts` |
| `Spread` | `model.test.ts`, `distribution.test.ts`, `public-entry.test.ts` |
| `Data` | `data-manager.test.ts`, `public-entry.test.ts` |
| `Pivot` | `public-entry.test.ts` (identità con GC.Pivot e Spread.Pivot); `pivot.test.ts` (comportamento del namespace condiviso) |
| `designerSerializationMode` | `public-entry.test.ts` |
| `userColor` | `public-entry.test.ts` |
| `blocksToText` | `public-entry.test.ts` |
| `GC.Spread.Sheets.Workbook` | `model.test.ts`, `task105-workbook.test.ts`, `serialization.test.ts`, `public-entry.test.ts` |
| `GC.Spread.Sheets.Worksheet` | `model.test.ts`, `worksheet.test.ts`, `task105-worksheet.test.ts`, `public-entry.test.ts` |
| `GC.Spread.Sheets.CellRange` | `range.test.ts`, `task105-cellrange-style.test.ts` |
| `GC.Spread.Sheets.Style` | `range.test.ts`, `task105-cellrange-style.test.ts` |
| `GC.Spread.Sheets.Range` | `range.test.ts` |
| `GC.Spread.Sheets.LineBorder` | `range.test.ts`, `task157-lineborder.test.ts` |
| `GC.Spread.Sheets.Point` | `range.test.ts` |
| `GC.Spread.Sheets.Rect` | `range.test.ts` |
| `GC.Spread.Sheets.NameInfo` | `names.test.ts` (istanza creata tramite addCustomName/getCustomName, lettura, aggiornamento e rinomina) |

Per le dichiarazioni pubblicate: `scripts/contract-docs.ts` estrae solo i JSDoc scritti sulle classi della nostra implementazione, con una mappa classe → sorgente, e li inserisce nel contratto già privato dei commenti in `scripts/finalize.ts`. Applicato a nove classi del modello in ESM e CJS. Il test `contract-docs.test.ts` controlla la selezione per namespace e l'identità della sintassi priva di commenti. Verifica sul prodotto di build: 9 JSDoc di classe per ciascuno di `.d.ts` e `.d.cts`; confronto AST con il contratto generato senza commenti identico. Per le prossime tranche aggiungere mappe per le aree residue e combinarle con quella del modello, senza attingere a commenti esterni.

## AGT-02
- [ ] Skill consumer del core e pack (dopo STD-11).

## Richieste al supervisore
Nessuna richiesta pendente. Risposte 13:00 e 13:20: risolte quanto a criteri B11 e perimetro esclusivo del core; applicate dalla tranche 1.
