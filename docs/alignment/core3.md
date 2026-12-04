# Allineamento – traccia core3

Branch: `align/core3` (base cfe0250; working tree iniziale pulito).
Regole B1/B7: una tranche per sessione, API e comportamento invariati, punti di import originari mantenuti.
Perimetro: data, report, tablesheet e soli file P–Z indicati dal supervisore.

- [~] STD-07 – Suddivisione file monolitici
- [ ] STD-09 – Stile TypeScript (dopo STD-07)

## Tranche STD-07

- [x] 1 – stampa: modello, paginazione, disegno delle pagine e documento browser (`print.ts`, `print-doc.ts`, 1.971 righe iniziali). Separare le responsabilità in `lib/print/`, mantenere gli export e le classi originali nei punti di import; delegare la geometria e le operazioni interne. Nessuna modifica ai test, API o configurazioni. Baseline verificata nella traccia core: core 6.768 test/256 file + 1 skip preesistente, Designer 1.106/125, compat 255/4.


  - Esito: 2 moduli originari ridotti ad aggregatori (22 e 39 righe), 40 moduli interni estratti (42 file sorgente, 2.170 righe finali). Separati formati carta e opzioni, gestione dell'area e del contenuto, suddivisione per assi e modelli pagina, layout della stampa, disegno dei bordi, celle e overflow, intestazioni, immagini, documento browser, cache print-line e hook di preview. Tutti i moduli estratti ≤88 righe tranne `print/print-info.ts` (287 righe), eccezione motivata nel registro dedicato: mantiene i membri e lo stato privato della classe; delega coercizione, geometria, serializzazione e lettura area.
  - Evidenza AST prima/dopo rispetto a HEAD iniziale: 26 export di `print.ts` e 18 di `print-doc.ts` identici per nome; firme e ordine dei membri di PaperSize (16), PrintInfo (61), SheetPageInfo (16), WorksheetPaginator (17), WorkbookPaginator (8) invariati. Ordine dei passaggi di disegno mantenuto; nessuna modifica ai percorsi caldi del renderer a schermo, nessuna nuova allocazione per cella di strutture dati. Nessuna modifica al barrel pubblico, configurazioni o test (nemmeno import), nessuna voce di changelog necessaria (nessun cambiamento visibile al consumer).
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @opensheets/spread-sheets`: exit 0.
    - `npm run typecheck -w @opensheets/spread-sheets`: exit 0 (corretto durante l'estrazione il tipo dell'accessor sovraccarico `printInfo()`).
    - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6.768 test → 256 file/6.768 test passati; 1 file/test skip preesistente invariato.
    - `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1.106 test → 125 file/1.106 test passati.
    - `npm test -w @opensheets/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @opensheets/spread-sheets -- --maxWorkers=4 test/performance.test.ts test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 4 file/39 test passati.
    - `git diff --check`: exit 0. Nessun retry dei test, nessun server avviato.
  - Prossima sessione: continuare STD-07 con un altro gruppo coerente (ad esempio report), senza anticipare STD-09. Nessuna richiesta nuova al supervisore.

## Inventario STD-07 (wc -l, perimetro core3)

| File (relativo a lib/) | Righe | Stato |
|---|---:|---|
| `data/index.ts` | 1221 | da fare |
| `print-doc.ts` | 39 | diviso |
| `print.ts` | 22 | diviso |
| `print/print-info.ts` | 287 | eccezione motivata |
| `range.ts` | 563 | da fare |
| `rendering-draw.ts` | 1062 | da fare |
| `rendering-geometry.ts` | 210 | da fare |
| `rendering-tabs.ts` | 678 | da fare |
| `rendering.ts` | 747 | da fare |
| `report/axes.ts` | 359 | da fare |
| `report/changes.ts` | 279 | da fare |
| `report/report.ts` | 1031 | da fare |
| `search.ts` | 277 | da fare |
| `serialization.ts` | 498 | da fare |
| `sheet-cells.ts` | 1177 | da fare |
| `sheet-common.ts` | 167 | da fare |
| `sheet-layout.ts` | 307 | da fare |
| `sheet-print.ts` | 256 | da fare |
| `sheet-selection.ts` | 287 | da fare |
| `sheet-serialization.ts` | 793 | da fare |
| `sheet-shared-formulas.ts` | 101 | da fare |
| `sheet-shifts.ts` | 868 | da fare |
| `sheet-state.ts` | 404 | da fare |
| `structures.ts` | 654 | da fare |
| `tablesheet/index.ts` | 834 | da fare |
| `tablesheet/panel.ts` | 684 | da fare |
| `tablesheet/rendering.ts` | 269 | da fare |
| `threaded-comments.ts` | 658 | da fare |
| `touch.ts` | 402 | da fare |
| `transactions.ts` | 158 | da fare |
| `workbook.ts` | 1654 | da fare |
| `worksheet.ts` | 1467 | da fare |

## Richieste al supervisore

Nessuna richiesta pendente. Risposta 2026-12-04 03:15 (ripartizione core3 e mantenimento punti di import): risolta quanto alla definizione del perimetro; applicata alla tranche 1.
