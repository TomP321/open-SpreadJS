# Allineamento – traccia core

Branch: `align/core` (base ec36e81, working tree iniziale pulito).
Regole: B1/B7, una tranche per sessione; solo refactor interno, API e ordine di registrazione invariati.

- [x] STD-07 – Suddivisione file monolitici (tranche 1–17; nessun file da fare nel perimetro core)
- [x] STD-09 – Stile TypeScript (tranche 1–13; tutti gli 875 moduli del perimetro revisionati)

## Tranche STD-07

- [x] 1 – funzioni calc date, testo e finanza (`calc/functions/{date,text,financial,financial-extra}.ts`, 2.098 righe iniziali). Estrarre helper per responsabilità e gruppi contigui di definizioni; mantenere i moduli originali come punti di import, ordine e identità delle definizioni registrate. Nessun cambio API, test o configurazione. La baseline verificata del supervisore (STD-03, base ec36e81) è core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 4 moduli originali mantenuti come aggregatori e 46 moduli interni estratti (50 file sorgente, 2.343 righe finali, massimo 89 righe). Le funzioni sono raggruppate per conversioni, calendario e giorni lavorativi, operazioni e formati testo, rendite, flussi, interessi, ammortamenti, cedole, obbligazioni e sconti. Nessun nuovo export nel barrel pubblico, nessun cambio di firma.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche, 25/30/27/28 definizioni rispettivamente di date/testo/finanza/finanza extra (110 in totale) identiche e nello stesso ordine; 70 dichiarazioni helper identiche salvo l'aggiunta di `export` interno. Nessuna asserzione di test, soglia o percorso di import dei test modificato, nessuna nuova eccezione.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry di test necessario; nessun server avviato. Conteggi prima da STD-03, dopo dalle suite di questa tranche.
  - Prossima sessione: continuare STD-07 sui gruppi rimanenti prima di STD-09.

- [x] 2 – funzioni calc matematiche, statistiche e speciali (`calc/functions/{math,stat,stat-extra,special}.ts`, 3.105 righe iniziali). Estrarre gruppi contigui di definizioni e helper per responsabilità (aritmetica, matrici, aggregati, statistica descrittiva, regressione, distribuzioni e funzioni speciali). Conservare ordine/identità delle registrazioni, export originali e corpo delle dichiarazioni; nessuna modifica a test, barrel pubblico o configurazioni. Baseline dalla tranche 1: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 4 moduli originali mantenuti come aggregatori e 75 moduli interni estratti (79 file sorgente, 3.551 righe finali, massimo 92 righe). Raggruppati aggregati e criteri, matrici, arrotondamenti e conversioni, statistica descrittiva, regressione, distribuzioni e relative funzioni speciali. Nessun nuovo export nel barrel pubblico e nessun cambio di firma.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche, 80/106/45 definizioni rispettivamente di math/stat/stat-extra (231 in totale) identiche e nello stesso ordine; 35/31/16/25 dichiarazioni helper (107 in totale) identiche salvo l'aggiunta di `export` interno. Nessuna modifica a test, percorsi di import dei test, soglie, configurazioni; nessun cambiamento visibile al consumer (nessuna voce di changelog necessaria), nessuna nuova eccezione.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato. Conteggi prima dalla tranche 1, dopo dalle suite di questa tranche.
  - Prossima sessione: continuare STD-07 sui gruppi rimanenti prima di STD-09. Nessuna richiesta nuova al supervisore.

- [x] 3 – funzioni calc ad array dinamici, ingegneristiche, logiche, di ricerca, database, testo extra e tabelle interne (`calc/functions/{dynamic,engineering,logical,lookup,database,text-extra,table-internal}.ts`, 3.524 righe iniziali). Estrarre gruppi contigui per responsabilità e helper, mantenendo ordine, corpi delle definizioni, import originari ed export pubblici. Isolare il catalogo statico delle unità di misura come eccezione B7. Baseline dalla tranche 2: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 7 moduli originari mantenuti come punti di ingresso e 71 nuovi moduli interni (78 file sorgente, 3.921 righe finali; massimo 90 righe di codice per modulo). Raggruppati ordinamento, selezione e trasformazioni di array, lambda, conversioni e numeri complessi, predicati e controllo logico, riferimenti e ricerca, criteri di database, testo/locale e funzioni report/table. Il catalogo statico `engineering-unit-data.ts` (171 righe) è isolato e motivato nel registro delle eccezioni B7.
  - Evidenza meccanica: AST confrontato con HEAD prima della tranche: 24/51/37/15/12/17/69 definizioni (225) identiche nello stesso ordine, 95 dichiarazioni helper identiche salvo `export` interno, nomi degli export dei sette moduli originari invariati. Nessun ciclo tra moduli estratti. Nessun nuovo export nel barrel, nessun cambio visibile al consumer, nessuna voce di changelog; test (anche percorsi di import), soglie e configurazioni invariati.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato. Conteggi prima dalla tranche 2, dopo dalle suite di questa tranche.
  - Prossima sessione: continuare STD-07 sui gruppi rimanenti (ad esempio motore calc: lexer/parser, cataloghi e valori), senza anticipare STD-09. Nessuna nuova richiesta al supervisore.

- [x] 4 – modello valori, AST, helper comuni e riferimenti strutturati del motore calc, cataloghi e localizzazione (`calc/{ast,values,engine-ast,engine-structured,function-catalog,italian-language-package,language-packages,sheet-name}.ts`, `calc/functions/common.ts`; 2.903 righe iniziali). Estrarre dichiarazioni contigue per responsabilità con ri-export dai punti di ingresso originali; isolare dati statici secondo B7, lasciare lexer/parser (classi) alla prossima tranche. Baseline tranche 3: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 8 moduli originari mantenuti come punti di ingresso, 37 moduli interni estratti (45 file sorgente, 2.393 righe finali, massimo 88 righe di codice per modulo); catalogo funzioni (613 righe) già composto da soli dati, lasciato invariato. Isolati i dati italiani (451 righe) e le modalità statiche di coercizione numerica (120 righe) dalle funzioni che li usano: tre nuove eccezioni B7 documentate. Raggruppati tipi AST e valori, errori e sentinelle, seriali data, numeri/testo, trasformazioni AST e conversione espressioni, riferimenti strutturati/validazione/dipendenze, criteri e coercizione, registrazione e costruzione dei package di lingua, quoting A1.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche, tutte le 139 dichiarazioni dei moduli estratti identiche (eccetto aggiunta di `export` interno); nomi degli export degli otto punti di ingresso immutati. Invariate identità delle classi, singleton e registry, nessun nuovo export nel barrel pubblico, nessun cambio visibile al consumer o voce di changelog; nessuna modifica ai test, soglie, configurazioni.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 al secondo tentativo. Il primo tentativo non risolveva il relativo `./language-package-types.ts` nel bundling dei tipi di internals; mantenuti i due tipi in `language-packages.ts` (file già incluso nella configurazione) ed estratti costruttore e registro senza modificare la configurazione.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 3, dopo dalle suite di questa tranche. Nessun server avviato.
  - Prossima sessione: continuare STD-07 dai moduli rimanenti del calc (lexer/parser, motore e valutatore); conservare identità delle classi e firma pubblica. Nessuna nuova richiesta al supervisore.

- [x] 5 – dipendenze, valutazione e introspezione del grafo calc, validazione nomi (`calc/{engine-deps,engine-eval,engine-introspect,custom-names}.ts`, 1.688 righe iniziali). Separare registrazione/indici, formula e spill, scansione cicli e raccolta precedenti per responsabilità; mantenere punti di import, tipi, cache e percorsi caldi invariati. Baseline tranche 4: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Decisione supervisore 2026-12-04 01:05 applicata (risolta): `features/`, `datacharts/`, `gantt/` e `pdf/` sono assegnati a core2; non modificare nemmeno gli import di quei file. `generated/` è dati generati, eccezione B7.

  - Esito: 4 moduli originari mantenuti come punti di import, 32 nuovi moduli interni (36 file sorgente, 1.805 righe finali, massimo 95 righe). Separati registrazione delle dipendenze, indici e query, invalidazione e ricostruzione del grafo, valutazione e spill, scansione Tarjan e iterazioni circolari, introspezione e normalizzazione dei nomi. Nessuna modifica a API, barrel pubblico, test o configurazioni, nessun file di core2 toccato, nessuna voce changelog necessaria.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche, 61 dichiarazioni originali identiche salvo `export` interno e l'estrazione dei due blocchi in `scanCycles` e `walkPrecedents` (ricomponendo i blocchi estratti il testo delle dichiarazioni coincide). Nomi degli export dei quattro moduli originali invariati; stessi aggiornamenti delle cache, stessi percorsi caldi e allocazioni del grafo. Unica nuova eccezione: enum generati, su decisione supervisore.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 4, dopo dalle suite di questa tranche. Nessun retry necessario; nessun server avviato.
  - Prossima sessione: proseguire STD-07 sui moduli calc residui, preservando identità delle classi e firma pubblica; 70 file da fare nel perimetro core, esclusi quelli assegnati a core2. Nessuna nuova richiesta al supervisore.

- [x] 6 – tokenizer e parser calc (`calc/{lexer,parser}.ts`, 1.606 righe iniziali). Separare scansione A1/R1C1, letterali e punteggiatura, parsing delle espressioni e degli argomenti, rendering e trasformazioni AST. Conservare classi, firme, stato e moduli di ingresso; delegare i blocchi tramite helper senza nuove allocazioni per token/nodo. Baseline tranche 5: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 2 punti di ingresso originari e 35 moduli interni (37 file sorgente, 1.803 righe finali; massimo 92 righe). Separati tipi/token, letterali, indirizzi A1/R1C1, punteggiatura, grammatica/precedenze, argomenti e costanti array, conversione riferimenti, rendering, localizzazione e visite/trasformazioni AST. Le classi conservano lo stato, i costruttori, l'ordine dei membri e le firme; i metodi privati estratti sono installati una sola volta sul prototipo con gli stessi descrittori, senza oggetti aggiuntivi per istanza o doppio dispatch. Nessun nuovo export nel barrel pubblico, nessun cambio visibile al consumer o voce di changelog; nessuna modifica ai test, soglie, configurazioni o file core2.
  - Evidenza meccanica: AST confrontato con HEAD prima della tranche: 62 dichiarazioni/membri identici salvo `export` interno, 19 corpi di metodo estratti identici e 2 corpi ricomposti (scan, scanR1C1) identici; firme e ordine dei membri invariati. Confronto dei due moduli compilati in memoria con esbuild: nomi degli export runtime, ordine/nomi/arità/descrittori dei metodi sul prototipo e chiavi delle istanze coincidono con HEAD.
  - La prima variante (metodi privati deleganti) aveva un sovraccosto nella hot path: build, typecheck, Designer, compat e lint verdi, ma benchmark di parsing su 100k formule (soglia effettiva <500 ms) a 529,6 ms e 522,1 ms nelle due suite core (6.767 test verdi + 1 fallito + 1 skip), 502,5 ms nella suite mirata e 513,2 ms in un rilancio isolato (gli altri due rilanci isolati erano verdi). Confronto esbuild in memoria con HEAD indicava costo delle deleghe; sostituite con l'installazione una tantum dei metodi estratti sul prototipo, senza modificare benchmark. Ripetuti tutti i gate sulla variante finale.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts`: exit 0, 1 file/3 test passati sulla variante finale prima dei gate.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 5, dopo dalle suite della variante finale; nessun server avviato.
  - Prossima sessione: continuare STD-07 sui moduli calc residui (engine, evaluate, api, functions-api); 68 file da fare nel perimetro core, esclusi quelli assegnati a core2. Nessuna nuova eccezione o richiesta al supervisore.

- [x] 7 – valutatore, coercioni e API calc (`calc/{evaluate,api,functions-api}.ts`, 1.696 righe iniziali). Estrarre tipi, coercioni, operazioni matriciali e scalari, metodi del valutatore e API di espressioni, range e funzioni custom; preservare classi, descrittori, cache e registro globale. Il motore `engine.ts` resta alla tranche successiva. Baseline tranche 6: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 3 moduli di ingresso preservati e 36 moduli interni estratti (39 file sorgente, 1.856 righe finali, massimo 100 righe). Separati contesto di valutazione, coercione, intersezione, operazioni matriciali e scalari, riferimenti e cache, dispatch AST, funzioni custom/lambda, argomenti lazy e registry; API di espressioni, goal seek, range e funzioni asincrone. I metodi del valutatore sono installati una sola volta sul prototipo, come nella tranche 6: stesso ordine, stato, descrittori e arità, senza deleghe o nuove allocazioni sui percorsi caldi. Il barrel pubblico resta invariato, nessun cambio visibile al consumer o voce changelog; nessuna modifica a test, soglie, configurazioni o file core2.
  - Evidenza meccanica: confronto AST con HEAD, 68 dichiarazioni identiche salvo aggiunta/rimozione di export interni; 19 corpi di metodo identici salvo annotazioni di tipo necessarie alla vista interna del valutatore e alias di import. Confronto esbuild in memoria HEAD/variante finale: stessi nomi degli export runtime dei tre moduli, chiavi/ordine/descrittori/arità dei prototipi, chiavi dell'istanza Evaluator, identità delle classi nei namespace e funzionamento del registry globale. Nessuna nuova eccezione.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 6, dopo dalla variante finale. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: proseguire STD-07 dal motore `calc/engine.ts` e dai moduli collegati; 65 file da fare nel perimetro core, esclusi quelli assegnati a core2. Nessuna nuova richiesta al supervisore.

- [x] 8 – stato e metodi di `CalcEngine`, riferimenti a workbook esterni e formato automatico delle celle (`calc/engine.ts`, `external-refs.ts`, `auto-format.ts`; 1.511 righe iniziali). Separare tipi e responsabilità del motore, conservando istanze, firme, ordine e descrittori del prototipo con installazione una tantum di gruppi di metodi; mantenere i moduli di ingresso. Nessuna modifica ai test o al barrel; nessuna allocazione per istanza aggiuntiva. Baseline tranche 7: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 3 moduli originari mantenuti come punti di import e 33 moduli interni estratti (36 file sorgente, 1.895 righe finali, massimo 100 righe). Separati stato/tipi, host, compilazione e registrazione delle formule, indici/dipendenze, riferimenti esterni, ricalcolo manuale e topologico, operazioni strutturali, registry e introspezione; nel formato automatico, helper di cultura e cache; nei riferimenti esterni, sintassi, tipi, aggiornamento e serializzazione. I gruppi di metodi del motore hanno interfacce esplicite, collegate alla classe tramite module augmentation e installazione una tantum sul prototipo con i descrittori originali. Stato e costruttore restano sulla stessa classe, senza deleghe o allocazioni per istanza nelle hot path. Nessuna nuova eccezione, modifica a test, soglie, configurazioni, barrel pubblico o file core2; nessuna voce di changelog necessaria.
  - Evidenza meccanica: confronto AST con HEAD, 46 membri di stato/costruttore identici; 110 metodi/accessor del motore con corpi, nomi, ordine, parametri e ritorni invariati (salvo `this` esplicito nei due metodi con default dipendente dall'istanza, eliminato in compilazione); 11 membri dello store esterno identici o deleganti a blocchi ricomposti identici, 6 dichiarazioni non-classe dei riferimenti esterni e 17 del formato automatico identiche salvo export interni. Confronto esbuild in memoria HEAD/variante finale: stessi export runtime dei tre punti di ingresso, ordine, nomi, arità, costruttibilità e descrittori dei prototipi, chiavi delle istanze.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 7, dopo dalla variante finale. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: STD-07 prosegue nei moduli della radice (ad esempio formattazione, cultura, temi), senza anticipare STD-09; 62 file da fare nel perimetro core, esclusi quelli assegnati a core2. Nessuna nuova richiesta al supervisore.

- [x] 9 – formattazione celle, cultura e adattamento del formato General alla larghezza (`formatter.ts`, `culture.ts`, `general-fit.ts`; 1.673 righe iniziali). Isolare seriali e token, riscritture numeriche, frazioni, localizzazione e parsing, classi e registrazione culture, fitting e diagnostica. Preservare export, descrittori, ordine delle inizializzazioni e semantica dei formati; nessuna modifica ai test, barrel o configurazioni. Baseline tranche 8: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 3 moduli originali mantenuti come punti di ingresso e 34 nuovi moduli interni (37 file sorgente, 1.834 righe finali, massimo 98 righe). Separati seriali e date, token/condizioni, frazioni e scaling, riscrittura sezioni numeriche, SSF e localizzazione, parsing, base e metodi GeneralFormatter, classi/registro culture e fitting. I metodi estratti sono installati una volta sul prototipo, senza allocazioni per istanza; mantenuti i descrittori, l'ordine e le firme dei metodi. Nessun nuovo export nel barrel pubblico, nessun cambio visibile al consumer, nessuna voce di changelog o eccezione necessaria; test, soglie, configurazioni e file core2 invariati.
  - Evidenza meccanica: confronto AST con HEAD, 66 dichiarazioni e corpi di metodo identici salvo export interni; le due funzioni estese (`officialNumberSection` e `GeneralFormatter.format`) delegano i blocchi estratti di tokenizzazione, riscrittura decimale e rendering date/numeri. Confronto esbuild in memoria con nomi preservati: stessi export runtime, chiavi delle istanze, ordine/arità/descrittori dei prototipi, dati dei tre culture package e 2.853 casi di format/parse/fit (inclusi dati di formattazione) coincidenti con HEAD.
  - La prima variante è risultata verde per build, typecheck e tutte e tre le suite; lint ha segnalato due errori `@typescript-eslint/no-unsafe-declaration-merging` per la fusione classe/interfaccia GeneralFormatter. Spostata la dichiarazione nel modulo di installazione metodi, con augmentation del modulo come per CalcEngine; lint mirato ed equivalenza runtime verdi, ripetuti tutti i gate sulla variante finale. Nessuna regola di lint cambiata.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 8, dopo dalle suite della variante finale; nessun retry di test necessario, nessun server avviato.
  - Prossima sessione: proseguire STD-07 nei moduli della radice (ad esempio temi e primitive di stile); 59 file da fare nel perimetro core, esclusi quelli assegnati a core2. Nessuna nuova richiesta al supervisore.

- [x] 10 – temi workbook, primitive e stili del foglio (`themes.ts`, `primitives.ts`, `sheet-styles.ts`; 2.095 righe iniziali). Separare dati e registri dei temi, classi e serializzazione, primitive geometriche, parsing/composizione font e cache, cascade degli stili, validazione e metadati del foglio. Mantenere punti di ingresso, firme, identità e stato condiviso; nessun cambio a test, configurazioni o barrel pubblico. Baseline tranche 9: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 3 moduli originari mantenuti come punti di ingresso e 50 nuovi moduli interni (53 file sorgente, 2.339 righe finali, massimo 100 righe). Separati tipi, conversione e riferimenti colore, dati e registri dei temi, metodi delle classi e serializzazione, primitive geometriche, font (token, parser, cache, composizione e canvas), risoluzione della cascata degli stili (stili nominati, colore da formato, temi), accessori di stile/cella, validazione e metadati. I metodi estratti delle tre classi dei temi sono installati una tantum sul prototipo con descrittori e ordine originali; nessuna nuova allocazione per istanza. Il resolver ricorsivo della cascata non crea più una closure per chiamata. Nessun nuovo export nel barrel pubblico, nessuna modifica a test, soglie, configurazioni o file core2; nessuna nuova eccezione o voce changelog.
  - Evidenza meccanica: confronto AST con HEAD, 110 dichiarazioni top-level invariate salvo export interni, 115 membri delle nove classi identici o con corpo identico nei metodi estratti; unica dichiarazione top-level modificata, `getActualStyle`, separata nei blocchi di risoluzione della cascata, colore da formato, slot colore e font di tema. Confronto esbuild in memoria con HEAD: stessi nomi degli export runtime dei tre moduli, ordine/nomi/arità/costruttibilità/descrittori degli export e prototipi delle classi, chiavi delle istanze, gallerie dei temi e relative serializzazioni/clone, 80 riferimenti colore e 13 casi font (parsing, composizione, cache e clone) coincidenti.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 9, dopo dalle suite della variante finale. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: continuare STD-07 sui moduli della radice (ad esempio strutture, range e transazioni); 56 file da fare nel perimetro core, esclusi quelli assegnati a core2. Nessuna nuova richiesta al supervisore.

- [x] 11 – fondamenti del pivot: formule, cache e filtri, raggruppamenti, hook di rendering, sorgenti, tipi e manager (`pivot/{calc,engine,grouping,hooks,source,types,manager}.ts`; 1.608 righe iniziali). Separare responsabilità conservando moduli di ingresso, firme, classi, ordine e identità delle inizializzazioni; non modificare UI, test o configurazioni. Baseline tranche 10: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Decisione supervisore 2026-12-04 03:15 applicata (risolta): esclusi dal perimetro anche `data/`, `report/`, `tablesheet/` e i file di radice P–Z, assegnati a core3. I moduli originali rimangono punti di import; nessun file core2/core3 è stato modificato.

  - Esito: 7 moduli originali mantenuti come punti di ingresso e 40 moduli interni estratti (47 file sorgente, 1.706 righe finali, massimo 99 righe). Separati modello, tokenizer, grammatica e valutazione delle formule pivot, costruzione cache e campi derivati, aggregazione, filtri e ordinamento, raggruppamenti per tipo, decorazioni canvas e registrazione hook, risoluzione sorgenti e riferimenti, tipi per dominio e manager (creazione, ripristino, contatori per workbook e query). Le classi conservano stato, costruttori, ordine e firme dei membri; le deleghe ai blocchi estratti non aggiungono allocazioni per riga o cella. Le identità degli enum restano quelle del registro generato. Barrel pubblico invariato; nessun cambio visibile al consumer, quindi nessuna voce changelog. Nessun test, soglia, configurazione o file assegnato a core2/core3 modificato; nessuna nuova eccezione.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche, 180 dichiarazioni/membri identici (salvo export interni e indentazione dell'estrazione), 8 corpi di metodo conservati nelle funzioni estratte (le due query del manager ricevono direttamente la lista originale anziché leggere `this.tables`); tutte e quattro le classi mantengono ordine e nomi dei membri. Una verifica typecheck preliminare ha rilevato il delimitatore iniziale mancante di un commento spostato, corretto prima delle verifiche finali.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 10, dopo dalle suite finali; nessun retry delle suite necessario, nessun server avviato.
  - Prossima sessione: proseguire STD-07 nel perimetro aggiornato (ad esempio moduli dei commenti, collaborazione ed eventi, o resto del pivot). Restano 18 file da fare; non anticipare STD-09. Nessuna nuova richiesta al supervisore.

- [x] 12 – commenti e overlay DOM, collaborazione, comandi ed eventi (`comments.ts`, `comment-ui.ts`, `collaboration.ts`, `commands.ts`, `events.ts`; 1.900 righe iniziali). Suddividere modelli, serializzazione, azioni, overlay per note/thread, gestione batch, undo/redo e dispatch eventi; isolare il catalogo statico dei nomi evento (eccezione B7). Conservare punti di ingresso, firme, stato, ordine e descrittori dei membri; niente modifiche a test, configurazioni, barrel pubblico o perimetri core2/core3. Baseline tranche 11: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 5 moduli originali mantenuti come punti di ingresso e 43 moduli interni estratti (48 file sorgente, 2.326 righe finali; massimo 88 righe di codice). Separati modello, proprietà, serializzazione e azioni undo dei commenti, overlay (layer, puntatore, connettori, box classico, titoli, reply, menu e editor dei thread), collaborazione (tipi, modello, batch/snapshot), tipi comandi, undo manager e dispatch, catalogo eventi e hub. Il catalogo statico `event-names.ts` (173 righe) è l'unica nuova eccezione B7. I metodi estratti sono installati una tantum sui prototipi con ordine e descrittori originali, senza nuove allocazioni per istanza. Stato, firme e nomi di export originali conservati; barrel pubblico, test, soglie, configurazioni e file core2/core3 invariati. Nessuna voce changelog (nessun effetto visibile al consumer).
  - Evidenza meccanica: confronto AST con HEAD prima della tranche, 149 corpi dei metodi e 224 dichiarazioni/inizializzazioni identici. Confronto esbuild in memoria con HEAD: stessi export runtime, nomi, arità, ordine e descrittori dei prototipi, valori e ordine delle costanti evento, chiavi delle istanze; coincidenti gli scenari di serializzazione/clone commenti, range e record sheet, formattazione e padding, undo/redo, binding/dispatch eventi, batch/snapshot e parsing menzioni. Verifica preliminare typecheck: corretti tre auto-import generati dalla prima estrazione e i tipi dei default numerici di `commit`; nessun intervento sui consumer.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 11, dopo dalle suite finali. Nessun retry di test necessario; nessun server avviato.
  - Prossima sessione: continuare STD-07 (ad esempio `command-constants.ts` o il gruppo pivot residuo). Restano 13 file da fare nel perimetro core, esclusi i file assegnati a core2/core3. Nessuna nuova richiesta al supervisore.

- [x] 13 – catalogo e implementazione dei comandi built-in (`command-constants.ts`, 2.062 righe iniziali). Separare gruppi contigui per responsabilità (editing, commenti, selezione, clipboard, comandi per fogli/tabelle/report, oggetti, outline, dimensionamento) e helper di undo, mantenendo ordine e identità nel registro, firme e punto di import originale. Estrarre i blocchi di ripristino/validazione di editCell e di rilevamento/scrittura serie del fill per contenere le singole implementazioni. Nessun cambio del barrel pubblico, test, configurazioni o file core2/core3. Baseline tranche 12: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: modulo originale mantenuto come aggregatore e 54 moduli interni estratti (55 file sorgente, 2.451 righe finali, massimo 100 righe). Separati tipi e risoluzione del contesto, snapshot e undo manuale, gruppi contigui di comandi e helper per editing, navigazione, commenti, clipboard, outline, oggetti mobili, tabelle/report, dimensioni e fill. Gli oggetti comando mantengono identità nel registro e ordine di inserimento; `splitResizeColumn/Row` continuano a risolvere il comando nel registro originale. Le estrazioni di editCell e fill non introducono allocazioni per cella. Barrel pubblico, test, soglie, configurazioni e file core2/core3 invariati; nessuna nuova eccezione o voce changelog (nessun effetto visibile al consumer).
  - Evidenza meccanica: confronto AST con HEAD prima della tranche: 110/112 definizioni comando, 34 corpi di funzioni helper e 4 inizializzazioni identici. Le due definizioni variate (editCell, fill) delegano i blocchi estratti di snapshot/ripristino/validazione e rilevamento/scrittura serie. Confronto esbuild in memoria con HEAD: stessi export, stessi 112 nomi comando e ordine, descrittori, valori canUndo, nomi e arità di execute; stessi risultati in scenari edit, fill, resize e undo/redo. Typecheck e lint preliminari hanno rilevato import mancanti e due import superflui dell'estrazione, corretti prima dei gate finali.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 12, dopo dalle suite finali; nessun retry delle suite necessario, nessun server avviato.
  - Prossima sessione: continuare STD-07 sui 12 file rimasti (ad esempio csv, fill, IO, named-cell-templates, namespace e not-implemented). Non anticipare STD-09. Nessuna nuova richiesta al supervisore.

- [x] 14 – servizi di radice e composizione namespace (`csv.ts`, `fill-auto.ts`, `fill-objects.ts`, `io-core.ts`, `named-cell-templates.ts`, `namespace.ts`, `not-implemented.ts`; 1.473 righe iniziali). Separare parsing e scrittura CSV, serie e riempimento, rendering dei riempimenti, riferimenti IO, applicazione template, gruppi contigui del namespace e installazione dei fallback. Conservare punti di import, firme, ordine delle chiavi e dei hook, semantica e descrittori; nessun cambio del barrel pubblico, test, configurazioni o file core2/core3. Baseline tranche 13: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 7 moduli originali mantenuti come punti di ingresso e 30 moduli interni estratti (37 file sorgente, 1.692 righe finali, massimo 100 righe). Separati delimitatori e conversione CSV, parsing e trattamento del campo unterminato, scrittura CSV, rilevamento delle serie e riempimento per linea, gradienti e pattern, tipi e selezione dei riferimenti IO, gestione e applicazione dei template, membri dei prototipi e fallback. Il namespace è composto per gruppi contigui, con modulo che conserva l'ordine originario di valutazione delle dipendenze e installazione dei hook nascosti dopo i fallback. Nessuna allocazione per cella aggiunta; firme, identità degli oggetti, ordine delle proprietà e descrittori invariati. Nessuna modifica al barrel pubblico, test, soglie, configurazioni o file core2/core3; nessuna nuova eccezione o voce changelog (nessun effetto visibile al consumer).
  - Evidenza meccanica: confronto AST con HEAD prima della tranche: 62 dichiarazioni identiche (salvo export interni); le 3 variate sono `parseRows` (estrazione del campo unterminato), `getPartialValues` (estrazione del filtro sulle aree referenziate) e `Spread` (composizione). Tutte le 61 proprietà di `Sheets` identiche e nello stesso ordine, così come le 74 dipendenze statiche del namespace. Typecheck preliminare verde; rimossi quattro import superflui individuati nella revisione dell'estrazione prima dei gate conclusivi.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 13, dopo dalle suite finali; nessun retry necessario, nessun server avviato.
  - Prossima sessione: continuare STD-07 sui 5 file rimasti (`interaction.ts`, `pivot/{interaction,panel,pivot-table,theme}.ts`). Non anticipare STD-09. Nessuna nuova richiesta al supervisore.

- [x] 15 – interfaccia pivot, pannello campi e temi (`pivot/{interaction,panel,theme}.ts`, 1.352 righe iniziali). Gruppo coerente di tre moduli UI/stile; separare hit test, dropdown e sottomenù, sezioni e stili del pannello, serializzazione e accessor dei temi. Mantenere i punti di ingresso e le firme, l’ordine del DOM e dei descrittori; nessuna modifica a test, barrel pubblico, configurazioni o file core2/core3. Il gruppo è leggermente sotto la dimensione indicativa per non anticipare il monolite `pivot-table.ts` (3.146 righe). Baseline tranche 14: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 3 moduli originali mantenuti come punti di ingresso e 29 moduli interni estratti (32 file sorgente, 1.546 righe finali, massimo 100 righe). Separati hit test, selezione campo, filtri/sort e sottomenù, lista valori e pulsanti; CSS, stato e sezioni del pannello (campi, aree, viste e layout differito); parsing font, conversione colore, serializzazione stile, slot e gestione temi custom. I metodi estratti del pannello e dei temi sono installati una sola volta sui prototipi, con descrittori di classe e ordine originale; le firme pubbliche e gli overload dei temi sono preservati tramite estensione dei tipi. Nessuna nuova allocazione per cella, nessun cambio visibile al consumer o voce changelog; barrel pubblico, test, soglie, configurazioni e file core2/core3 invariati. Nessuna nuova eccezione.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche: 97 corpi di funzione/metodo identici su 99; i due variati sono `openPivotFilterDropdown` (estrazione menu, lista e pulsanti in blocchi contigui) e `render` del pannello (accesso strutturale commentato al registro statico privato, mantenuto sulla stessa classe). Il typecheck preliminare ha indicato un export interno mancante, corretto prima della prima build. Prima variante: build, typecheck, core, Designer, compat e suite mirata verdi; lint ha segnalato la fusione classe/interfaccia nei due file tema. Spostate le sole dichiarazioni di estensione dei tipi nei moduli estratti (come per CalcEngine), senza cambiare i corpi eseguibili o sopprimere regole; ripetuti tutti i gate.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 14, dopo dalle suite finali. Nessun retry di test necessario; nessun server avviato.
  - Prossima sessione: continuare STD-07 su uno dei 2 file rimasti (`interaction.ts` 3.669 righe o `pivot/pivot-table.ts` 3.146 righe). Non anticipare STD-09. Nessuna nuova richiesta al supervisore.

- [x] 16 – modello, layout e serializzazione della tabella pivot (`pivot/pivot-table.ts`, 3.146 righe iniziali). Separare cache, campi, filtri, slicer, gruppi, valori, stili, serializzazione e generazione del layout; mantenere classe, firme, stato, ordine e descrittori del prototipo e punto di ingresso. Nessuna modifica a test, barrel pubblico, configurazioni o file core2/core3. Baseline tranche 15: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: modulo di ingresso originale e 90 moduli interni (91 file sorgente, 4.069 righe finali; massimo 100 righe per modulo estratto). Separati cache e raggruppamenti, campi, filtri/slicer, subtotal e formati, valori e stili, restore e serializzazione, assi/header/body del layout, aggregazione e formule. L'originale mantiene classe, costruttore, campi e firme private (167 righe, eccezione B7 motivata per conservare identità e tipo nominale). Installazione una tantum dei metodi sul prototipo in ordine originale, con gli stessi descrittori; nessuna allocazione aggiuntiva per cella, nessuna modifica a barrel, test, configurazioni o perimetri core2/core3. Nessun cambio visibile al consumer, nessuna voce changelog.
  - Evidenza meccanica: AST confrontato con HEAD: 132 membri (131 metodi e accessor), firme identiche, 128 corpi identici; nei 4 rimanenti, `position` ha solo asserzioni di tipo commentate per la vista interna, `_toJSON`, `_cacheJSON` e `buildLayout` delegano i blocchi estratti (11 blocchi confrontati, identici salvo indentazione; assemblaggio body conserva ordine di valutazione). Stessi 35 campi nello stesso ordine. Confronto esbuild in memoria: 4 export runtime, 135 chiavi del prototipo (nomi, ordine, descrittori, arità e nomi funzione) e 35 chiavi istanza identici a HEAD.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 sulla variante finale (corrette durante l'estrazione le firme di augmentation ricorsive, gli argomenti privati opzionali e l'export di un helper).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 15, dopo dalle suite finali. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: completare STD-07 con l'unico file ancora da fare (`interaction.ts`, 3.669 righe). Non anticipare STD-09. Nessuna nuova richiesta al supervisore.

- [x] 17 – interazione griglia, tastiera, editing e clipboard (`interaction.ts`, 3.669 righe iniziali). Separare registrazione listener e comandi, navigazione, puntatori/touch, editor, clipboard e menu; mantenere modulo originale, identità della classe, firme, campi e ordine dei descrittori. Nessuna modifica a test, barrel pubblico, configurazioni o perimetri core2/core3. Baseline tranche 16: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: modulo originale e 108 moduli interni estratti (109 file sorgente, 4.706 righe finali; massimo 100 righe per modulo estratto). Separati registrazione dei listener, pipeline wheel Chromium/Firefox, comandi, navigazione, selezione, editor/formula, interazione mouse/touch/Gantt, menu, copia/incolla e transazioni. Il guscio nominale originale conserva 43 campi, costruttore e dichiarazioni private (215 righe, eccezione B7 motivata). Installazione dei metodi e dell'accessor una sola volta, in ordine originale e con descrittori della classe; modulo delle dipendenze in ordine di valutazione originale. Nessuna nuova allocazione per cella o modifica a barrel pubblico, test, soglie, configurazioni o file core2/core3; nessun effetto visibile al consumer, nessuna voce changelog.
  - Evidenza meccanica: confronto AST con HEAD prima della tranche: 108 firme di metodo/accessor identiche, 99 corpi identici; i 9 variati (`registerCommands`, `keydown`, `_fillSelection`, `pointerDown`, `handleM4Hit`, `pointerMove`, `copy`, `copyHtml`, `_pasteCells`) delegano blocchi contigui estratti; le sole variazioni di controllo sono il ritorno booleano del rilevamento outline e le asserzioni non-null di editing già verificato dal chiamante. Tutti i 43 campi originali identici nello stesso ordine. Confronto esbuild in memoria: 7 export runtime, 109 chiavi del prototipo (nomi, ordine, descrittori, arità e nomi funzione) identici a HEAD.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Conteggi prima dalla tranche 16, dopo dalle suite finali. Nessun retry dei test necessario; nessun server avviato.
  - STD-07 concluso nel perimetro della traccia: inventario verificato con `wc -l` su tutti i file sorgente tracciati e nuovi. Prossima sessione: iniziare STD-09 su un gruppo coerente di file del perimetro aggiornato (risposta 03:15), rispettando B7; non anticipato in questa sessione. Nessuna nuova richiesta al supervisore.

## Inventario STD-07

Percorsi relativi a `packages/spread-sheets/lib/`. Inventario aggiornato tramite `wc -l` sui file di codice tracciati e aggiunti: 64 divisi, 0 da fare, 8 eccezioni motivate B7, 95 assegnati a core2 e 31 assegnati a core3 (esclusi dal conteggio della traccia). Tutti i file di codice estratti nelle tranche concluse sono sotto soglia; restano sopra soglia solo i cataloghi statici esentati e i gusci nominali di PivotTable e Interaction, motivati nelle eccezioni. STD-07 concluso. Soglia indicativa ~100 confermata anche dopo STD-09: stat-criteria.ts 103, panel-class.ts ed evaluate-reference.ts 101 righe (già trattati nelle tranche STD-09 precedenti).

| File                                      | Righe (wc -l) | Stato              |
| ----------------------------------------- | ------------: | ------------------ |
| `auto-format.ts`                          |            87 | diviso             |
| `calc/api.ts`                             |            79 | diviso             |
| `calc/ast.ts`                             |            10 | diviso             |
| `calc/custom-names.ts`                    |            76 | diviso             |
| `calc/engine-ast.ts`                      |            11 | diviso             |
| `calc/engine-deps.ts`                     |            23 | diviso             |
| `calc/engine-eval.ts`                     |            17 | diviso             |
| `calc/engine-introspect.ts`               |            15 | diviso             |
| `calc/engine-structured.ts`               |            13 | diviso             |
| `calc/engine.ts`                          |            92 | diviso             |
| `calc/evaluate.ts`                        |            17 | diviso             |
| `calc/function-catalog.ts`                |           613 | eccezione motivata |
| `calc/functions-api.ts`                   |             6 | diviso             |
| `calc/functions/common-number-modes.ts`   |           121 | eccezione motivata |
| `calc/functions/common.ts`                |            13 | diviso             |
| `calc/functions/database.ts`              |            20 | diviso             |
| `calc/functions/date.ts`                  |            26 | diviso             |
| `calc/functions/dynamic.ts`               |            38 | diviso             |
| `calc/functions/engineering-unit-data.ts` |           171 | eccezione motivata |
| `calc/functions/engineering.ts`           |            31 | diviso             |
| `calc/functions/financial-extra.ts`       |            26 | diviso             |
| `calc/functions/financial.ts`             |            32 | diviso             |
| `calc/functions/logical.ts`               |            24 | diviso             |
| `calc/functions/lookup.ts`                |            22 | diviso             |
| `calc/functions/math.ts`                  |            37 | diviso             |
| `calc/functions/special.ts`               |            26 | diviso             |
| `calc/functions/stat-extra.ts`            |            32 | diviso             |
| `calc/functions/stat.ts`                  |            46 | diviso             |
| `calc/functions/table-internal.ts`        |            30 | diviso             |
| `calc/functions/text-extra.ts`            |            18 | diviso             |
| `calc/functions/text.ts`                  |            26 | diviso             |
| `calc/italian-language-data.ts`           |           451 | eccezione motivata |
| `calc/italian-language-package.ts`        |            18 | diviso             |
| `calc/language-packages.ts`               |            75 | diviso             |
| `calc/lexer.ts`                           |            87 | diviso             |
| `calc/parser.ts`                          |            42 | diviso             |
| `calc/sheet-name.ts`                      |            58 | diviso             |
| `calc/values.ts`                          |            23 | diviso             |
| `collaboration.ts`                        |            20 | diviso             |
| `command-constants.ts`                    |           100 | diviso             |
| `commands.ts`                             |             4 | diviso             |
| `comment-ui.ts`                           |            54 | diviso             |
| `comments.ts`                             |             9 | diviso             |
| `csv.ts`                                  |            76 | diviso             |
| `culture.ts`                              |             4 | diviso             |
| `data/index.ts`                           |          1221 | assegnato a core3  |
| `datacharts/binding.ts`                   |           436 | assegnato a core2  |
| `datacharts/config-panel.ts`              |           193 | assegnato a core2  |
| `datacharts/data-chart.ts`                |           512 | assegnato a core2  |
| `datacharts/manager.ts`                   |           127 | assegnato a core2  |
| `datacharts/paint-extra.ts`               |           471 | assegnato a core2  |
| `datacharts/paint.ts`                     |          1128 | assegnato a core2  |
| `datacharts/types.ts`                     |           465 | assegnato a core2  |
| `event-names.ts`                          |           173 | eccezione motivata |
| `events.ts`                               |             4 | diviso             |
| `external-refs.ts`                        |           100 | diviso             |
| `features/barcode-args.ts`                |           324 | assegnato a core2  |
| `features/barcode-datamatrix.ts`          |           400 | assegnato a core2  |
| `features/barcode-ex.ts`                  |           166 | assegnato a core2  |
| `features/barcode-linear.ts`              |           437 | assegnato a core2  |
| `features/barcode-pdf417.ts`              |           328 | assegnato a core2  |
| `features/barcode.ts`                     |           625 | assegnato a core2  |
| `features/cell-extras.ts`                 |           375 | assegnato a core2  |
| `features/cell-types.ts`                  |          1191 | assegnato a core2  |
| `features/cf-base.ts`                     |           185 | assegnato a core2  |
| `features/charts/accessors.ts`            |           293 | assegnato a core2  |
| `features/charts/chart-space.ts`          |           446 | assegnato a core2  |
| `features/charts/chart.ts`                |           685 | assegnato a core2  |
| `features/charts/color-schemes.ts`        |           107 | assegnato a core2  |
| `features/charts/data-charts.ts`          |           238 | assegnato a core2  |
| `features/charts/defaults.ts`             |           122 | assegnato a core2  |
| `features/charts/dlabels.ts`              |           141 | assegnato a core2  |
| `features/charts/paint-data-charts.ts`    |           322 | assegnato a core2  |
| `features/charts/paint-decorations.ts`    |           383 | assegnato a core2  |
| `features/charts/paint-model.ts`          |           284 | assegnato a core2  |
| `features/charts/paint-series.ts`         |           559 | assegnato a core2  |
| `features/charts/paint.ts`                |           470 | assegnato a core2  |
| `features/charts/series.ts`               |           572 | assegnato a core2  |
| `features/charts/trendlines.ts`           |           334 | assegnato a core2  |
| `features/conditional-formatting.ts`      |          1466 | assegnato a core2  |
| `features/conditions.ts`                  |           658 | assegnato a core2  |
| `features/context-menu.ts`                |           101 | assegnato a core2  |
| `features/controls.ts`                    |           263 | assegnato a core2  |
| `features/data-ranges.ts`                 |           274 | assegnato a core2  |
| `features/data-validation.ts`             |           368 | assegnato a core2  |
| `features/filter-menu.ts`                 |           384 | assegnato a core2  |
| `features/filters.ts`                     |           631 | assegnato a core2  |
| `features/floating-objects.ts`            |           217 | assegnato a core2  |
| `features/formula-color.ts`               |           106 | assegnato a core2  |
| `features/formula-hints.ts`               |           113 | assegnato a core2  |
| `features/formula-panel.ts`               |           266 | assegnato a core2  |
| `features/glyphs.ts`                      |           742 | assegnato a core2  |
| `features/input-mask.ts`                  |           189 | assegnato a core2  |
| `features/menu-icons.ts`                  |           382 | assegnato a core2  |
| `features/outline-column.ts`              |           213 | assegnato a core2  |
| `features/outlines.ts`                    |           501 | assegnato a core2  |
| `features/paste-excel.ts`                 |           475 | assegnato a core2  |
| `features/scenario-panel.ts`              |           305 | assegnato a core2  |
| `features/scenarios.ts`                   |           394 | assegnato a core2  |
| `features/shape-geometry.ts`              |          1431 | assegnato a core2  |
| `features/shapes.ts`                      |          1827 | assegnato a core2  |
| `features/slicers/collection.ts`          |           224 | assegnato a core2  |
| `features/slicers/dom-slicer.ts`          |           164 | assegnato a core2  |
| `features/slicers/general-data.ts`        |           438 | assegnato a core2  |
| `features/slicers/install.ts`             |           192 | assegnato a core2  |
| `features/slicers/paint.ts`               |           475 | assegnato a core2  |
| `features/slicers/pivot-slicer.ts`        |           666 | assegnato a core2  |
| `features/slicers/slicer.ts`              |           264 | assegnato a core2  |
| `features/slicers/state.ts`               |           176 | assegnato a core2  |
| `features/slicers/styles.ts`              |           243 | assegnato a core2  |
| `features/slicers/table-data.ts`          |           186 | assegnato a core2  |
| `features/slicers/timeline-view.ts`       |           658 | assegnato a core2  |
| `features/slicers/view.ts`                |           425 | assegnato a core2  |
| `features/sparkline-draw.ts`              |           712 | assegnato a core2  |
| `features/sparkline-ex.ts`                |           780 | assegnato a core2  |
| `features/sparklines.ts`                  |           222 | assegnato a core2  |
| `features/table-ops.ts`                   |           294 | assegnato a core2  |
| `features/table-style.ts`                 |           422 | assegnato a core2  |
| `features/table-theme-dark.ts`            |           585 | assegnato a core2  |
| `features/table-theme-data.ts`            |           160 | assegnato a core2  |
| `features/table-theme-light.ts`           |          1392 | assegnato a core2  |
| `features/table-theme-medium.ts`          |          2155 | assegnato a core2  |
| `features/table-theme-professional.ts`    |           604 | assegnato a core2  |
| `features/tables.ts`                      |          1146 | assegnato a core2  |
| `features/threaded-comment-panel.ts`      |           735 | assegnato a core2  |
| `features/used-range.ts`                  |           101 | assegnato a core2  |
| `features/workbook-managers.ts`           |           318 | assegnato a core2  |
| `fill-auto.ts`                            |           100 | diviso             |
| `fill-objects.ts`                         |            36 | diviso             |
| `formatter.ts`                            |            14 | diviso             |
| `gantt/appearance.ts`                     |           234 | assegnato a core2  |
| `gantt/mapping.ts`                        |           109 | assegnato a core2  |
| `gantt/project.ts`                        |           804 | assegnato a core2  |
| `gantt/sheet/index.ts`                    |           919 | assegnato a core2  |
| `gantt/view/arrows.ts`                    |           226 | assegnato a core2  |
| `gantt/view/chart.ts`                     |           617 | assegnato a core2  |
| `gantt/view/tiers.ts`                     |           199 | assegnato a core2  |
| `gantt/work-time.ts`                      |           130 | assegnato a core2  |
| `general-fit.ts`                          |            33 | diviso             |
| `generated/enums.ts`                      |          3678 | eccezione motivata |
| `interaction.ts`                          |           216 | eccezione motivata |
| `io-core.ts`                              |            46 | diviso             |
| `named-cell-templates.ts`                 |            55 | diviso             |
| `namespace.ts`                            |            47 | diviso             |
| `not-implemented.ts`                      |            91 | diviso             |
| `pdf/export.ts`                           |           209 | assegnato a core2  |
| `pdf/fonts-manager.ts`                    |           319 | assegnato a core2  |
| `pdf/pdf-context.ts`                      |           690 | assegnato a core2  |
| `pdf/pdf-embedded.ts`                     |           243 | assegnato a core2  |
| `pdf/pdf-fonts.ts`                        |           232 | assegnato a core2  |
| `pdf/pdf-resources.ts`                    |           329 | assegnato a core2  |
| `pdf/pdf-writer.ts`                       |           299 | assegnato a core2  |
| `pdf/truetype-subset.ts`                  |           465 | assegnato a core2  |
| `pdf/truetype.ts`                         |           422 | assegnato a core2  |
| `pivot/calc.ts`                           |            10 | diviso             |
| `pivot/engine.ts`                         |            13 | diviso             |
| `pivot/grouping.ts`                       |            18 | diviso             |
| `pivot/hooks.ts`                          |            24 | diviso             |
| `pivot/interaction.ts`                    |            61 | diviso             |
| `pivot/manager.ts`                        |            96 | diviso             |
| `pivot/panel.ts`                          |            12 | diviso             |
| `pivot/pivot-table.ts`                    |           168 | eccezione motivata |
| `pivot/source.ts`                         |             9 | diviso             |
| `pivot/theme.ts`                          |            12 | diviso             |
| `pivot/types.ts`                          |            13 | diviso             |
| `primitives.ts`                           |            29 | diviso             |
| `print-doc.ts`                            |           892 | assegnato a core3  |
| `print.ts`                                |          1079 | assegnato a core3  |
| `range.ts`                                |           563 | assegnato a core3  |
| `rendering-draw.ts`                       |          1062 | assegnato a core3  |
| `rendering-geometry.ts`                   |           210 | assegnato a core3  |
| `rendering-tabs.ts`                       |           678 | assegnato a core3  |
| `rendering.ts`                            |           747 | assegnato a core3  |
| `report/axes.ts`                          |           359 | assegnato a core3  |
| `report/changes.ts`                       |           279 | assegnato a core3  |
| `report/report.ts`                        |          1031 | assegnato a core3  |
| `search.ts`                               |           277 | assegnato a core3  |
| `serialization.ts`                        |           498 | assegnato a core3  |
| `sheet-cells.ts`                          |          1177 | assegnato a core3  |
| `sheet-common.ts`                         |           167 | assegnato a core3  |
| `sheet-layout.ts`                         |           307 | assegnato a core3  |
| `sheet-print.ts`                          |           256 | assegnato a core3  |
| `sheet-selection.ts`                      |           287 | assegnato a core3  |
| `sheet-serialization.ts`                  |           793 | assegnato a core3  |
| `sheet-shared-formulas.ts`                |           101 | assegnato a core3  |
| `sheet-shifts.ts`                         |           868 | assegnato a core3  |
| `sheet-state.ts`                          |           404 | assegnato a core3  |
| `sheet-styles.ts`                         |            20 | diviso             |
| `structures.ts`                           |           654 | assegnato a core3  |
| `tablesheet/index.ts`                     |           834 | assegnato a core3  |
| `tablesheet/panel.ts`                     |           684 | assegnato a core3  |
| `tablesheet/rendering.ts`                 |           269 | assegnato a core3  |
| `themes.ts`                               |            23 | diviso             |
| `threaded-comments.ts`                    |           658 | assegnato a core3  |
| `touch.ts`                                |           402 | assegnato a core3  |
| `transactions.ts`                         |           158 | assegnato a core3  |
| `workbook.ts`                             |          1654 | assegnato a core3  |
| `worksheet.ts`                            |          1467 | assegnato a core3  |

## Tranche STD-09

- [x] 1 – funzioni calc di data, finanza e testo (`calc/functions/{date*,financial*,text*}.ts`, 56 file, 2.681 righe iniziali). Rimuovere asserzioni superflue, motivare quelle necessarie, eliminare ternari annidati e adeguare i condizionali a più rami dove sensato. Conservare ordine di valutazione/coercizione, formati Excel e firme pubbliche; nessuna modifica a test, barrel, configurazioni o file core2/core3. Baseline tranche STD-07/17: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 56 moduli revisionati, 11 modificati (2.707 righe finali, massimo 89 per file). Eliminati cast ridondanti riusando i tipi di Worksheet, EvalHost, CalcArray e il narrowing di CalcError; il formatter interno `scalarText` accetta `unknown` e mantiene il fallback già esistente per i valori non scalari. WEBSERVICE tratta il valore letto dall'host come `unknown`, mantenendo le stesse guardie. Ternari annidati sostituiti con condizionali espliciti/switch; due catene di oltre tre rami convertite in switch, mantenendo l'ordine. Nessun cambiamento al barrel, ai tipi pubblicati o alla semantica Excel; nessuna voce changelog, nessun test modificato, nessuna nuova eccezione.
  - Evidenza AST (TypeScript, 56 moduli): `AnyKeyword` 0 → 0, `AsExpression` 18 → 0, condizionali annidati 8 → 0, alias di oggetto 0 → 0. Conservati i controlli opzionali e l'ordine di coercizione; nessuna nuova allocazione nel percorso di valutazione. I nomi brevi convenzionali delle funzioni matematiche e dei parametri Excel restano dove descrivono le formule.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato.
  - Prossima sessione: proseguire STD-09 nel resto di `calc/functions/` (ad esempio gruppi math/stat), poi motore calc, pivot e radice A–N. Nessuna richiesta nuova al supervisore.

- [x] 2 – Funzioni matematiche, statistiche e speciali del calc (`calc/functions/{math*,stat*,special*}.ts`, 79 file, 3.551 righe iniziali). Revisionare cast, ternari annidati, catene condizionali oltre tre rami e naming significativo, conservando coercizioni, ordine di valutazione e firme. Nessuna modifica a test, barrel, configurazioni o file core2/core3. Baseline tranche STD-09/1: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 79 moduli revisionati, 11 modificati (3.621 righe finali, massimo 103 in `stat-criteria.ts`, entro la soglia indicativa di ~100). Eliminati i cast tramite tipi interni aderenti ai valori effettivamente restituiti da `NestedArgs` e dal suo iteratore, e rimozione di asserzioni ridondanti. Sostituiti i ternari annidati e le catene di oltre tre rami con condizionali espliciti/switch, senza riordinare le guardie o le operazioni matematiche; nomi dei flag dei criteri resi descrittivi. Conservati i simboli convenzionali delle formule, le coercizioni e il comportamento dei casi limite, incluso il confronto preesistente in `flattenValues` (rimosso solo il cast). Nessuna nuova allocazione, nessun cambio pubblico, nessuna voce changelog o eccezione; test e configurazioni intatti.
  - Evidenza AST (TypeScript, 79 moduli): `AnyKeyword` 0 → 0, `AsExpression` 5 → 0, condizionali annidati 2 → 0, alias di oggetto 0 → 0. Il typecheck intermedio ha rilevato l'inferenza troppo stretta della modalità numerica in `stdev`; corretta utilizzando il tipo del parametro già esistente di `numbers`, prima dei gate finali.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: proseguire STD-09 nei gruppi rimanenti di `calc/functions/` (87 file, 4.327 righe), poi motore calc, pivot e radice A–N. Nessuna richiesta nuova al supervisore.

- [x] 3 – Funzioni calc condivise, database, array dinamici, ingegneria, logica, ricerca e add-on formula (`calc/functions/`, esclusi gruppi già revisionati e `table-internal*`: 75 file, 3.794 righe iniziali). Rimuovere cast ridondanti, motivare quelli che conservano la semantica dei valori dinamici, eliminare i ternari annidati e convertire le catene omogenee a switch; nessun cambio di comportamento, firma pubblica, test o configurazioni. Baseline tranche STD-09/2: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 75 moduli revisionati, 22 modificati (3.868 righe finali, massimo 95 righe per file di codice; i due cataloghi B7 restano esentati). Rimosse asserzioni ridondanti tramite narrowing, tipi esistenti e `unknown` per valori non fidati; le matrici interne delle funzioni lambda usano `Value[][]`, coerente con `CalcArray`. Otto asserzioni necessarie motivate localmente (contratto scalare legacy senza coercizione, operatore da regex, errori custom, confronto JS e const assertion del catalogo); nessuna nuova eccezione. Sostituiti i ternari annidati e le catene a più di tre rami con condizionali espliciti/switch, conservando le precedenze, l'ordine delle guardie e le coercizioni. Nessun nuovo export pubblico, nessuna allocazione aggiuntiva, nessun cambio visibile al consumer né voce changelog; test e configurazioni invariati.
  - Evidenza AST (TypeScript, 75 moduli): `AnyKeyword` 0 → 0, `AsExpression` 28 → 8 (tutti motivati), condizionali annidati 19 → 0, alias di oggetto 0 → 0, catene if/else oltre tre rami 7 → 0. Nel typecheck intermedio corretta l'asserzione necessaria su `CalcArray.array` in `common-entries.ts` (Value non assegnabile a ScalarValue); dopo i test, lint ha rilevato un import di tipo residuo in `logical-if-functions.ts`, rimosso verificando identità del JS emesso con TypeScript `transpileModule`. Ripetuti build, typecheck e lint dopo tale rimozione puramente di tipo.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0 (anche dopo rimozione import inutilizzato).
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0 (anche dopo rimozione import inutilizzato).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0 al retry dopo rimozione import inutilizzato (primo exit 1, una sola violazione no-unused-vars).
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: completare i 12 moduli `calc/functions/table-internal*` (533 righe), eventualmente insieme a un gruppo coerente del motore calc, poi pivot e radice A–N. Nessuna richiesta nuova al supervisore.

- [x] 4 – Funzioni table-internal, valutazione, coercizione, valori e riferimenti strutturati calc (`calc/functions/table-internal*.ts`, `calc/{eval-*,evaluate*,value*,errors,structured*}.ts`; 2.823 righe iniziali). Rimuovere cast ridondanti, motivare quelli indispensabili al contratto dinamico, eliminare ternari annidati e adeguare le catene condizionali e il naming senza cambiare le coercizioni, le cache, le firme o i percorsi caldi. Nessuna modifica ai test, configurazioni o file delle altre tracce. Baseline STD-09/3: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 64 moduli revisionati, 24 modificati (2.867 righe finali; massimo 101 in `evaluate-reference.ts`, entro la soglia indicativa di ~100). Rimossi cast ridondanti tramite narrowing e tipi già esistenti; i cast rimasti sono motivati (payload legacy di celle/array e funzioni custom, cache AST, vista strutturale del prototipo, corpo lambda, confronto JS e tipi letterali degli errori). Rimossi i ternari annidati, convertita a switch la catena di cinque rami nella somma su riferimenti senza riordinare i controlli; resi più espliciti alcuni nomi, sostituito un alias di oggetto interno con interface. Nessun nuovo export, nessuna nuova allocazione, nessun cambio visibile al consumer o voce changelog; test, configurazioni e file delle altre tracce invariati. Nessuna nuova eccezione.
  - Evidenza AST (TypeScript, 64 moduli): `AnyKeyword` 0 → 0, `AsExpression` 40 → 26 (tutti motivati), condizionali annidati 9 → 0, alias di oggetto 1 → 0, catene if/else oltre tre rami 1 → 0. Conservati i tipi pubblici, il passaggio dei payload dinamici senza coercizioni aggiuntive e l'ordine di valutazione delle guardie.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: STD-09 prosegue sui 124 moduli residui del calc (7.181 righe; ad esempio lexer/parser/AST oppure engine/deps), poi pivot e radice A–N. Tutto `calc/functions/` è revisionato. Nessuna richiesta nuova al supervisore.

- [x] 5 – Motore calc, registrazione e invalidazione delle dipendenze, introspezione (`calc/{engine*,deps*,introspect*}.ts`, 53 file, 2.704 righe iniziali). Revisionare cast, ternari annidati, catene condizionali e naming, conservando identità dei metodi, ordine dei controlli e indici/cache nei percorsi caldi. Nessuna modifica ai test, configurazioni, API o file delle altre tracce. Baseline STD-09/4: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 53 moduli revisionati, 8 modificati (2.732 righe finali, massimo 95 per file). Eliminati quattro cast con narrowing, tipo di tupla esplicito e tipi già esistenti; i due cast residui sono motivati localmente per il contesto dinamico e il riconoscimento strutturale del foglio. Rimossi i ternari annidati, convertite in switch le tre catene condizionali di quattro rami nella registrazione/rimozione degli indici e dei riferimenti senza cambiare precedenza, truthiness o ordine delle guardie. Resi più descrittivi i nomi dei delta di spostamento e della tabella contenente la cella. Nessuna modifica a cache, allocazioni, firme pubbliche, barrel, test, configurazioni o file delle altre tracce; nessuna nuova eccezione né voce changelog.
  - Evidenza AST (TypeScript, 53 moduli): `AnyKeyword` 0 → 0, `AsExpression` 6 → 2 (entrambi motivati), condizionali annidati 3 → 0, alias di oggetto 0 → 0, catene if/else oltre tre rami 3 → 0.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato.
  - Prossima sessione: completare STD-09 sui 71 moduli residui del calc (lexer/parser/AST/API, nomi e lingua; 4.477 righe incluse le due tabelle dati B7), poi pivot e radice A–N. Nessuna richiesta nuova al supervisore.

- [x] 6 – Moduli calc residui: lexer, parser, AST, API espressioni, nomi e lingua (71 file, 4.477 righe iniziali, di cui 1.064 di cataloghi dati B7). Revisionare i cast, i ternari annidati, i condizionali oltre tre rami e il naming, preservando le firme pubbliche, i payload dinamici e le prestazioni di parsing. Nessuna modifica a test, configurazioni o file delle altre tracce. Baseline STD-09/5: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 71 moduli revisionati, 19 modificati (4.550 righe finali, massimo 100 per file di codice; i due cataloghi B7 restano esentati). Rimossi i cast ridondanti tramite tipi strutturali esistenti e l'input `unknown` dell'encoder/decoder interno; mantenuta la forma auto-referenziale dei token A1 con un tipo di intersezione esplicito. Le asserzioni residue sono motivate localmente: payload dei token con discriminante e valore aperto, espressioni pubbliche strutturali, adattatore built-in senza contesto, tipi letterali delle costanti pubbliche. Sostituiti ternari annidati e catene a più di tre rami con helper/guardie e switch, conservando ordine e precedenza dei controlli di parsing, truthiness dei flag, formati A1/R1C1 e coercizioni legacy. Resi espliciti i nomi della ricerca del foglio nella normalizzazione dei riferimenti. Nessuna nuova allocazione nei percorsi caldi, nessuna modifica alla firma pubblica, barrel, test, configurazioni o file delle altre tracce; nessuna nuova eccezione o voce changelog.
  - Evidenza AST (TypeScript, 71 moduli): `AnyKeyword` 0 → 0, `AsExpression` 46 → 33 (tutti motivati), condizionali annidati 9 → 0, alias di oggetto 0 → 0, catene if/else oltre tre rami 3 → 0. Confermata con `wc -l` la soglia ~100 nei file modificati; inventario STD-07 invariato.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato.
  - Prossima sessione: STD-09 su un gruppo coerente di `pivot/` (174 moduli, 7.507 righe complessive), poi radice A–N. Tutto il calc è revisionato. Nessuna richiesta nuova al supervisore.

- [x] 7 – Infrastruttura pivot: aggregazione, formule, cache, filtri, raggruppamenti, interazione, manager, pannello, temi, tipi e viste (83 moduli di `pivot/`, esclusi `pivot-table*.ts`; 3.438 righe iniziali). Revisione di asserzioni, condizionali e naming mantenendo semantica, firma pubblica e comportamento DOM/canvas; nessuna modifica ai test, configurazioni o file delle altre tracce. Baseline STD-09/6: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 83 moduli revisionati, 40 modificati (3.524 righe finali, massimo 101 in `panel-class.ts`, nella soglia indicativa ~100). Rimossi cast ridondanti usando i tipi esistenti, generici DOM, narrowing e annotazioni esplicite; motivate le asserzioni residue per viste strutturali private, payload dinamici, firme legacy, sentinelle e tuple letterali. Eliminati i ternari annidati e convertite le tre catene condizionali oltre tre rami in switch; migliorati nomi locali nel cache builder, nel confronto testuale e nei filtri. Conservati i due alias oggetto di contratto pubblico per non cambiarne la compatibilità strutturale e il declaration merging (eccezione nel registro della traccia). Nessuna modifica a firme pubbliche, barrel, test, configurazioni o file delle altre tracce, nessuna nuova allocazione nei percorsi caldi e nessuna voce changelog.
  - Evidenza AST (TypeScript, 83 moduli): `AnyKeyword` 0 → 0, `AsExpression` 83 → 44 (tutti motivati), condizionali annidati 12 → 0, alias oggetto 2 → 2 (eccezione motivata), catene if/else oltre tre rami 3 → 0. Conservati payload, ordine delle guardie, coercizioni, formule e comportamento DOM. Soglia ~100 confermata con `wc -l`; inventario STD-07 invariato.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato.
  - Prossima sessione: proseguire STD-09 nei 91 moduli `pivot/pivot-table*.ts` (4.069 righe) e poi nella radice A–N, lasciando intatti i file core2/core3. Nessuna nuova richiesta al supervisore.

- [x] 8 – Moduli della tabella pivot (`pivot/pivot-table*.ts`, 91 file, 4.069 righe iniziali). Revisione dei cast, dei ternari annidati, delle catene condizionali e del naming, conservando contratti pubblici, ordine delle operazioni, calcolo e rendering. Nessuna modifica a test, configurazioni, barrel o file delle altre tracce. Baseline STD-09/7: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 91 moduli revisionati, 48 modificati (4.181 righe finali). Rimossi cast ridondanti mediante annotazioni, narrowing e tipi strutturali già disponibili; le asserzioni residue sono motivate per tuple letterali, viste interne, payload aperti di serializzazione, sentinelle legacy e firme pubbliche più strette del runtime. Eliminati i ternari annidati e le tre catene oltre tre rami, conservando precedenza delle guardie, coercizioni, dati aggregati, proprietà JSON e layout. Resi espliciti alcuni nomi locali; nessuna nuova allocazione nei percorsi caldi, nessuna modifica alle API pubbliche, barrel, test, configurazioni o file delle altre tracce. Nessuna nuova eccezione né voce changelog.
  - Evidenza AST (TypeScript, 91 moduli, confronto HEAD/working tree): `AnyKeyword` 0 → 0, `AsExpression` 123 → 72 (motivati), condizionali annidati 30 → 0, alias oggetto 0 → 0, catene if/else oltre tre rami 3 → 0. Confermato con `wc -l` il massimo di 98 righe fuori dall'eccezione preesistente `pivot-table.ts` (168 righe dopo il commento sul cast del costruttore, inventario ed eccezione aggiornati). Il lint mirato preliminare ha rilevato un import inutilizzato, rimosso prima dei gate finali.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: STD-09 sui gruppi coerenti della radice A–N (303 moduli, 13.820 righe). Tutti i moduli calc e pivot sono revisionati. Nessuna richiesta nuova al supervisore.

- [x] 9 – Comandi e collaborazione (`lib/command*.ts`, `lib/collaboration*.ts`; 63 file, 2.761 righe iniziali). Revisione di cast, condizionali e naming preservando firme, ordine dei comandi, undo/redo, eventi e payload; nessuna modifica a test, configurazioni o altre tracce. Baseline STD-09/8: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 63 moduli revisionati, 48 modificati (2.839 righe finali, massimo 100 per file). Centralizzata nel lookup interno del foglio l'asserzione del contesto dinamico dei comandi, eliminate le asserzioni ridondanti con i tipi esistenti, tuple annotate e narrowing. Le asserzioni residue sono motivate localmente (payload aperti dei comandi, stato di undo, viste strutturali private, costruttore del sottotipo e ritorno legacy di CommandManager). Eliminati i ternari annidati e convertita in switch la catena di navigazione; l'alias interno OutlineHost è ora un'interface. Conservati ordine delle guardie, identità del contesto, chiavi degli snapshot, dispatch ed eventi, firma pubblica e allocazioni dei percorsi caldi. Nessuna modifica a test, barrel, configurazioni o file delle altre tracce; nessuna eccezione nuova né voce changelog.
  - Evidenza AST (TypeScript, 63 moduli, confronto HEAD/working tree): `AnyKeyword` 0 → 0, `AsExpression` 167 → 76 (tutti motivati), condizionali annidati 5 → 0, alias oggetto 1 → 0, catene if/else oltre tre rami 1 → 0. Soglia ~100 confermata con `wc -l`; inventario STD-07 invariato. Il typecheck preliminare ha rilevato che focusControl non è dichiarato sul tipo Interaction: mantenuta l'asserzione strutturale motivata. Prima serie di gate verde; l'audit AST per antenati ha individuato un ultimo ternario nel calcolo della serie di riempimento, eliminato preservando il ramo lazy; tutti i gate ripetuti sulla variante finale.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry per test falliti, nessun server avviato.
  - Prossima sessione: STD-09 nei 240 moduli residui della radice A–N (11.059 righe), ad esempio commenti/eventi/csv o formatter/cultura. Nessuna nuova richiesta al supervisore.

- [x] 10 – Commenti, eventi, CSV, riferimenti esterni e riempimento/formati automatici (`lib/{comment,csv,event,fill,external,auto}*.ts`, 62 moduli, 3.131 righe iniziali). Revisione di cast, condizionali e naming senza nuovi comportamenti o cambi API, mantenendo payload, semantica legacy, rendering, eventi e percorsi caldi. Baseline STD-09/9: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 62 moduli revisionati, 25 modificati (3.161 righe finali, massimo 100 righe di codice salvo catalogo statico degli eventi, 173 righe ed eccezione già registrata). Rimossi cast ridondanti mediante narrowing, tipi di record/tuple e generici DOM; asserzioni residue motivate per payload JSON aperti, proprietà legacy, target DOM, estensioni del renderer, callback e record di gradienti. Eliminato il ternario annidato nell'export CSV, resi espliciti alcuni nomi locali nel range dei commenti, nell'auto-merge e nella generazione delle serie. Conservati ordine dei controlli, valori legacy (senza introdurre nuove coercizioni o validazioni), payload, eventi, firma pubblica e allocazioni nei percorsi caldi. Nessuna modifica a test, configurazioni, barrel o file delle altre tracce; nessuna voce changelog o nuova eccezione.
  - Evidenza AST (TypeScript, 62 moduli, confronto HEAD/working tree): `AnyKeyword` 0 → 0, `AsExpression` 48 → 24 (tutti motivati), condizionali annidati 1 → 0, alias oggetto 0 → 0, catene if/else oltre tre rami 0 → 0. Soglia ~100 confermata con `wc -l`; aggiornate le righe di auto-format.ts nell'inventario STD-07.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry necessario; nessun server avviato.
  - Prossima sessione: STD-09 sui 178 moduli residui della radice A–N (7.928 righe), ad esempio cultura/formatter e gruppi interaction. Nessuna nuova richiesta al supervisore.

- [x] 11 – Servizi di radice residui esclusa interazione: cultura, formatter, colori, adattamento General, IO, template, localizzazione, namespace e fallback (69 moduli A–N, 3.222 righe iniziali). Revisione STD-09 di cast, condizionali e naming mantenendo semantica Excel, firme, payload e ordine dei controlli. Nessuna modifica a test, configurazioni, barrel o altre tracce. Baseline STD-09/10: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 69 moduli revisionati, 26 modificati (3.276 righe finali, massimo 99 in `formatter-base.ts`). Rimossi cast ridondanti con annotazioni e tipi di cache aderenti ai valori effettivi; motivati i cast residui per tuple, costruttori callable, payload legacy, tipi dinamici del namespace e prototipi. Eliminati ternari annidati e catene oltre tre rami, mantenendo i rami lazy, ordine dei controlli, semantica dei seriali e formati Excel, registrazione del namespace e descriptor. Resi espliciti nomi locali nel confronto delle entry dei fallback e nel conteggio delle cifre del denominatore. Convertito l'alias oggetto interno Tok in interface; mantenuto l'alias di contratto NamedCellTemplate con eccezione documentata. Nessuna modifica visibile al consumer, ai test, al barrel, alle configurazioni o alle altre tracce; nessuna voce changelog.
  - Evidenza AST (TypeScript, 69 moduli, confronto HEAD/working tree): `AnyKeyword` 0 → 0, `AsExpression` 44 → 28 (motivati), condizionali annidati 20 → 0, alias oggetto 2 → 1 (eccezione di contratto), catene if/else oltre tre rami 2 → 0. Confermata soglia ~100 tramite `wc -l`; inventario STD-07 aggiornato per i moduli originari modificati. Il typecheck preliminare ha individuato un refuso meccanico nella rimozione del cast di Math.abs, corretto prima dei gate finali.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry di test necessario; nessun server avviato.
  - Prossima sessione: STD-09 nei soli 109 moduli `interaction*.ts` (4.706 righe), suddivisi in gruppi coerenti (es. editing/clipboard e puntatori/tastiera/touch). Nessuna nuova richiesta al supervisore.

- [x] 12 – Editing, clipboard, controlli di cella, menu contestuale e riempimento interattivo (46 moduli `interaction-*.ts`, 1.926 righe iniziali). Revisione STD-09 dei cast, ternari annidati, catene condizionali e naming; conservare ordine di valutazione, gestione eventi, payload, comportamento DOM e firme. Nessuna modifica a test, configurazioni, barrel o file delle altre tracce. Baseline STD-09/11: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4.

  - Esito: 46 moduli revisionati, 21 modificati (2.009 righe finali, massimo 97 in `interaction-paste-special.ts`). Rimossi cast ridondanti tramite tipi esistenti, inferenza di array e narrowing; motivate le asserzioni residue per payload dinamici (controlli, maschere, validator, hyperlink), hit del renderer, opzioni callable legacy, hook Designer e sentinella del timer. Eliminati tutti i ternari annidati e convertite a switch le catene condizionali lunghe di decodifica TSV, tastiera, editing, menu e fill; nomi espliciti per i delta di navigazione. Conservati precedenza dei controlli, fallback lazy, ordine degli eventi, dati delle celle e allocazioni dei percorsi caldi. Nessuna modifica pubblica, al barrel, ai test, alle configurazioni o ai file delle altre tracce; nessuna nuova eccezione o voce changelog.
  - Evidenza AST (TypeScript, 46 moduli, HEAD/working tree): `AnyKeyword` 0 → 0, `AsExpression` 35 → 20 (tutti motivati), condizionali annidati 27 → 0, alias oggetto 0 → 0, catene if/else oltre tre rami 2 → 0. Rilevazione `wc -l`: tutti i moduli revisionati restano sotto la soglia indicativa, inventario STD-07 invariato. Il typecheck preliminare ha rilevato la mancata narrowizzazione del valore hit nullable nello switch del menu contestuale, corretta con guardie esplicite prima dei gate finali.
  - Verifiche sequenziali finali (Node 20.20.2, npm 10.8.2):
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry delle suite necessario; nessun server avviato.
  - Prossima sessione: completare STD-09 nei 63 moduli interaction residui (2.780 righe), ossia puntatori, tastiera/navigazione, touch, tab, scroll, registrazione dei comandi e guscio/state/metodi. Il gruppo della tranche 12 è identificabile con i file `interaction-{abandon-edit,api,auto-sum,bind-clipboard,bind-editor,cell-button,cell-control-hit,clipboard*,comment-copy-reset,commit-fill,context-menu,copy*,date-chord,edit*,end-edit,fill*,formula*,handle-cell-type-hit,handle-editing-key,menu-command,open-filter,paste*,position-editor,prepare-paste-cells,series,show-menu,start-edit,store-clipboard,translate-formula,undoable-mutation,validation*,write-fill-selection}.ts`. Nessuna richiesta nuova al supervisore.

- [x] 13 – Puntatori, tastiera, touch, tab e infrastruttura residua di interaction (63 moduli, 2.780 righe iniziali). Revisione STD-09 di cast, condizionali, alias e naming, preservando ordine di valutazione, eventi, firme e percorsi caldi. Nessuna modifica a test, barrel, configurazioni o file delle altre tracce. Baseline STD-09/12: core 6.768 test/256 file + 1 skip, Designer 1.106/125, compat 255/4. L’audit AST conclusivo su tutti gli 875 moduli del perimetro ha inoltre rilevato una sola catena a quattro rami sfuggita alla tranche 1, in `calc/functions/text-search.ts`: correggerla puntualmente prima della chiusura di STD-09, senza ampliare la revisione agli altri gruppi.

  - Esito: 63 moduli interaction revisionati (2.859 righe finali), 26 modificati; aggiunta la sola correzione di chiusura di text-search.ts (49 righe), per 27 file sorgente modificati complessivi. Rimossi cast ridondanti con tipi esistenti, tuple e annotazioni strutturali; motivati quelli residui per target DOM, estensioni add-on, record dinamici degli stili, hook Designer e vista dei campi privati. Convertiti due alias oggetto interni in interface; eliminati ternari annidati e catene condizionali oltre tre rami per navigazione, puntatori, touch, tab e registrazione comandi. Nomi espliciti per coordinate, margini e selezioni. Conservati ordine delle guardie e fallback lazy, payload/eventi, identità delle istanze, semantica legacy, firme pubbliche e allocazioni dei percorsi caldi. Nessuna modifica ai test, al barrel pubblico, alle configurazioni o ai file delle altre tracce; nessuna voce changelog o nuova eccezione.
  - Evidenza AST (TypeScript, 63 moduli interaction, HEAD/working tree): AnyKeyword 0 → 0, AsExpression 35 → 14 (motivati), condizionali annidati 29 → 0, alias oggetto 2 → 0, catene if/else oltre tre rami 5 → 0. Audit totale del perimetro dopo la correzione puntuale del wildcard matcher: 875 moduli, 42.195 righe, 0 any espliciti, 0 ternari annidati, 0 catene oltre tre rami e 3 alias di contratto pubblico già esentati. Rilevazione wc -l: massimo 100 righe fra i moduli interaction salvo il guscio nominale Interaction (216 righe, eccezione preesistente e inventario aggiornato). Nessun nuovo file sopra soglia.
  - Verifiche sequenziali (Node 20.20.2, npm 10.8.2): tutti i gate verdi anche sulla prima variante interaction; ripetuti integralmente dopo la correzione conclusiva di text-search.ts:
    - `npm run build -w @sheetsmith/spread-sheets`: exit 0.
    - `npm run typecheck -w @sheetsmith/spread-sheets`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4`: exit 0, 256 file/6768 test → 256 file/6768 test passati + 1 file/test skip preesistente invariato.
    - `npm test -w @sheetsmith/spread-sheets-designer -- --maxWorkers=4`: exit 0, 125 file/1106 test → 125 file/1106 test passati.
    - `npm test -w @sheetsmith/compat -- --maxWorkers=4`: exit 0, 4 file/255 test → 4 file/255 test passati.
    - `npm run lint`: exit 0.
    - `npm test -w @sheetsmith/spread-sheets -- --maxWorkers=4 test/calc/performance.test.ts test/rendering.test.ts test/t80-rendering-draw.test.ts`: exit 0, 3 file/34 test passati.
    - `git diff --check`: exit 0. Nessun retry per test falliti, nessun server avviato.
  - STD-09 concluso per il perimetro 03:15; STD-07 già concluso, nessun item residuo o richiesta pendente. L'integrazione delle altre tracce e i gate completi sono in carico al supervisore.

## Inventario STD-09

Rilevazione AST sulla variante finale della tranche 13 sui sorgenti TypeScript tracciati del perimetro 03:15; esclusi `generated/` (dati generati), core2 e core3. I contatori `as` includono anche asserzioni già motivate e `as const`: vanno revisionati, non sono automaticamente tutti violazioni. I ternari contano i nodi condizionali interni, non le catene. Naming e condizionali a più rami richiedono review manuale.

| Gruppo                                                                                | File | Righe | any espliciti |  as | ternari interni | alias oggetto | Stato                                                                 |
| ------------------------------------------------------------------------------------- | ---: | ----: | ------------: | --: | --------------: | ------------: | --------------------------------------------------------------------- |
| calc/functions (data, finanza, testo)                                                 |   56 |  2708 |             0 |   0 |               0 |             0 | revisionato (tranche 1; correzione puntuale finale nella tranche 13)  |
| calc/functions (matematica, statistica, speciali)                                     |   79 |  3621 |             0 |   0 |               0 |             0 | revisionato (tranche 2)                                               |
| calc/functions (condivise, database, dinamiche, ingegneria, logica, ricerca e add-on) |   75 |  3868 |             0 |   8 |               0 |             0 | revisionato (tranche 3; cast motivati)                                |
| calc/functions (table-internal)                                                       |   12 |   539 |             0 |   3 |               0 |             0 | revisionato (tranche 4; cast motivati)                                |
| calc (valutazione, coercizione, valori e structured)                                  |   52 |  2328 |             0 |  23 |               0 |             0 | revisionato (tranche 4; cast motivati)                                |
| calc (motore, dipendenze, introspezione)                                              |   53 |  2732 |             0 |   2 |               0 |             0 | revisionato (tranche 5; cast motivati)                                |
| calc (lexer, parser, AST, API, nomi e lingua)                                         |   71 |  4550 |             0 |  33 |               0 |             0 | revisionato (tranche 6; cast motivati)                                |
| pivot (infrastruttura: esclusi pivot-table*)                                          |   83 |  3524 |             0 |  44 |               0 |             2 | revisionato (tranche 7; cast motivati, 2 alias di contratto esentati) |
| pivot (pivot-table*)                                                                  |   91 |  4181 |             0 |  72 |               0 |             0 | revisionato (tranche 8; cast motivati)                                |
| radice (comandi e collaborazione)                                                     |   63 |  2839 |             0 |  76 |               0 |             0 | revisionato (tranche 9; cast motivati)                                |
| radice (commenti, eventi, CSV, riferimenti esterni e riempimento/formati automatici)  |   62 |  3161 |             0 |  24 |               0 |             0 | revisionato (tranche 10; cast motivati)                               |
| radice (servizi residui tranne interaction)                                           |   69 |  3276 |             0 |  28 |               0 |             1 | revisionato (tranche 11; cast motivati, alias di contratto esentato)  |
| radice (interaction: editing, clipboard, controlli cella, menu e fill)                |   46 |  2009 |             0 |  20 |               0 |             0 | revisionato (tranche 12; cast motivati)                               |
| radice (interaction: puntatori, tastiera, touch e infrastruttura residua)             |   63 |  2859 |             0 |  14 |               0 |             0 | revisionato (tranche 13; cast motivati)                               |

Totale del perimetro 03:15 (esclusi i dati generati e le altre tracce): 875 moduli, 42.195 righe, 0 any espliciti, 347 cast revisionati/motivati, 0 ternari annidati, 3 alias oggetto già esentati per contratto pubblico. Audit AST delle catene if/else oltre tre rami: 1 residua prima della correzione puntuale di text-search.ts → 0.

## Richieste al supervisore

Nessuna richiesta pendente. Ripartizione core/core2 (risposta 2026-12-04 01:05): risolta nella tranche 5. Nuova ripartizione core/core2/core3 (risposta 2026-12-04 03:15): risolta nella tranche 11, inventario aggiornato.

STATO: TRACCIA COMPLETATA
