# Traccia docsB — ripasso italiano del core

Branch: `align/docsB`. Perimetro vincolante (risposta supervisore 2026-12-05 01:55): aree STD-11 12–18 di `docs/alignment/docs.md`. Solo JSDoc originali, comprese le mappe documentali; nei test documentali esclusivamente traduzione delle attese letterali. Nessun cambio di firma, tipo o comportamento.

## STD-11

- [x] Ripasso aree 12–14 — enum Shapes e ImageLayout, ricerca/riempimento/auto-merge, controlli DOM e Touch. Per individuare esattamente i commenti, riferimento ai diff delle tranche originali `f316f769`, `4ce9f9d9`, `7190b0ca`; nei file condivisi si interviene solo sui JSDoc di queste aree. Baseline integrata da `docs/alignment/docs.md`: core 315 file/6.877 test passati + 1 skip preesistente, Designer 202/1.451, compat 4/255. Nessun cambio al contratto.
  - Esito: tradotti i JSDoc dei 54 simboli pubblici e dei membri documentati nelle tre tranche; mantenuti esempi, indici, vincoli e limiti di implementazione. Tag tipizzati per i lookup DOM. 17 sorgenti (14 di libreria e 3 mappe del contratto): AST senza commenti identico e diff delle righe non di commento vuoto. Nei tre test documentali tradotte soltanto sette attese testuali (vedi `docsB-test-ledger.md`); asserzioni e conteggi invariati. Nessuna modifica alle altre aree, nessuna nuova eccezione dimensionale: FormulaEditor già esentato (172 → 173 righe); catalogo enum invariato.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @opensheets/spread-sheets`: exit 0.
    - `npm run typecheck -w @opensheets/spread-sheets`: exit 0.
    - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test prima e dopo.
    - `npm test -w @opensheets/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato rispetto alla baseline).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, cataloghi di dati esclusi; verificati con wc -l): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.

- [x] Ripasso aree 15–17 — slicer, GC.Data, TableSheet. Perimetro delimitato dai diff delle tranche originali `55c2c1b6`, `b5fd87f1`, `42776d2e`; nei file condivisi tradotti solo i JSDoc introdotti da queste tranche.
  - Esito: tradotti i JSDoc di tutti i 33 simboli pubblici (18 + 6 + 9) e dei relativi membri documentati, comprese le tre mappe del contratto. Conservati esempi, limiti, coordinate, lifecycle e vincoli. Nei 23 sorgenti (20 di libreria e 3 mappe) AST senza commenti identico e diff delle righe non di commento vuoto; in 3 test documentali tradotte esclusivamente 9 attese letterali (vedi `docsB-test-ledger.md`). Nessuna nuova eccezione dimensionale, conteggio righe sorgente invariato.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @opensheets/spread-sheets`: exit 0.
    - `npm run typecheck -w @opensheets/spread-sheets`: exit 0.
    - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test prima e dopo.
    - `npm test -w @opensheets/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, cataloghi di dati esclusi; verificati con wc -l): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518.
- [x] Ripasso area 18 — classi Pivot (ultima tranche). Perimetro delimitato dal diff originale `a62540cd`: 26 moduli di libreria, mappa documentale e sole attese letterali del test documentale. Baseline integrata invariata (core 315/6.877 + 1 skip, Designer 202/1.451, compat 4/255). Nessuna modifica agli enum Pivot (area 19).
  - Esito: tradotti i JSDoc delle 10 classi pubbliche e dei relativi membri documentati, inclusa la mappa del contratto; conservati esempi, coordinate, lifecycle, effetti sul foglio e limiti effettivi. Nei 27 sorgenti AST senza commenti, righe non di commento e conteggio righe identici a HEAD. Nel test documentale tradotte soltanto tre attese letterali (vedi `docsB-test-ledger.md`); conteggi e asserzioni invariati. Nessuna nuova eccezione dimensionale.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @opensheets/spread-sheets`: exit 0.
    - `npm run typecheck -w @opensheets/spread-sheets`: exit 0.
    - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4`: exit 0; 315 file/6.877 test prima e dopo, 1 file/test skip preesistente invariato; performance incluse.
    - `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4`: exit 0; 202 file/1.451 test prima e dopo.
    - `npm test -w @opensheets/compat -- --maxWorkers=4`: exit 0; 4 file/255 test prima e dopo.
    - `npm run lint`: exit 0.
    - `npm run coverage:api`: exit 0; classi 207/207, metodi 1.796/1.796, enum 252/252, dichiarazioni 1.369/1.369 (100% invariato).
    - `git diff --check`: exit 0. Nessun retry, nessun server avviato.
  - File maggiori di codice rimasti (eccezioni STD-07, cataloghi di dati esclusi; verificati con wc -l): worksheet.ts 1.471, workbook.ts 885, tablesheet/index.ts 591, rendering.ts 522, features/table-model.ts 518. Tra i file di questa tranche pivot/manager.ts 108, features/slicers/pivot-bound-slicer.ts 168, invariati.

STATO: TRACCIA COMPLETATA

## Richieste al supervisore

- Nessuna aperta. Risposta 01:55: risolta — perimetro 12–18 completato e autorizzazione limitata sulle attese documentali rispettata.
