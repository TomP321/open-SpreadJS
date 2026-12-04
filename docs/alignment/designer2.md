# Traccia designer2 — Fase 5

Ramo `align/designer2`, base `bdcaef4`, working tree iniziale pulito.
Perimetro: risposta del supervisore del 2026-12-04 03:10 (commands e 22 file radice indicati); nessuna modifica a UI o barrel pubblico. Applico B7: refactor meccanico, moduli originali aggregatori, nessuna modifica di contratto, test invariati. Registro separato dalle altre tracce.

## STD-07 — [~] suddivisione
- [x] Tranche 1: comandi foglio, stili, clipboard, data tools e gallery cell styles (`style-actions.ts`, `sheet-actions.ts`, `clipboard-actions.ts`, `data-actions.ts`, `cell-styles.ts`: 1.848 righe). Estratti 47 moduli (max 98 righe) per responsabilità; i cinque file originali sono ora aggregatori espliciti. Separati font, formati, bordi, merge, tab del Format Cells, azioni foglio, paste e stili, data tools, template e gallery stili. Ordine delle operazioni invariato; 82 nomi di export dei cinque aggregatori confrontati prima/dopo, nessuna differenza. Nessuna modifica UI, API, test o gate; nessuna voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 2: dispatcher dei comandi Home/File e Insert, modelli inserimento e catalogo dimensioni shape (`commands/actions.ts`, `commands/insert.ts`, `commands/insert-shape-aspect.ts`: 1.948 righe trattate). Estratti 52 moduli (max 85 righe) per famiglie di azioni, abilitazione/undo, selezione e range, gallery, shape, sparkline, chart e barcode; aggregatori originali di 11 e 20 righe. I dispatcher chiamano le famiglie nell'ordine originale: un simbolo interno distingue un comando non gestito da un ritorno `void` o `false`; nessuna nuova lettura del modello e nessuna modifica ai blocchi dei comandi. Confronto AST prima/dopo: identici e nello stesso ordine 349 + 14 rami `case`; 58 dichiarazioni top-level non dispatcher identiche (salvo export interni); 26 + 33 nomi di export invariati. Il catalogo `insert-shape-aspect.ts` rimane intatto (soli dati, eccezione B7 documentata). Nessuna modifica UI, API, test o gate; nessuna voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 3: registro dei comandi (`commands/index.ts`, 2.169 righe trattate). Estratti 43 moduli in `commands/registry/` (max 100 righe): cataloghi per responsabilità, set di contratto, espansione gallery; il modulo originale di 57 righe compone le specifiche e conserva i punti di import. Font e categorie delle funzioni sono passati alle factory dal punto di inizializzazione originale, evitando nuove dipendenze cicliche con config. Confronto AST prima/dopo: 312 + 167 elementi dei cataloghi identici e nello stesso ordine (salvo indentazione dei blocchi spostati); quattro set e sette cicli top-level invariati. Verifica isolata con input rappresentativi e sovrapposizione di specifiche: 564 chiavi e valori, ordine di registrazione, sei export e contenuto dei quattro set identici. Nessuna modifica UI, API, test o gate; nessuna voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 4: menu contestuali e comandi delle tab contestuali (`context-menu-items.ts`, `context-menu-registry.ts`, `contextual-actions.ts`, `contextual-ribbon.ts`: 2.094 righe). Estratti 47 moduli per contesto (intestazioni, angolo, celle, commenti, chart), registro, selezione, modelli tabella/chart/sparkline, comandi e cataloghi ribbon; i moduli originali preservano i punti di import. Max 93 righe di codice nei nuovi moduli, salvo il catalogo di soli dati `context-menu-registry/entries.ts` (144 righe, eccezione B7). Confronto AST: nessuna differenza negli export dei quattro moduli; identiche le dichiarazioni spostate, le 45 istruzioni dei quattro contesti (commenti inclusi), le 7 istruzioni di inizializzazione del menu, i 35 rami del dispatcher e le 106 specifiche dei comandi, nello stesso ordine. Nessuna modifica UI, API, test o gate; nessuna voce di changelog (refactor interno).
  - Baseline verificata al commit precedente `d8818b0`: 125 file / 1.106 test. Esecuzione avviata prima dell'estrazione e conclusa durante il lavoro: exit 0, stessi conteggi.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 5: bridge tipizzato verso il core e modelli dei dati, nomi definiti e impostazioni stampa (`core-internals.ts`, `data-engine.ts`, `defined-names.ts`, `page-setup.ts`: 1.846 righe). Estratti 44 moduli (max 97 righe) per responsabilità: contratti e viste tipizzate per dominio, regione/sort/duplicati, separazione e conversione campi, subtotali e outline, nomi definiti, lettura/scrittura draft e indirizzi di stampa. I quattro aggregatori conservano i punti di import; la registrazione barcode resta nel primo modulo caricato del bridge. Confronto AST: 176 dichiarazioni/istruzioni top-level identiche (salvo export interni), inclusi i commenti interni; tutti i 146 nomi esportati dai moduli originali invariati. Nessuna modifica UI, API, test o gate; nessuna nuova eccezione né voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 6: operazioni su oggetti grafici e chart, stili personalizzati e regole di formattazione condizionale (`designer-shapes.ts`, `designer-custom-styles.ts`, `designer-conditional-formatting.ts`: 1.605 righe). Estratti 45 moduli (max 94 righe) per responsabilità: disegno e immagini, chart e riferimenti, allineamento e snap, stili di tabella e pivot, stati delle celle, draft e manager delle regole, applicazione delle regole e round-trip Format Cells. I tre aggregatori conservano i punti di import. Confronto AST: 110 dichiarazioni originali identiche salvo export interni e l'estrazione meccanica del ramo delle regole basate sui valori (ricomposto, il corpo di `applyConditionalRule` è identico); 68 nomi esportati invariati, incluse le due riesportazioni di tipi. Nessuna modifica UI, API, test o gate; nessuna nuova eccezione né voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 7: contratti interni del Designer, operazioni file, sottoscrizioni workbook, bridge undo e Find/Replace (`designer-api.ts`, `designer-file.ts`, `designer-events.ts`, `designer-undo.ts`, `find.ts`: 1.641 righe). Estratti 44 moduli (max 80 righe) per responsabilità: contratti di stato e comandi, I/O e download, eventi per dominio, registro undo e commit formula, ricerca e sostituzione. I moduli originali conservano i punti di import; le overload di showMessageBox rimangono dichiarate su DesignerApi per conservare la precedenza rispetto a IDesignerCommandContext. Il controller Find/Replace conserva la classe, i membri privati e il cursore, delegando i blocchi estratti. Confronto AST: tutti i 247 membri di DesignerApi e le 21 dichiarazioni di contratto rimanenti identici; 28 dichiarazioni di file/undo e 28 istruzioni di binding eventi identiche e nello stesso ordine; gli 11 membri della classe Find/Replace conservati (corpi identici salvo il passaggio delle dipendenze estratte). Tutti i 42 nomi esportati dai cinque moduli originali invariati. Nessuna modifica UI, API, test o gate; nessuna nuova eccezione né voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design, nessun errore TS); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 8: routing dei comandi e stato dei controlli, ricerca comandi e risoluzione name box (`designer-commands.ts`, `designer-state.ts`: 1.582 righe). Estratti 49 moduli (max 88 righe) per responsabilità: esecuzione e fallback, focus, contratto dei comandi, famiglie di dialoghi e azioni, calcolo dello stato per dominio, ricerca e riferimenti. I due aggregatori conservano i punti di import (8 e 13 righe). I dispatcher invocano le famiglie nell’ordine originale, interrompendosi al primo comando gestito; nello stato vengono passati i valori già letti, senza ulteriori accessi al modello. Confronto AST: tutti i 217 + 115 rami `case` identici (commenti inclusi) e nello stesso ordine; 6 + 10 dichiarazioni non dispatcher identiche salvo export interni, tutti i 4 + 9 nomi esportati invariati. Nessuna modifica UI, API, test o gate; nessuna nuova eccezione né voce di changelog (refactor interno).
  - Baseline: `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → exit 0, 125 file / 1.106 test.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design, nessun errore TS); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [x] Tranche 9: modello pivot e comandi/configurazione ribbon pivot (`pivot-designer.ts`, `pivot-ribbon.ts`: 1.828 righe). Estratti 46 moduli (max 88 righe) per responsabilità: selezione, riferimenti, comandi, mutazioni del modello, impostazioni, raggruppamento, campi e item calcolati, stato, cataloghi e gruppi ribbon. I due aggregatori conservano i punti di import (65 e 13 righe); il dispatcher mantiene l'ordine originale e distingue il comando non gestito (`undefined`) da un risultato booleano. Confronto AST: 72 + 7 dichiarazioni non ricomposte identiche salvo export interni; tutti i 67 rami `case`, le 55 specifiche ribbon e gli 8 gruppi Analyze identici e nello stesso ordine; tutti i 54 + 2 nomi esportati invariati. Nessuna modifica UI, API, test o gate; nessuna nuova eccezione né voce di changelog (refactor interno).
  - Baseline verificata al commit precedente `8862db9`: 125 file / 1.106 test. Esecuzione avviata prima dell'estrazione e conclusa durante il lavoro: exit 0, stessi conteggi.
  - Gate sequenziali dopo il refactor: `npm run build -w @opensheets/spread-sheets-designer` → 0 (warning bundler sulle direttive di Ant Design, nessun errore TS); `npm run typecheck -w @opensheets/spread-sheets-designer` → 0; `npm test -w @opensheets/spread-sheets-designer -- --maxWorkers=4` → 0, 125 file / 1.106 test (conteggi identici); `npm run lint` → 0. Nessun test modificato, core non toccato.
- [ ] Tranche successive: altri file radice del perimetro.

### Inventario STD-07 (wc -l, >100 righe)
Percorsi relativi a `packages/spread-sheets-designer/lib/`.

| File | Righe iniziali | Righe attuali (wc -l) | Stato |
| --- | ---: | ---: | --- |
| `commands/actions.ts` | 953 | 11 | diviso |
| `commands/cell-styles.ts` | 234 | 6 | diviso |
| `commands/clipboard-actions.ts` | 264 | 6 | diviso |
| `commands/data-actions.ts` | 240 | 6 | diviso |
| `commands/index.ts` | 2169 | 57 | diviso |
| `commands/insert-shape-aspect.ts` | 194 | 194 | eccezione motivata |
| `commands/insert.ts` | 801 | 20 | diviso |
| `commands/sheet-actions.ts` | 454 | 12 | diviso |
| `commands/style-actions.ts` | 656 | 13 | diviso |
| `context-menu-items.ts` | 494 | 14 | diviso |
| `context-menu-registry.ts` | 178 | 37 | diviso |
| `context-menu-registry/entries.ts` | — | 144 | eccezione motivata |
| `contextual-actions.ts` | 992 | 41 | diviso |
| `contextual-ribbon.ts` | 430 | 31 | diviso |
| `core-internals.ts` | 706 | 49 | diviso |
| `data-engine.ts` | 653 | 18 | diviso |
| `defined-names.ts` | 161 | 6 | diviso |
| `designer-api.ts` | 513 | 47 | diviso |
| `designer-commands.ts` | 909 | 8 | diviso |
| `designer-conditional-formatting.ts` | 557 | 24 | diviso |
| `designer-custom-styles.ts` | 386 | 18 | diviso |
| `designer-events.ts` | 256 | 41 | diviso |
| `designer-file.ts` | 388 | 21 | diviso |
| `designer-shapes.ts` | 662 | 19 | diviso |
| `designer-state.ts` | 673 | 13 | diviso |
| `designer-undo.ts` | 237 | 10 | diviso |
| `find.ts` | 247 | 86 | diviso |
| `function-library.ts` | 575 | 575 | da fare |
| `page-setup.ts` | 326 | 14 | diviso |
| `pivot-designer.ts` | 1266 | 65 | diviso |
| `pivot-ribbon.ts` | 562 | 13 | diviso |
| `settings-model.ts` | 579 | 579 | da fare |

Riepilogo: 28 divisi, 2 eccezioni motivate, 2 da fare. Controllo wc -l: tutti i moduli di codice estratti sono entro le 100 righe; entrambi i cataloghi esentati superano la soglia.

## STD-09 — [ ] stile TypeScript
Dopo STD-07 sugli stessi file.

## Richieste al supervisore
Nessuna.
