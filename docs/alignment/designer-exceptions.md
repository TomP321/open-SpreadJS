# Eccezioni motivate — traccia designer

- STD-04 — `packages/spread-sheets-designer/vite.config.ts`, `vite.library.mts`: il Designer script-tag (IIFE) resta autosufficiente e incorpora i peer UI che usa; non esiste un meccanismo standard per fornire i peer come globali senza bundler (React 19 non pubblica build UMD). I wrapper script-tag conservano gli shim preesistenti per la React del consumer, evitando una seconda istanza nel wrapper. Nessuna modifica agli script del gate. L'eccezione vale solo per il formato script-tag, non ESM/CJS (risposta supervisore 2026-12-04 00:20).
- STD-04 — `packages/spread-sheets-designer/tsconfig.json`, `packages/spread-sheets-designer-react/tsconfig.json`, `apps/playground/tsconfig.json`: decisione supervisore 2026-12-04 00:55 punto 4, `skipLibCheck: true` locale per TS2430 interno alle dichiarazioni di @rc-component/image (transitiva antd). I tipi sorgente del progetto restano controllati in strict; nessuna modifica alle dichiarazioni upstream o alla config root. Designer-compare e i due esempi avevano già skipLibCheck true; wrapper spread-sheets-react senza import antd resta invariato.
- STD-04 — `lib/dialogs/SaveFileHost.tsx`: zIndex 11000 temporaneo per mantenere il dialogo sopra il backstage legacy (9000) mentre si migra la UI per gruppi; rimuovere il valore legacy e usare i token nel passaggio STD-05 dopo la migrazione del backstage. Ant Design gestisce colori, font, misure e layout del dialogo; nessun tema locale.
- STD-04 — `lib/dialogs/MessageBoxHost.tsx`: zIndex 11000 temporaneo per mantenere la MessageBox sopra il backstage e gli overlay dialoghi legacy (riprendere in STD-05 insieme a Save File). La classe `gc-designer-message-box` rimane come indicatore per le guardie delle scorciatoie globali, non ha regole CSS. Focus trap disattivato per conservare il modello precedente; focus iniziale e ripristino gestiti da ref callback (compatibile React 18).
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/SheetDialogFrame.tsx`: zIndex 11000 provvisorio, come il precedente overlay sheet, conserva l'ordine rispetto al backstage e agli host legacy; revisione in STD-05 con lo stack. La classe di shell identifica il perimetro delle scorciatoie e degli stili del body non ancora migrato; mantenuti Tab stop e trap disattivato per il modello di tastiera sheet. Il close antd non espone tabIndex nelle props pubbliche: ref DOM al pulsante con nome accessibile per conservare l'ordine senza cast o modifica dei tipi.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/StandardDialogFrame.tsx`, `lib/styles.css`: zIndex 2000 temporaneo, come la shell standard/modeless precedente; revisione dello stack e dei token in STD-05. Il wrapper del body conserva dimensioni per template e selettori CSS legacy (necessari ai controlli ancora da migrare), ma non la posizione, la superficie e l'elevazione della shell. Il drag è una posizione dinamica dell'utente, non un valore del tema; il clamp a 10px è il comportamento esistente. Trap, scroll lock e ripristino del focus Ant Design sono disattivati per mantenere il modello di tastiera e la chiusura senza restore precedente; gli effect già esistenti del DialogHost verranno trattati in STD-06.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/ModelessDialogFrame.tsx`, `lib/styles.css`: Modal Ant Design non è adatta alla semantica modeless (aria-modal e gestione del focus); Card + Flex + Button compongono una finestra non modale, senza maschera né wrapper a pieno viewport. Il solo posizionamento/limite viewport è CSS di layout, l'elevazione arriva da `theme.useToken()`; z-index 2000 transitorio per lo stack misto, da rivedere in STD-05. Come per StandardDialogFrame, dimensioni e selettori legacy del body rimangono per i controlli non ancora migrati. Le classi di shell/handle identificano lo scope delle scorciatoie e il drag, non un tema. Gli effect di DialogHost restano a STD-06.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/DialogHost.tsx`, `lib/styles.css`: NumberEditor usa Input antd con type=number anziché InputNumber per mantenere il binding immediato, il valore vuoto → 0 e le interazioni native del campo. Le classi di template sui due Input rimangono per il layout preesistente; `gc-template-input` è il marker interno di esclusione delle regole di aspetto legacy. Rimangono larghezze di layout dei template e il contenitore composito Create Table con il pulsante picker non ancora migrato: da riesaminare nella tranche range picker e in STD-05.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/RangePickButton.tsx`, `lib/dialogs/DialogHost.tsx`: il nuovo Button autonomo conserva il comportamento di tastiera del precedente div focusable: Enter invia l'azione predefinita del dialogo, Space non attiva il picker; il picker composito conserva invece tabIndex -1 e l'azione del pulsante nativo. Il marker `data-dialog-default-enter` identifica questa eccezione al comportamento nativo, non è uno stile o API pubblica. In entrambi i picker si conserva la conversione del riferimento già esistente, anche dove differisce dalla conversione Excel ideale; non è un task di correzione del motore o dei template.
- STD-04 — `packages/spread-sheets-designer/test/setup-env.ts`, `vitest.config.ts`: decisione supervisore 2026-12-04 02:35 punto 7, setup jsdom con il solo ResizeObserver mancante (observe/unobserve/disconnect), senza override delle API esistenti né variazioni agli ambienti node. Non si modifica il codice di produzione per accomodare jsdom.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/DialogHost.tsx`, `lib/styles.css`: TextArea generico conserva le classi e le dimensioni di layout specifiche dei template (es. area rich-text e commento cella), il resize verticale e l'esclusione del resize nei tab di validazione. Le regole di aspetto legacy non si applicano al nuovo Input.TextArea; gli editor Settings ancora nativi mantengono le proprie regole. Revisione del layout più ampio in STD-05.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/TemplateCheckbox.tsx`, `lib/dialogs/DialogHost.tsx`, `lib/styles.css`: il checkbox generico mantiene l'attivazione Space/Enter senza submit e il Tab stop precedente, ora sull'input nativo Ant Design; il nome accessibile è esplicito, ruolo e stato sono quelli nativi dell’input. I marker interni `gc-template-checkbox`/`gc-template-button` isolano le regole legacy senza modificare i controlli specializzati ancora nativi. Le classi e misure residue specifiche dei template sono di layout (colonna Protect Sheet, Paste Special, larghezza pulsanti), da riesaminare in STD-05.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/TemplateRadio.tsx`, `DialogHost.tsx`: i radio dei template usano Ant Design; GroupBox conserva fieldset/legend (gruppo semantico HTML anche per controlli eterogenei). Radio.Group è usato quando tutte le opzioni hanno valore esplicito e binding comune; per gruppi misti si mantiene il contenitore con nome nativo condiviso, poiché Radio.Group imporrebbe un solo valore e sovrascriverebbe i binding indipendenti. Space e frecce sono gestiti esplicitamente per conservare Tab stop, selezione e focus (anche nelle colonne standalone di Paste Special); Enter rimane del dialogo. Il marker interno gc-template-radio isola gli stili legacy, mentre il bordo/layout del GroupBox verrà riesaminato in STD-05.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/ValidationRangeField.tsx`, `ValidationCheckbox.tsx`: il pulsante di selezione range di ValidationCriteria conserva il Tab stop e l'assenza di azione sheet-picking preesistente; il marker data-dialog-default-enter mantiene la conferma da tastiera del dialogo. Ignore Blank/In-cell dropdown conservano tabIndex=-1 e Space senza submit (Enter resta del dialogo). Ancora legacy i due CustomSelect Allow/Data; la migrazione del loro modello di tastiera sarà una tranche dedicata. La larghezza massima di layout del gruppo valore è 400px, limitata al 100% del contenitore; i controlli seguono i token antd.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/FindDialog.tsx`, `lib/styles.css`: le quattro checkbox native Ant Design conservano i loro Tab stop, Space nativo ed Enter di conferma del dialogo (diversamente da TemplateCheckbox, che intercetta Enter). Restano la griglia di layout e le dimensioni del pannello Find/Replace legacy finché non saranno migrate le combo, i tab e la lista risultati; revisione responsiva e dell'outline globale in STD-05. Nessun cambio alla logica Find assegnata a designer2.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/FindResultsTable.tsx`, `lib/styles.css`: i due contenitori dei risultati mantengono i limiti di altezza/scroll del layout dei dialoghi esistenti, in attesa di STD-05. Nessuna regola di colore, font o bordo delle righe legacy; Table e Typography ereditano i token antd. Nessuna paginazione o selezione introdotta.
- STD-04 — `packages/spread-sheets-designer/test/setup-env.ts`: esteso il setup jsdom già autorizzato (decisione 02:35 punto 7) con matchMedia solo se assente e con l'argomento pseudo-elemento di getComputedStyle, non implementato da jsdom. Il fallback conserva gli stili calcolati nativi dell'elemento, senza mock dei componenti, soppressione di errori o cambi agli ambienti node.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/SparklineFieldRow.tsx`, `FormulaSparklineDialogs.tsx`, `CellTypeSettingRow.tsx`, `lib/styles.css`: Input testuale anche per argomenti numerici delle formula Sparkline e proprietà numeriche Cell Type (i binding esistenti sono stringhe grezze, anche formule/riferimenti e vuoti). Resta il layout della shell per tipo Sparkline e il relativo effect preesistente, da rivedere in STD-05/06. La larghezza massima degli editor Sparkline resta di layout, con Flex che permette di restringerli; il marker gc-template-input esclude gli stili di aspetto legacy. Select e checkbox specializzati non ancora migrati.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/StyleNameField.tsx`, `StyleElementActions.tsx`, `TableStyleDialogs.tsx`, `lib/styles.css`: restano i contenitori di layout dei dialoghi tabella/pivot, da riesaminare in STD-05; Input e Button non ricevono più i colori, bordi o misure dei controlli legacy. La preview è disegnata su canvas (eccezione B5); effect già esistente da trattare in STD-06. La lista e il Select Stripe Size non fanno parte di questa tranche.
- STD-04 — `packages/spread-sheets-designer/lib/dialogs/StyleElementList.tsx`, `TableStyleDialogs.tsx`, `lib/styles.css`: Listy è il controllo antd attuale per liste a colonna singola non tabellari (List è deprecato). Wrapper semantico con ruolo/nome listbox e righe option perché Listy non espone queste prop; virtualizzazione disattivata per mantenere tutte le opzioni nel DOM. Conservati i Tab stop precedenti (nessuna nuova fermata sulla lista), la selezione su click e il layout di 208px di altezza da riesaminare in STD-05. Stato selezionato e testo forte seguono i token antd; nessun colore/bordo legacy. Canvas e Select Stripe Size restano fuori tranche.

- STD-04 — `packages/spread-sheets-designer/lib/dialogs/GoToDialogs.tsx`, `SeriesValueFields.tsx`, `lib/styles.css`: i valori Step/Stop restano stringhe anche quando rappresentano numeri, perché il comando Series li interpreta a conferma del dialogo (inclusi vuoti, decimali e notazione esponenziale). Le griglie di layout e i contenitori legacy restano fino a STD-05; bordi, dimensioni del controllo, colori e stato disabled dei tre Input seguono Ant Design. Lista, radio e checkbox con wrapper tabbabile anche se disabilitato restano a tranche dedicate.

- STD-04 — `packages/spread-sheets-designer/lib/dialogs/GoToDialogs.tsx`, `TemplateRadio.tsx`, `SeriesTrendCheckbox.tsx`, `lib/styles.css`: i radio Series restano senza name condiviso (Radio.Group cambierebbe i Tab stop preesistenti); la selezione esclusiva deriva dai binding controllati e le frecce navigano nel contenitore di gruppo. Date unit usa disabled nativo. Trend conserva un unico Tab stop sul wrapper Flex, con input Checkbox a -1 e Space/Enter che non inviano il dialogo. Le dimensioni e le cornici del layout dei gruppi restano fino a STD-05; rimosso il dimming legacy delle unità disabilitate. Go To Special e la logica fill non sono toccati.

- STD-04 — `packages/spread-sheets-designer/lib/dialogs/RowCheckbox.tsx`, `SeriesTrendCheckbox.tsx`, `GoToDialogs.tsx`, `lib/styles.css`: il wrapper Flex conserva il Tab stop delle checkbox di filtro anche quando disabilitate; l'input Checkbox ha tabIndex=-1 e disabled nativo. Space/Enter sono intercettati solo se abilitato; click su riga, etichetta o input aggiorna una volta sola. Resta il layout del gruppo (indentazione, margini e blocco degli eventi pointer quando disabilitato) fino a STD-05, mentre l'aspetto della checkbox segue antd. I radio Go To Special restano alla prossima tranche.

- STD-04 — `packages/spread-sheets-designer/lib/dialogs/GoToSpecialBody.tsx`, `SpecialRadio.tsx`, `lib/styles.css`: riuso di TemplateRadio Ant Design e del provider interno CustomRadioGroup, qui solo contenitore semantico del nome nativo; i binding controllati attraversano quattro gruppi di opzioni principali e due gruppi subordinati, perciò non si introduce un nuovo stato Radio.Group. Restano griglia, indentazione e margini dei gruppi fino a STD-05; misure, colore, cursore e stato disabled dei radio seguono Ant Design. Nessuna modifica a logica di selezione del foglio.

- STD-04 — `packages/spread-sheets-designer/lib/dialogs/ChartDataList.tsx`, `HiddenEmptyCellsBody.tsx`, `SelectDataDialogs.tsx`, `lib/styles.css`: Listy non virtualizzato mantiene nel DOM tutte le righe; le serie hanno opzioni selezionabili e tabbabili, le categorie conservano la sola lettura. Il wrapper gestisce frecce e Space attraverso le righe di Listy (il gestore delegato del DialogHost operava su fratelli DOM diretti), lasciando Enter al dialogo. Il layout dei pannelli, l'altezza di 182px delle liste e gli SVG decorativi originali restano fino a STD-05; i controlli non usano più le regole di aspetto legacy.

- STD-04, tranche 29 — `lib/dialogs/PageSetupSpinner.tsx`: Input testuale e Button Ant Design (anziché InputNumber) preservano il valore libero `Auto`, il draft digitabile, il commit/clamp, la rappresentazione vuota quando disabilitato e due azioni Increase/Decrease con Tab stop distinti. Lo swatch Barcode mostra un colore del dato dell'utente, non una palette di tema della libreria.

- STD-04, tranche 30 — `lib/dialogs/DialogCombo.tsx`, `DialogComboOptions.tsx`: la composizione Ant Design Dropdown/Button/Space.Compact/Listy (non virtualizzato) sostituisce il Select diretto perché il suo modello di tastiera conferma su Tab e non consente Home/End, Space e frecce con clamp secondo il contratto esistente (probe tranche 29). L'indice attivo non modifica il valore selezionato fino a Enter/Space/click; il popup mantiene ruolo listbox e opzioni nominate, il campo mantiene il ruolo combobox e il caret separato non tabbabile. Nessuna API privata antd; layout residuo dei dialoghi fino a STD-05.

- STD-04, tranche 31 — `lib/dialogs/SettingsDialog.tsx`, `SettingsList.tsx`, `NamedPatternTable.tsx`: Input type=number mantiene il tipo numerico nativo, min/max e il valore 0 su campo svuotato (InputNumber ha un diverso modello di commit). I tab usano Button Ant Design con role=tab e aria-selected: ogni tab deve restare un Tab stop nativo, a differenza della gestione roving di Tabs. Listy non virtualizzato e gestione locale frecce/Space conservano la navigazione delle opzioni; Table mantiene ruolo option e selezione delle righe. Le dimensioni di layout dei gruppi provengono dal modello Settings esistente e restano fino a STD-05, senza cambiare i modelli assegnati a designer2.

- STD-04, tranche 31 — `lib/dialogs/ColorCombo.tsx`, `ColorComboPalette.tsx`: Dropdown e Button Ant Design con swatch derivati dai colori del workbook; ColorPicker diretto non rappresenta il menu tematico con valori risolti esatti, ruoli menuitem preesistenti, No Color (stringa vuota) e apertura del dialogo tabColorDialog tramite More Colors. La griglia dei campioni resta una composizione Flex di Button, non un tema della libreria; il colore della UI e lo spazio derivano dai token. Il trigger mantiene il ruolo combobox e il caret a -1. L'eccezione vale anche per i dialoghi che riusano il ColorCombo.

- STD-04, tranche 32 — `lib/dialogs/DataDialogs.tsx`, `SortLevelTable.tsx`, `SortOptionsDialog.tsx`: i widget combo riusano DialogCombo (eccezione tranche 30); le righe Sort sono una Table editabile senza selezione checkbox o Tab stop aggiuntivi. Le azioni Sort sono Button non tabbabili con Enter delegato al dialogo; le checkbox Sort e Text to Columns restano a -1 e quelle Remove Duplicates a 0. I gruppi di radio dei template mantengono il nome nativo tramite CustomRadioGroup. Le Modal secondarie Sort Options e Select Icon sono inline, senza trap/scroll lock e con z-index 11001 per lo stack misto preesistente: rivisitare in STD-05. Le anteprime dati e il righello Text to Columns sono canvas, gli editor clipboard parcheggiati non sono widget interattivi, i glifi degli indicatori sono dati del workbook (SVG propri); nessun cambiamento a tali rendering. Layout residuo dei gruppi alla STD-05.

- STD-04, tranche 33 — `lib/dialogs/ConditionalFormattingDialogs.tsx`, `CfQuickRuleDialog.tsx`, `DialogCombo.tsx`, `CfColorPicker.tsx`, `CfRuleTypeList.tsx`, `CfManagerTable.tsx`: riuso DialogCombo (eccezione tranche 30), esteso con lo swatch del valore di regola (non colore di tema UI). I colori effettivi e gli stili nelle anteprime restano dati applicativi, così come le forme dei glifi. Il ColorPicker scrive i valori esadecimali RGB senza alpha, la lista usa Listy senza virtualizzazione per mantenere tutti i Tab stop e il blur al cambio tipo. Le azioni del manager non diventano disabled quando prive di selezione: la disponibilità è visiva e le guardie del modello restano invariate; Enter resta delegato al default del dialogo. I picker di riferimento già privi di azione non acquistano una callback nuova. Gli editor clipboard parcheggiati e il textarea nascosto non sono widget utente; restano invariati. Misure residue dei contenitori e tema restante a STD-05.

- STD-04, tranche 34 — `lib/dialogs/CellStatesDialogs.tsx`, `ChartTypeDialogs.tsx`, `IconStyleEditors.tsx` e tabelle associate: il campione di stile delle celle e le illustrazioni dei grafici rappresentano dati/anteprime applicative, non il tema UI; la gallery grafica Insert Chart con canvas e menuitemradio resta custom (B5: gallery disegnata), inclusi ruoli e tastiera. I campi colore di Sheet Tab Styles restano Input testuali: la mappa accetta stringhe CSS libere e vuote, non soltanto colori RGB normalizzati. DialogCombo preserva il commit esplicito; Table mantiene indici originali e Tab stop, Listy non virtualizzato mantiene tutte le categorie e navigazione con frecce/Space, Enter delegato alla shell. Layout dei contenitori residuo a STD-05.

- STD-04, tranche 35 — `lib/dialogs/FormatDialog.tsx`, `FormatTabStrip.tsx`, `FormatSpinner.tsx`, `FormatOptionList.tsx`, `DecorationIconTable.tsx`: un Tabs Ant Design diretto espone `aria-selected` e un tab con tabIndex=0 (probe SSR: Number true/0, Alignment false/-1), mentre task121 impone assenza di aria-selected, zero Tab stop e nessun cambio con ArrowRight sulla strip principale. La strip usa Button/Flex Ant Design con role=tab, tabIndex=-1 e mouse-down senza spostamento del focus; la strip secondaria mantiene l'indicazione di selezione e il tab Color disabilitato. Gli spinner mantengono Input testuale e due Button distinti per commit live/clamp/blur e Tab stop (InputNumber ha semantica diversa). Le combo riusano DialogCombo; Listy resta non virtualizzato, le frecce della categoria selezionano e lasciano il focus su BODY. Dropdown di palette/pattern preservano i token tematici e i valori di pattern, che non sono colori UI; restano custom le gallery di swatch/pattern, i dial, le preview SVG/canvas, il file input nascosto per il selettore nativo e i textarea clipboard parcheggiati. Le sottofinestre Modal restano inline senza trap/scroll lock per lo stack misto; le dimensioni/layout dei contenitori sono rinviate a STD-05. I Button che sostituiscono div non tabbabili usano marker per non introdurre focus iniziale e per delegare Enter alla shell dove prima era il default.

- STD-04 — `lib/dialogs/DialogHost.tsx` / `FormatTabStrip.tsx`: TabControl
  usa Button/Flex Ant Design invece di Tabs (Tabs impone un Tab stop e
  selezione con frecce, incompatibili con il modello tastiera del template
  misurato in task121). Il pannello e i binding pubblici non cambiano.

- STD-04, `lib/dialogs/useNameManagerTableColumns.tsx`: intestazioni Table ordinabili tramite `onHeaderCell` (non sorter integrato): il sorter di Ant Design aggiunge un Tab stop per colonna e sostituisce il nome accessibile, cambiando il modello di tastiera del dialogo. L'ordinamento, il nome e il binding restano quelli esistenti; la tabella è comunque Ant Design.
- STD-04, `lib/dialogs/NameManager.tsx`: filtro non-editabile su DialogCombo (Button/Dropdown/Listy Ant Design), con placeholder e highlight iniziale separati dal valore selezionato, per non alterare il commit esplicito del filtro.

- STD-04, tranche 40 — `lib/dialogs/TabColorEditor.tsx`, `ColorSpectrum.tsx`: Input Ant Design con type=number (non InputNumber) conserva il binding della stringa digitata, il vuoto e i limiti nativi; Slider Ant Design conserva il lightness indipendente e il Tab stop a -1. Lo spettro H/S bidimensionale è una gallery disegnata (B5): il ColorPicker integrato ha coordinate di saturazione/valore e non mantiene la selezione H/S indipendente dalla luminosità. Spettro, gradiente della rail e swatch sono dati del colore selezionato, non un tema UI; l'altezza dello slider segue quella della gallery. Bordi, raggi, campi e spaziatura provengono dai token Ant Design.

- STD-04, tranche 41 — `lib/dialogs/custom-widgets.tsx`, `radio-name-context.ts`, `TemplateRadio.tsx`: il gruppo semantico conserva il name nativo condiviso senza imporre uno stato Radio.Group ai binding indipendenti dei template. Le quattro implementazioni legacy, precedentemente usate ormai solo dai test, sono ricondotte ai controlli Ant Design (alias DialogCombo/PageSetupSpinner, adapter TemplateRadio e Checkbox). Rimangono gli editor clipboard invisibili/parcheggiati e l'input file tecnico di FormatDialog (non controlli esposti all'utente), le gallery disegnate di chart/pattern/gradient/border/color, canvas e dial SVG (B5). `app.tsx` è il contenitore della shell e `sheet-area.tsx` l'host DOM del motore canvas, senza controlli HTML da convertire. Le regole CSS legacy ancora oggetto di pin visuali e il layout dei contenitori saranno trattati in STD-05, nei soli file assegnati; nessun CSS di designer3 modificato.

- STD-05, tranche 1 — `lib/styles.css`, `lib/theme-default.ts`, `lib/designer.ts`:
  il tema storico e la API `setTheme/getTheme` restano per la shell non ancora
  allineata, incluse le parti assegnate a designer3; le variabili legacy nelle
  superfici dei dialoghi standard/modeless/sheet sono invece derivate localmente
  dai token Ant Design. La palette wildcard dark è circoscritta ai frame non
  migrati. Non rimuovere CSS condiviso con pivot-dialogs prima dell'integrazione.
  Le misure specifiche dei layout interni e i colori hardcoded residui sono
  lavoro STD-05 ancora da fare, non eccezioni definitive.

- STD-05, tranche 2 — `lib/dialogs/TemplateGroupBox.tsx`: il fieldset/legend
  nativo conserva la semantica di gruppo nominato anche per i template con
  binding indipendenti; Ant Design non offre l'equivalente di una fieldset
  con legend e contenuti eterogenei. La disposizione interna è Flex e tutti
  gli stili di bordo, spazio e testo vengono dai token consumer. Le larghezze
  esplicite di `Column.width` sono dati del template e restano rispettate entro
  il limite del contenitore; non sono misure del tema.

- STD-05 (tranche 4), `lib/dialogs/FormatDialog.tsx`: le coordinate interne
  SVG del dial di orientamento restano coordinate del disegno e del calcolo
  pointer → angolo, non misure di layout del dialogo; i colori UI del dial
  seguono i token. Il rosso delle alternative numero negative e i font/colori
  del campione Font rappresentano i dati del formato cella, non il tema React
  (B5). Le altre sei schede e i popup colore/gradiente condivisi saranno
  migrati per famiglia, senza modificare il frame pivot assegnato a designer3.

- STD-05 (tranche 5), `lib/dialogs/FormatDialog.tsx`: le coordinate SVG dei
  campioni linea, pattern, glyph e hotspot, il canvas del campione testo e i
  colori effettivi dei bordi, della palette, dei pattern e dei gradienti
  rappresentano dati/anteprime del workbook, non la skin dei controlli (B5).
  La geometria del contenitore, la selezione/hover della gallery, i glifi UI e
  il chrome dei menu e delle finestre seguono invece i token del provider.
  Il textarea tecnico nascosto conserva la precedente eccezione.

- STD-05 (tranche 6), `lib/dialogs/FormatDialog.tsx` e `lib/styles.css`:
  il canvas di Padding rappresenta una cella campione (sfondo bianco,
  font del contenuto/etichetta, coordinate interne e colore dell'etichetta
  propri del workbook); il contenitore e i controlli seguono invece i token.
  I colori della palette Font Color sono valori applicativi; i bordi e la
  selezione seguono il tema. Restano i textarea tecnici parcheggiati,
  l'input file nativo per la selezione immagine e la sovrapposizione
  dell'input editabile al campo Font Family (modello tastiera/DOM esistente,
  larghezza derivata dai token).

- STD-05 (tranche 7), `lib/dialogs/SettingsGroup.tsx`: fieldset/legend nativi
  per conservare semantica e nome dei gruppi; Ant Design Flex e token
  forniscono spaziature, bordo e tipografia. Le metriche storiche di
  `settings-model.ts` rimangono intatte (designer2 e test del modello);
  non sono più utilizzate per dimensionare la UI. I colori selezionati
  con ColorCombo e le mappe icone/stili sono dati del workbook, non tema UI.

- STD-05 (tranche 8), `lib/dialogs/DataDialogs.tsx` (PreviewGrid): il
  righello e la griglia di anteprima Text to Columns sono canvas interattivi,
  senza equivalente Ant Design per la modifica delle interruzioni. I colori
  di bordo, testo e selezione seguono i token; le metriche del righello e
  del testo delle celle restano coordinate di disegno/hit-test condivise,
  non dimensioni della UI React. Lo scroll orizzontale è considerato
  nell'hit-test; i colori scelti per l'evidenziazione dati sono valori del
  workbook e non si sostituiscono con token UI.

- STD-05 (tranche 9), `lib/dialogs/SelectDataDialogs.tsx`: le icone SVG di
  azioni e orientamento sono glifi disegnati, non controlli UI autonomi;
  dimensione relativa al font e colori da currentColor/token.colorPrimary.
  I pulsanti restano Ant Design. Le frecce decorative legacy sono rimosse.

- STD-05 (tranche 10), `lib/dialogs/ChartTypeDialogs.tsx`: i glifi e le
  anteprime delle tipologie di grafico sono gallerie disegnate (B5), non
  editor equivalenti Ant Design; i glifi derivano i colori e le dimensioni
  dai token, le preview canvas conservano coordinate intrinseche e dati/
  palette demo, ma sfondo, griglia, assi e font family seguono il provider.
  I ruoli e il modello di tastiera delle gallerie restano quelli esistenti.
  In `CellStatesDialogs.tsx` le proprietà visive dei campioni di stile
  costituiscono dati del workbook, non skin UI; il contorno e la spaziatura
  adottano i token.

- STD-05 (tranche 11), `lib/dialogs/ConditionalFormattingDialogs.tsx`,
  `CfQuickRuleDialog.tsx` e `useCfManagerTableColumns.tsx`: i colori delle
  scale, delle regole e dei preset sono dati di formattazione del workbook,
  non colori del tema della UI; le cornici, la spaziatura e le parti prive
  di un colore esplicito nell'anteprima quick rule seguono i token.
  I glifi originali della toolbar restano SVG con coordinate intrinseche
  e dimensione relativa al font. Il textarea tecnico parcheggiato, non
  visibile e non tabbabile, conserva il contratto dell'editor nascosto
  condiviso; non costituisce skin di un controllo visibile.

- STD-05, tranche 12 — `lib/dialogs/InsertDialogs.tsx`: il colore esplicito
  del barcode proviene dal draft, non dal tema UI. Le coordinate intrinseche
  degli SVG schematici di Move Chart, margini e ordine di stampa restano
  coordinate di disegno (viewBox), non dimensioni di layout: la misura
  esterna e i colori dei glifi seguono i token consumer.

- STD-05, tranche 14 — `lib/dialogs/TableStyleDialogs.tsx`: il painter
  condiviso con la gallery rappresenta lo stile del workbook; colore di
  riempimento, testo, bordi, fallback della griglia campione e coordinate
  di disegno sono dati/anteprima (B5), non skin dei controlli React. I
  contenitori, gruppi e dimensioni esterne della preview del dialogo
  seguono invece i token del consumer. Nessun cambio al painter o alle
  chiamate delle gallery assegnate a designer3.

- STD-05, tranche 18 — `lib/dialogs/ColorSpectrum.tsx`,
  `TabColorEditor.tsx`, `ColorCombo.tsx`, `ColorComboPalette.tsx` e
  `lib/styles.css` (spettro H/S): i gradienti dello spettro e della
  lightness e le tinte delle palette rappresentano colori selezionabili
  come dati del workbook, non skin UI; dimensioni, cornici, spazi e
  superficie del popup derivano invece dai token del consumer.

- STD-05, tranche 19 — `lib/app.tsx`, `DesignerShellSurface.tsx`,
  `sheet-area.tsx`, `styles.css`: la shell usa la tipografia del
  ConfigProvider effettivo (variabili locali --designer-font e
  --designer-font-size). Il contenitore del foglio usa colorBgContainer;
  il motore canvas, i suoi editor e le proprietà del workbook conservano
  la propria semantica e tema. La propagazione del provider dal wrapper
  alla root React imperativa e la dismissione delle regole legacy
  condivise rimangono da coordinare, non costituiscono eccezioni definitive.

- STD-05, tranche 20 — `lib/icons.tsx`, `lib/icon-theme.ts`:
  i campioni di tema, formato condizionale, tipi/serie/stili di grafico,
  stili forma, colore sparkline/marker e selettore colore, elencati in
  `workbookPreviews` (più `ribbon-shape-style-*`), mantengono gli
  inchiostri propri: sono esempi di dati/stili applicabili al documento,
  non decorazioni dei controlli. Le due anteprime di ordine delle forme
  mantengono il contrasto fra le forme campione per identificarne la
  posizione. Nel glifo colore testo è preservato solo il nero del
  campione, non il pittogramma. Tutti gli altri riempimenti/tratti
  decorativi sono associati a ruoli di colore del ConfigProvider
  effettivo (anche error/success/warning); le coordinate SVG sono
  geometria vettoriale, non dimensioni di layout.

- STD-05, tranche 21 — `lib/designer.ts`: la root imperativa separata non
  può ereditare un React Context da un'altra root. Il ConfigProvider interno
  non impone un tema della libreria: riceve il ThemeConfig effettivo del
  consumer, o una configurazione vuota (default Ant Design). Mantenerlo
  sempre montato, anche senza override, evita il rimontaggio dei figli di
  antd al passaggio da tema assente a definito. Il tema storico
  `setTheme/getTheme` e il CSS legacy delle altre tracce restano separati
  fino all'integrazione; non sono la fonte dei token della UI migrata.


- STD-05, fix gate — `packages/spread-sheets-designer-resources-en/tsconfig.json`
  e `packages/spread-sheets-designer-resources-it/tsconfig.json`: risposta 14
  estende la deroga della risposta 4 (`skipLibCheck: true` locale) per il TS2430
  nelle dichiarazioni di @rc-component/image, raggiunte attraverso il barrel
  Designer. I resource pack registrano le risorse tramite import runtime
  (`setResources`, `englishResources`); separare solo i tipi non eliminerebbe
  tali import né quelli dei test, e cambiare il contratto di registrazione non
  è necessario. Strict e typecheck dei sorgenti restano invariati, verificati
  con TS2322 su un file temporaneo per ciascun workspace. Nessuna deroga alla
  base condivisa o agli altri workspace.

- STD-10 — `lib/dialogs/GoToDialogs.tsx`: `asDate`, `addDateUnit` e
  `applySeriesFill` sono logica di comando sul workbook, non formattazione
  React; conservare Date al confine con il foglio e le regole di incremento
  (incluse normalizzazione dei mesi, anni e giorni feriali) per non cambiare
  le celle prodotte. `lib/designer-data-dialogs.ts` (solo audit): la conversione
  dei limiti Data Validation alimenta il validator/OADate; non sostituire la
  coercizione con il parsing locale dayjs, che cambierebbe i valori serializzati
  (B6; test task149-validation-name-sort).
- STD-10 — `lib/dialogs/FormatDialog.tsx`, `lib/dialogs/number-format.ts`:
  campioni e cataloghi Date/Time, Currency, Accounting e Percentage rappresentano
  formati Excel (anche seriali, codici personalizzati e durate oltre 24 ore);
  conservare il formatter del workbook, non Intl o dayjs. Le percentuali in input
  dei dialoghi Zoom e Page Setup sono punti interi di ingrandimento/stampa, gli
  altri limiti percentuali sono parametri dei formati/regole Excel, non importi
  monetari o percentuali finanziarie; preservare la forma dei valori e i controlli
  Ant Design esistenti, senza introdurre un nuovo peer taco.
- STD-10 — `lib/designer.ts`: Date.now è usato per nonce tecnici di dialogo/menu,
  non per date di UI; resta un timestamp numerico.

- STD-07 — `packages/spread-sheets-designer/lib/resources.ts` (3638 righe), `lib/names-generated.ts` (1464), `packages/spread-sheets-designer-resources-it/lib/resources.ts` (3397): cataloghi di risorse e dati generati, non logica; esenzione B7.
- STD-07 — `packages/spread-sheets-designer/lib/styles.css` (3990): foglio CSS condiviso con designer3; riconciliazione riservata al supervisore dalla risposta 17. Le tre copie CSS pubblicabili sono generate dal build (risposta 13c), non sorgenti da suddividere.
- STD-07 — `lib/dialogs/NumberTab.tsx` (123 righe, 14 import): singolo editor Number con stato derivato comune a categoria, campione e opzioni, cataloghi/helper estratti. Suddividere ancora le opzioni interdipendenti imporrebbe passaggio di numerose variabili e callback o duplicazione della bozza; mantenuta l'unità dell'editor.
- STD-07 — `lib/dialogs/BorderTab.tsx` (107 righe, 14 import): il tab coordina selezione delle linee e preset/preview; raggio, icone, rendering SVG e stato già estratti. Il corpo resta sotto la soglia di circa 100 righe di codice, ulteriori frammenti accoppierebbero gli stessi handler e stato.
- STD-07 — `lib/dialogs/DialogHost.tsx` (104 righe, 16 import e 2 re-export): composizione delle tre cornici e del footer, con gestori tastiera/drag/renderer già separati; il corpo è sotto 100 righe. Separare ulteriormente la selezione delle cornici imporrebbe di inoltrare lo stesso insieme di dati e callback.
- STD-07 — `lib/dialogs/renderSpecializedTemplate.tsx` (102 righe, 20 import): dispatch dichiarativo dei body specializzati, senza stato o logica propria; il resto dei tipi è nei dispatcher dedicati. Le righe di codice sono sotto 100.

- STD-09 — `lib/dialogs/localize-format-input.ts` (111 righe): le dichiarazioni del piccolo contratto strutturale CultureManager/NumberFormat hanno sostituito l'any; il codice del parser resta sotto ~100 righe. Tenere insieme il riconoscimento e la riscrittura dei codici numerici evita un ulteriore modulo per soli tipi a uso singolo.
- STD-09 — `lib/dialogs/CellButtonTab.tsx` (102 righe): i commenti motivano i cast del payload dinamico, non aggiungono logica. Il tab coordina una sola bozza di pulsante; import e commenti portano il file appena oltre la soglia.
