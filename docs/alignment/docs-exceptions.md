# Eccezioni — traccia docs

## STD-11, tranche 1

- `lib/workbook.ts` (879 righe), `lib/worksheet.ts` (1.457), `lib/range.ts` (278): erano già eccezioni STD-07 (facciate pubbliche con deleghe); crescita esclusivamente per JSDoc. Nessun nuovo file supera la soglia di circa 100 righe.
- `designerSerializationMode`, `userColor`, `blocksToText`: presenti nel barrel runtime, ma non nelle dichiarazioni pubblicate preesistenti, che sono intenzionalmente generate dal contratto di compatibilità. Documentati e testati in sorgente; aggiungere nuove dichiarazioni modificherebbe i tipi, vietato da B11 per l'iniezione di JSDoc. Non introdotte firme ulteriori.
- I JSDoc dei membri delle classi modello rimangono nel sorgente; le dichiarazioni ESM/CJS ricevono i JSDoc a livello di classe (B11), senza cambiare il contratto. Gli esempi sono nostri, non derivati dal prodotto di riferimento.

## STD-11, tranche 2

- `lib/formatter-base.ts` (104 righe, prima 99): supera ~100 righe soltanto per il JSDoc del costruttore callable; struttura e codice invariati (B11.5).
- Come nella tranche 1, la pubblicazione dei commenti è limitata alle dichiarazioni di classe. `FormatterBase` e le tre tabelle `ThemeColors`, `ThemeFonts`, `Themes` sono implementate come costanti/valori costruttori, ma dichiarate come classi nel contratto; l'estrattore seleziona il JSDoc della dichiarazione originale senza introdurre tipi o membri.

## STD-11, tranche 3

- `lib/user-manager.ts` (117 righe, prima 99): crescita esclusivamente documentale, ammessa da B11.5. `lib/event-names.ts` e `lib/generated/enums.ts` sono cataloghi di dati già oltre soglia; aggiunti soltanto commenti.
- I membri restano documentati nel sorgente. L'innesto dei JSDoc nel contratto include ora le dichiarazioni di enum e funzione, oltre alle classi, senza modificare la sintassi priva di commenti.
- `GC.Spread.Common.Events.CurrentUserChanged`: la costante pubblica esiste ma l'implementazione di UserManager emette `currentChanged`. Il limite è documentato, non corretto in questa tranche per mantenere il comportamento.

## STD-11, tranche 4

- `lib/features/conditions.ts` (216 righe, prima 201) e `lib/features/default-data-validator.ts` (202, prima 183): facciate pubbliche già sopra soglia, crescita esclusivamente per JSDoc; nessuna nuova suddivisione.
- `lib/generated/enums.ts` (3.705 righe, prima 3.679): catalogo di enum già esentato; aggiunti esclusivamente commenti originali. Nessun nuovo file di codice oltre soglia.
- `DataValidationResult`: i tre valori pubblici sono testati come costanti; non esiste un dispatch dei risultati dell'alert nel comando di edit del core. Il JSDoc pubblicato lo dichiara. Nessuna modifica al comportamento.

## STD-11, tranche 5

- Le facciate `lib/features/conditional-formatting.ts` (259 righe, prima 233), `cf-rule-base.ts` (139, prima 126), `cf-normal-rule.ts` (207, prima 194) e `cf-data-bar-rule.ts` (120, prima 109) erano già oltre soglia; aggiunti solo commenti. Nessuna nuova eccezione dimensionale di codice.
- `lib/generated/enums.ts` è un catalogo esentato da STD-07; aggiunti commenti originali.
- I membri restano documentati nel sorgente; otto helper runtime sparkline/collaboration non sono nel contratto generato e non vengono aggiunti alle dichiarazioni (B11, firme immutate).
- Limiti documentati e non corretti: la collezione interrompe il dispatch anche su una regola stopIfTrue non corrispondente; i matcher di settimane/trimestri sono parziali; state e sparkline non hanno un percorso di valutazione visiva dedicato e il loader JSON li ripristina come regole base; gli assegnamenti personalizzati di icone, formule delle soglie e soppressione dell’asse di data bar sono parziali; normalizzazione/ripristino dei placeholder sono pass-through.

## STD-11, tranche 6

- `lib/features/outline-column.ts` (113 righe, prima 99): supera ~100 righe esclusivamente per i JSDoc (B11.5); codice invariato. Le facciate `filters.ts` (242, prima 206) e `outlines.ts` (252, prima 230) erano già oltre soglia; aggiunti soltanto commenti. `lib/generated/enums.ts` resta catalogo esentato.
- Limiti documentati e non corretti: l'unfilter di un solo campo azzera l'insieme delle righe escluse senza rivalutare gli altri campi; l'ungroup non ripristina esplicitamente la visibilità; isGroupEnd è parziale; il collasso outline-column non è serializzato e il core non disegna indicatori/immagini dedicati.
- I commenti dei membri restano nel sorgente; il contratto pubblicato mantiene esattamente i tipi precedenti, con JSDoc a livello dichiarativo.

## STD-11, tranche 7

- `lib/features/table-manager.ts` (116 righe, prima 100) supera la soglia esclusivamente per JSDoc (B11.5); nessun cambio di codice. `table-model.ts` (518, prima 478), `data-range.ts` (113, prima 102) e `data-range-manager.ts` (122, prima 109) erano già sopra soglia. `lib/generated/enums.ts` resta catalogo esentato.
- Limiti documentati, non corretti: Table.sort e isTableLayoutDirty non implementati; conversioni DataTable identity; opzioni useFooterDropDownList/expandBoundRows solo persistite; metadati cellType/value di TableColumn parziali; fontStyle del costruttore TableStyle ignorato; CellBindingSource non seleziona record di un array; DataRange ha provider di sola lettura per la modifica diretta del foglio, non ricostruisce callback dal JSON e non implementa identificatori stringa o callback di stile/span/modifiche strutturali/undo.
- Commenti dei membri nel sorgente; dichiarazioni pubblicate con soli JSDoc a livello di dichiarazione, firme immutate.

## STD-11, tranche 8

- `lib/threaded-comments/manager.ts` (115 righe, prima 102), `lib/features/threaded-comment-panel.ts` (216, prima 208) erano già oltre soglia; la crescita è solo documentale. `lib/generated/enums.ts` resta catalogo esentato. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: box delle note con stili/posizione/lock/autosize parziali (proprietà memorizzate, non tutte applicate), serializzazione ridotta, clear senza eventi individuali, enum MentionContextType non incluso nel payload degli eventi di menzione, pannello thread senza paginazione incrementale, conversione legacy con perdita del testo della nota classica o delle risposte successive alla prima.
- I commenti dei membri restano nel sorgente; dichiarazioni ESM/CJS con JSDoc a livello dichiarativo senza alterare il contratto. Le 17 azioni/classi/helper/enum aggiuntivi del namespace runtime sono documentati e testati ma non aggiunti ai tipi pubblicati.

## STD-11, tranche 9

- `lib/features/cell-type-checkbox-list.ts` (110 righe, prima 96) e `cell-type-combo-box.ts` (110, prima 97) superano la soglia esclusivamente per JSDoc (B11.5). `cell-type-base.ts` (147, prima 126) era già sopra soglia. `lib/generated/enums.ts` resta catalogo esentato. Codice invariato al netto dei commenti.
- Limiti documentati, non corretti: hook degli editor base e tipi di editor parziali, click checkbox sull'intera cella e ciclo a tre stati incompleto, JSON checkbox incompleto; menu ComboBox scrive il valore indipendentemente dalla modalità di visualizzazione e ignora le opzioni avanzate; click hyperlink usa il record del foglio; liste con layout/selezione/serializzazione parziali; Button senza azione dedicata; DataObject/Diagonal memorizzano metadati senza applicarli al rendering o al JSON; FileUpload senza azioni o enforcement; RangeTemplate disegna solo la prima cella; Picture non disegna testo alternativo/allineamento; stati dirty/invalidFormula non valutati dal renderer.
- Commenti dei membri nel sorgente, dichiarazioni pubblicate con JSDoc a livello della dichiarazione; Picture è esposto soltanto a runtime (non si aggiunge al contratto). L'estrazione degli enum della tranche usa il nome qualificato per distinguere CellTypes.SelectionMode da AutoMerge.SelectionMode.

## STD-11, tranche 11

- `lib/features/floating-object.ts` (178 righe, prima 135), `shape-collection.ts` (223, prima 210) erano già sopra soglia; la crescita è solo documentale. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: il layout di Picture tratta tutti i codici diversi da 1 e 3 come fill; il JSON degli oggetti flottanti non conserva listener DOM e testo alternativo; CameraShape campiona il canvas visibile e non esegue il comando double-click, ConnectorShape non segue dinamicamente gli endpoint e non li serializza, PictureShape non applica né serializza formato e geometria extra. I form control sono modelli disegnati, non input nativi con binding automatico. I flag di print/handle, hyperlink e snap sono parziali; regolazioni dei preset e textEffect/textFrame non sono applicate dal painter.
- JSDoc dei membri nel sorgente; dichiarazioni pubblicate con commenti a livello dichiarativo, tipi invariati.

## STD-11, tranche 12

- `lib/generated/enums.ts` (3.791 righe, prima 3.765) resta il catalogo di enum esentato da STD-07: aggiunti esclusivamente JSDoc. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: ImageLayout è memorizzato nello stile di cella senza applicazione nel painter; nelle immagini flottanti center usa contain, zoom usa fill. Il painter Shapes non interpreta dimensioni/stili delle punte di freccia, tratto composto, cap/join, gradienti o texture, né gli enum numerici di allineamento/orientamento del testo; i dash nonzero usano un solo motivo (il mapper delle linee dei grafici li distingue). Il list-box evidenzia la prima voce; hit test restituisce forme per bounding box, non regioni/handle; nessun vincolo ResizeMode o snapping durante il trascinamento. Gli enum restano disponibili per i metadati/contratto, senza promettere tali comportamenti.

## STD-11, tranche 13

- `lib/generated/enums.ts` resta un catalogo di enum esentato da STD-07 (3.802 righe, prima 3.791); `worksheet.ts` (1.466, prima 1.457) e `workbook.ts` (882, prima 879) erano già eccezioni, crescita solo documentale. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: SearchFlags.blockRange e gli estremi finali della scansione non la limitano; findBeginRow/Column devono esistere ma non determinano l'inizio. FillDateUnit non è interpretato da fillAuto; FillType.date copia la prima cella, e il comando fill con AutoFillType.auto non scrive celle ma registra storico/selezione. fillAuto può scrivere oltre wholeRange per geometria e non copia lo stile. AutoMerge registra e serializza le richieste, senza applicare span, rendering o selezione fusa.
- Come nelle tranche precedenti, i commenti dei membri sono nel sorgente; nelle dichiarazioni pubblicate si innestano i JSDoc a livello dichiarativo, senza mutare tipi.

## STD-11, tranche 14

- `lib/features/formula-panel.ts` (172 righe, prima 156) e `lib/touch/strip.ts` (142, prima 133) erano già oltre soglia, crescita esclusivamente documentale. Nessuna nuova eccezione dimensionale.
- Limiti esplicitati senza correggerli: MenuView memorizza maxHeight/scrollable senza applicarli al renderer; FormulaTextBox conserva le opzioni di riferimento senza un'implementazione dedicata, il formatter del pannello opera per sostituzioni di spazi; StatusBar nasconde gli indicatori di progresso e non implementa un menu di personalizzazione degli item; TouchToolStrip memorizza itemHeight senza applicarlo al painter, il gate canExecute controlla soltanto la visibilità. I lookup FormulaTextBox, NameBox e StatusBar condividono la registrazione senza discriminare il tipo; FormulaPanel filtra per classe; gli id mancanti generano un errore nei lookup dei controlli DOM, non in quello del workbook.
- Come nelle precedenti tranche, JSDoc dei membri nel sorgente e JSDoc dichiarativi nelle due forme dei tipi pubblicati. Nessun cambiamento di firma.

## STD-11, tranche 15

- I file `lib/features/slicers/general-data.ts` (225 righe), `slicer.ts` (260), `collection.ts` (110) e `table-data.ts` (114) erano già sopra soglia, variazione solo documentale; `lib/generated/enums.ts` resta catalogo di dati esentato. Nessuna nuova eccezione dimensionale.
- Limiti documentati senza correggerli: getFilteredOutRanges restituisce sempre un array vuoto; gli argomenti preview dei lookup non separano i risultati; il modello base non calcola i flag no-data; onDataChanged modifica i dati solo con un array; la cache dei filtri per range può causare un errore dopo l'inserimento di righe. TableSlicerData sincronizza solo filtri committed, rimuove il filtro tabella per selezione vuota o completa. ItemSlicer usa layout a colonna singola e stile fisso; DOMTableSlicer non collega un modello di filtro e non esporta immagini. Rendering degli stili slicer/timeline parziale (larghezza/stile bordi, campi font, slot selectedTimeBlockSpaceStyle).
- Come nelle precedenti tranche, commenti dei membri in sorgente e commenti dichiarativi nei tipi ESM/CJS, senza mutare firme.

## STD-11, tranche 16

- `lib/data/table.ts` (189 righe, prima 159), `lib/data/view.ts` (282, prima 250) e `lib/workbook.ts` (883, prima 882) erano già sopra soglia; crescita esclusivamente documentale. `lib/generated/enums.ts` (3.809 righe) resta catalogo esentato. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: columns viene popolato dopo fetch e non è un'API di schema completa (parziale nel report); createIndexes registra nomi, search scorre le righe; removeTable non rimuove le relazioni. I reload scartano modifiche pendenti. View.autoFilter/autoSort conservano flag senza governare filtro/ordinamento; le regole di stile sono metadati senza applicazione al renderer, il pin delle righe è inerte nelle gerarchie, i gruppi non nascondono i dettagli. Il batch remoto accetta solo una risposta array completa senza null, mantiene tracking insert/update e ripristina le righe cancellate; cancelChanges è limitato al batch remoto. Nessun cambiamento funzionale.
- JSDoc dei membri nel sorgente e JSDoc dichiarativi nei due tipi pubblicati, senza mutare firme.

## STD-11, tranche 17

- `lib/tablesheet/index.ts` (591 righe, prima 535), `lib/tablesheet/panel.ts` (242, prima 233) erano già oltre soglia; crescita esclusivamente documentale. `lib/built-in-row-actions.ts` (100, prima 87) resta alla soglia. `lib/generated/enums.ts` (3.815 righe) resta catalogo esentato. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: le opzioni del costruttore TableSheet non sono applicate, la configurazione JSON del layout usa il default tabular; GroupSort e ActionType sono codici non interpretati dagli algoritmi; i descrittori BuiltInRowActions non registrano i comandi. hasRowState supporta solo un sottoinsieme dei flag, togglePinnedRows è inerte nelle gerarchie; promozione/demozione richiedono una colonna outline; getDataView può restituire undefined; le assegnazioni dei getter/setter groupBy, groupOutlinePosition e detailColumnsVisible restituiscono undefined. TableSheetPanel non implementa cross grouping, detach rimuove la UI e la registrazione resta fino a destroy (che pone null); le formule calcolate sono mostrate a prescindere da ShowSourceOptions.
- JSDoc dei membri nel sorgente, JSDoc dichiarativi nei due tipi pubblicati, senza mutare firme.

## STD-11, tranche 18

- `lib/pivot/manager.ts` (108 righe, prima 97): nuova eccezione B11, solo JSDoc; `lib/pivot/panel-class.ts` (114, prima 101), `lib/pivot/pivot-table.ts` (177, prima 168), `lib/features/slicers/pivot-bound-slicer.ts` (168, prima 137), `lib/features/slicers/pivot-timeline-slicer.ts` (182, prima 173) erano già oltre soglia. Nessun codice aggiunto o spostato nei moduli di libreria.
- Limiti documentati, non corretti: il manager verifica nomi duplicati nella lista del foglio, get/find possono restituire undefined/null; il pannello mantiene il registro host fino a destroy; autoSortState e showNoData sono flag senza effetto sul layout, updateCalcItem ignora la nuova priorità, showDataAs non applica il formato percentuale; getStyle non legge gli override di area; gli slot pivot/stripe degli slicer sono solo metadati, il disconnect mantiene il filtro e un refresh timeline conserva la selezione già impostata.
- JSDoc dei membri nel sorgente, JSDoc dichiarativi nei due tipi pubblicati, senza mutare firme.

## STD-11, tranche 19

- `lib/generated/enums.ts` (3.841 righe, prima 3.815): catalogo dati già esentato dalla soglia STD-07, crescita di 26 righe esclusivamente documentale. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: le unità data inferiori al giorno ricadono nei bucket giornalieri; filtri data specifici e riferimento/asse area non implementati; confronti inclusivi caption invertiti; il filtro bottom usa il ranking su dati già filtrati nel secondo passaggio del layout, e con tipo sum la soglia è calcolata dai punteggi discendenti; configurazione ordine dei filtri pagina solo metadato; showDataAs relativo non applicato; area button priva di slot o di matching dedicato.

## STD-11, tranche 20

- `lib/calc/custom-function.ts` (113 righe, prima 92): eccezione B11 per la crescita esclusivamente documentale. Il catalogo `lib/generated/enums.ts` resta esentato. Nessun codice funzionale aggiunto o spostato.
- Limiti documentati, non corretti: il motore non invoca evaluateAsync né installa timer o worker; minArgs/maxArgs sono metadati di validazione, acceptsMissingArgument non fa da gate; i riferimenti dei nodi arbitrari sono decodificati solo in parte e gli offset base sono ignorati in formulaToExpression/expressionToFormula; la formattazione R1C1 sottrae l'origine anche ai componenti assoluti. Goal seek scrive più volte la cella, non fa rollback e non attende callback Promise. Partial equivale ad auto, regular non svuota la coda dirty manuale; minimal sì. Il registro globale non invalida i binding già compilati.

## STD-11, tranche 21

- `lib/report/template.ts` (114 righe, prima 96): nuova eccezione B11 esclusivamente documentale. `lib/report/report.ts` (427, prima 388), `lib/features/scenarios.ts` (133, prima 112) e `lib/features/scenario-panel.ts` (131, prima 118) erano già oltre soglia; nessuna modifica funzionale.
- Limiti documentati, non corretti: layout espliciti del template non supportati dal renderer; contesti, paginazione, merge, collassi, scrittura dei record e JSON parziali; refresh/reset pagina cancella il tracking; le forme asincrone eseguono il lavoro sincrono, submit opera sulle tabelle e non implementa il write-back remoto generale. I template di cella conservano gli stati ma non li applicano alle celle destinatarie. ScenarioManager.set ignora gli override iniziali dei nuovi nomi, l'attivazione è esclusiva, le formule non sono catturate, le basi sono condivise tra scenari, remove non ripristina i valori e gli eventi di scenario non vengono emessi. Il pannello richiede refresh esplicito per modifiche esterne; il badge riflette il primo scenario applicato, non necessariamente quello attualmente in cattura.

## STD-11, tranche 22

- `lib/print/print-info.ts` (329 righe, prima 300) e `lib/workbook.ts` (884, prima 883) erano già oltre soglia STD-07; aggiunta di soli commenti. `lib/generated/enums.ts` resta catalogo dati esentato. Nessun nuovo file di codice oltre soglia.
- Limiti documentati, non corretti: bestFitColumns, bestFitRows e useMax sono conservati come metadati; blackAndWhite e qualityFactor agiscono sulla stampa raster browser, non sul PDF vettoriale. showOnce riserva comunque lo spazio di header nelle pagine successive; auto ordina le pagine dall'alto in basso prima di avanzare in orizzontale. Il filtro dei fogli per la stampa/PDF/paginatore omette solo visible() === 0 (veryHidden incluso). I font sono registrati a livello di modulo, con fallback condiviso; la mancanza di un font utilizzabile può comportare sostituzione di glifi.

## STD-11, tranche 23

- `lib/features/sparkline-model.ts` (117 righe, prima 88): nuova eccezione B11 esclusivamente documentale. `lib/worksheet.ts` era già oltre soglia (1.471, prima 1.466); `lib/generated/enums.ts` resta catalogo dati esentato. Nessuna modifica funzionale.
- Limiti documentati, non corretti: row/column dello sparkline non spostano la chiave di memorizzazione sul foglio; group(value) cambia solo il riferimento e remove conserva il riferimento al gruppo precedente. Le date sono metadati senza spaziatura o etichette; setSparkline ignora dateRange stringa. Gli accessor di impostazioni sostituiscono lo stato condiviso, la mutazione diretta delle options non schedula repaint. I grafici formula non hanno scala condivisa di gruppo; le classi built-in SparklineEx usano il painter del motore, non l'hook paint ereditato; IMAGE non crea una funzione. Solo le istanze registrate con typeName non vuoto sono serializzate.

## STD-11, tranche 24

- `lib/datacharts/config-panel.ts` (102 righe, prima 93) e `lib/datacharts/manager.ts` (103, prima 98): nuove eccezioni B11 esclusivamente documentali. `lib/datacharts/data-chart.ts` (270, prima 253) era già oltre soglia STD-07; `lib/generated/enums.ts` resta catalogo dati esentato. AST invariati.
- Limiti documentati, non corretti: i grafici non associati a una tabella usano dati dimostrativi, le configurazioni sostituiscono (non fondono) lo stato, il titolo del canvas viene catturato al primo paint. Il pannello supporta tipo, titolo e ricerca, non il resto degli inspector e data binding; il menu tipi dipende dal globale GC e serve refresh dopo modifiche esterne. Gli enum delle animazioni, posizioni/scale/tacche degli assi, orientamento/forma funnel, legenda, interpolazione, forma dei simboli e layout delle etichette sono metadati non applicati o applicati solo parzialmente dai painter. Range e stock impongono le proprie aggregazioni; le categorie Date sono raggruppate per unità, non le stringhe; FormatType scala le etichette di dati, non i tick cartesiani.

## STD-11, tranche 25

- I moduli di libreria modificati oltre soglia (`gantt/project.ts`, `gantt/task.ts`, `gantt/sheet/index.ts`) erano già eccezioni STD-07; `generated/enums.ts` resta catalogo dati esentato. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: i lag delle dipendenze sono memorizzati ma non schedulati; la modifica dei predecessor/successor string differisce il ricalcolo; il setter generico Task.setValue è no-op. Gli indici outline e display possono divergere; insertTasksByRow usa il numero outline. Collection.length è numerico anche se dichiarato callable; remove di un elemento assente elimina l'ultimo. GanttSheet non mostra griglia senza view, reimporta i task quando la view cambia e gli edit del progetto non aggiornano i record sorgente; il calendario nel JSON conserva solo il nome. Il canvas usa stili/layout delle barre fissi, shading del weekend, solo linee corrente/riga e due bande; le unità ore/minuti non producono tick sub-giornalieri. Scroll e zoom auto/range non implementati; zoom esplicito modifica la scala, non l'unità. Le date rimangono Date del motore (B6).

## STD-11, tranche 26

- I due manager restano sotto soglia (97 e 78 righe); `lib/generated/enums.ts` è il catalogo già esentato. Nessuna nuova eccezione dimensionale.
- Limiti documentati, non corretti: gli stili dei tab sono memorizzati ma non applicati dal painter; le proprietà link-target non entrano nel registro custom. AllowDragHeaderToMove, AutoFitType, HeaderAutoText, ResizeMode, ResizeZeroIndicator e ScrollbarAppearance conservano il dato ma non attivano il comportamento corrispondente. ShowResizeTip e ShowScrollTip usano il valore come booleano e non distinguono gli assi. veryHidden è un valore distinto, ma il core lo tratta come visibile. SelectionPolicy e SelectionUnit agiscono sulle interazioni, non vincolano setSelection.

## STD-11, tranche 30

- Nessuna nuova eccezione dimensionale. I costruttori barcode sono valori costruiti tramite factory, non classi dichiarate: i JSDoc sono sulle proprietà del namespace runtime e l'estrattore riconosce le proprietà inizializzate tramite chiamata.
- Limiti documentati, non corretti: Code49 produce un placeholder non scansionabile; DataMatrix accetta solo ECC200 automatico; il QR accetta versioni 1–14 nella validazione ma l'encoder si ferma a 10 e non applica model/connection. Il PDF417 non rende compact; Codabar non applica checkDigit, Code128 non applica codeSet, fullASCII di Code39/93 è parziale, GS1_128 non verifica le regole semantiche degli identificatori. EAN13 rifiuta addOn e le formule EAN possono accettare cifre singole senza produrre un simbolo valido. Le classi sono nel core; le formule richiedono registrazione tramite add-on.

## STD-11, tranche 31

- `lib/features/charts/collection.ts`: 96 → 111 righe esclusivamente per JSDoc, eccezione documentale B11. `chart.ts` era già eccezione STD-07; `generated/enums.ts` resta catalogo esentato.
- Limiti documentati, non corretti: combo non costruibile; i cambi manuali delle serie possono invalidare i getter range/tipo e impediscono lo switch dell'orientamento. Il getter legenda stock può lanciare; axes resetta override numerici e non rende inversione, crossing o varianti dei tick; display units, pattern fill, direzione/sottolineatura testo e date stepping non implementati. Le posizioni label sono normalizzate per famiglia, le opzioni false chart-level non cancellano quelle true; connected e gaps non si distinguono nel lettore numerico. I flag hidden/NA e animation, gli stili hover/format override e la callback per grafici non supportati non attivano il comportamento associato. getFormula/setFormula sono no-op, getHost non disponibile; i grafici box-whisker, pareto e map hanno fallback semplificato. Nessuna modifica di comportamento.

## Ripasso italiano, tranche 2

- `lib/formatter-base.ts` (dichiarazione FormatterBase) e `lib/theme-gallery.ts` (dichiarazione ThemeColors): JSDoc inglesi conservati temporaneamente per le asserzioni letterali di `test/formatting-contract-docs.test.ts` (righe 20–21). Richiesta di autorizzazione già aperta nel registro della traccia; non sono stati toccati i test. Nessuna nuova eccezione dimensionale.

## Ripasso italiano, tranche 3

- `lib/command-manager.ts`: 100 → 101 righe esclusivamente per il tag JSDoc del parametro `options`; eccezione documentale B11. `lib/user-manager.ts` era già esentato (117 → 118 righe); nessuna logica modificata.
- JSDoc di dichiarazione di `Key` (`lib/generated/enums.ts`), `startTransaction` (`lib/transactions/stack.ts`), `CommonEvents` (`lib/common-events.ts`) ed `Events` (`lib/event-names.ts`): conservati temporaneamente in inglese per le quattro asserzioni letterali di `test/command-contract-docs.test.ts` (righe 23–26). Richiesta di autorizzazione estesa nel registro; test lasciati intatti.

## Ripasso italiano, tranche 5

- `lib/features/cf-sparkline-helpers.ts`: 94 → 113 righe esclusivamente per i tag JSDoc dei quattro helper di normalizzazione e validazione; eccezione esclusivamente documentale B11. Nessuna logica modificata. Gli altri file già sopra soglia e il catalogo enum mantengono le dimensioni precedenti.
